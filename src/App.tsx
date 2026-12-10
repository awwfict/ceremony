import { useEffect, useState } from 'react';
import { addToBasket, removeFromBasket } from './game/domain/basket.js';
import { createInitialGarden, harvestCrop, plantCrop, waterCrop } from './game/domain/garden.js';
import { completeOrder } from './game/domain/orders.js';
import { getRecipeKey } from './game/domain/recipes.js';
import { applySwap, createBoard } from './game/match3.js';
import { PREVIEW_CONFIG } from './game/preview-config.js';
import { ModularGardenScene } from './components/ModularGardenScene.js';
import { MatchTileArt } from './components/MatchTileArt.js';

const SAVE_KEY = 'ceremony.local-preview.v1';
const BED_ID = 'homebase-bed-01';
const CROP = { id: 'green_tea', seedItemId: 'green_tea_seed', growDurationMs: PREVIEW_CONFIG.cropGrowDurationMs };
const RAW_TEA = 'green_tea_leaves';
const PROCESSED_TEA = 'green_tea_ready';
const FIRST_RECIPE = getRecipeKey({ baseIngredientId: PROCESSED_TEA, additionalIngredientIds: [], teaType: 'hot' });
const FIRST_ORDER = { id: 'first-order', recipeKey: FIRST_RECIPE, status: 'active' as const };

type Screen = 'home' | 'workshop' | 'meadow' | 'orders' | 'shop' | 'collection';
type ShopTab = 'Seeds' | 'Items' | 'Furniture';
type GameState = {
  garden: any;
  basket: { stacks: Array<{ itemId: string; stage: 'raw' | 'processed' | 'finished_tea'; quantity: number }> };
  firstOrderComplete: boolean;
  discoveredRecipes: string[];
  order: { id: string; recipeKey: string; status: 'active' } | null;
  meadowRun: { board: number[]; moves: number; score: number } | null;
  coins: number;
  xp: number;
};

function initialState(): GameState {
  const gardenResult = createInitialGarden({ bedId: BED_ID, seedCounts: { [CROP.seedItemId]: 10 } });
  if (!('garden' in gardenResult)) throw new Error('The initial garden configuration is invalid.');
  return {
    garden: gardenResult.garden,
    basket: { stacks: [] },
    firstOrderComplete: false,
    discoveredRecipes: [],
    order: FIRST_ORDER,
    meadowRun: null,
    coins: 0,
    xp: 0,
  };
}

function isValidGameState(value: unknown): value is GameState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<GameState>;
  const garden = state.garden as GameState['garden'] | undefined;
  const bed = garden?.beds?.[0];
  const stacks = state.basket?.stacks;
  const run = state.meadowRun;

  if (!garden || !Array.isArray(garden.beds) || garden.beds.length !== 1 ||
      !bed || bed.id !== BED_ID || !garden.seeds || typeof garden.seeds !== 'object' ||
      !Number.isSafeInteger(garden.seeds[CROP.seedItemId]) || garden.seeds[CROP.seedItemId] < 0) return false;

  if (bed.crop !== null && (!bed.crop || typeof bed.crop !== 'object' ||
      bed.crop.cropId !== CROP.id || !Number.isSafeInteger(bed.crop.plantedAt) ||
      (bed.crop.wateredAt !== null && !Number.isSafeInteger(bed.crop.wateredAt)) ||
      (bed.crop.readyAt !== null && !Number.isSafeInteger(bed.crop.readyAt)))) return false;

  if (!Array.isArray(stacks) || !stacks.every((item) =>
    item && typeof item.itemId === 'string' && item.itemId.length > 0 &&
    ['raw', 'processed', 'finished_tea'].includes(item.stage) &&
    Number.isSafeInteger(item.quantity) && item.quantity > 0)) return false;

  if (typeof state.firstOrderComplete !== 'boolean' ||
      !Array.isArray(state.discoveredRecipes) ||
      !state.discoveredRecipes.every((recipe) => typeof recipe === 'string' && recipe.length > 0) ||
      !Number.isSafeInteger(state.coins) || (state.coins ?? -1) < 0 ||
      !Number.isSafeInteger(state.xp) || (state.xp ?? -1) < 0) return false;

  if (state.order !== null && (!state.order || state.order.id !== FIRST_ORDER.id ||
      state.order.recipeKey !== FIRST_RECIPE || state.order.status !== 'active')) return false;

  if (run !== null && (!run || !Array.isArray(run.board) || run.board.length !== 56 ||
      !run.board.every((tile) => Number.isInteger(tile) && tile >= 0 && tile < 6) ||
      !Number.isSafeInteger(run.moves) || run.moves < 0 || run.moves > PREVIEW_CONFIG.match3Moves ||
      !Number.isSafeInteger(run.score) || run.score < 0)) return false;

  return true;
}

function loadState(): GameState {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved) return initialState();
    const parsed: unknown = JSON.parse(saved);
    return isValidGameState(parsed) ? parsed : initialState();
  } catch {
    return initialState();
  }
}

function readable(value: string): string {
  return value.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function countOf(state: GameState, itemId: string, stage: string): number {
  return state.basket.stacks.find((item) => item.itemId === itemId && item.stage === stage)?.quantity ?? 0;
}

function App() {
  const [game, setGame] = useState<GameState>(loadState);
  const [screen, setScreen] = useState<Screen>('home');
  const [now, setNow] = useState(Date.now());
  const [notice, setNotice] = useState('');
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [seedPanelOpen, setSeedPanelOpen] = useState(false);
  const [seedSelected, setSeedSelected] = useState(false);
  const [shopTab, setShopTab] = useState<ShopTab>('Seeds');

  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  useEffect(() => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(game)); } catch { /* Private browsing may disable storage. */ } }, [game]);

  const bed = game.garden.beds[0];
  const crop = bed.crop;
  const seedCount = game.garden.seeds[CROP.seedItemId] ?? 0;
  const ready = crop?.readyAt != null && now >= crop.readyAt;
  const remaining = crop?.readyAt == null ? null : Math.max(0, Math.ceil((crop.readyAt - now) / 1000));
  const rawTea = countOf(game, RAW_TEA, 'raw');
  const processedTea = countOf(game, PROCESSED_TEA, 'processed');
  const basketCount = game.basket.stacks.reduce((sum, item) => sum + item.quantity, 0);
  const nav: Array<{ id: Screen; label: string; mark: string; locked?: boolean }> = [
    { id: 'home', label: 'Homebase', mark: '⌂' },
    { id: 'workshop', label: 'Workshop', mark: '▧' },
    { id: 'meadow', label: 'Meadow', mark: '✿', locked: !game.firstOrderComplete },
    { id: 'orders', label: 'Orders', mark: '▤' },
    { id: 'shop', label: 'Shop', mark: '▣' },
    { id: 'collection', label: 'Tea book', mark: '茶' },
  ];
  const titles: Record<Screen, string> = { home: 'Homebase', workshop: 'Workshop', meadow: 'Meadow', orders: 'Orders', shop: 'Shop', collection: 'Tea book' };

  function update(action: (previous: GameState) => GameState) { setGame((previous) => action(previous)); }
  function goTo(next: Screen) {
    setSeedPanelOpen(false);
    setSeedSelected(false);
    setSelectedTile(null);
    if (next === 'meadow' && !game.firstOrderComplete) {
      setScreen('orders');
      setNotice('Complete the first order to open the Meadow.');
      return;
    }
    setScreen(next);
    setNotice('');
  }
  function plant() {
    if (!seedSelected || seedCount < 1) return;
    const result = plantCrop(game.garden, { bedId: BED_ID, crop: { ...CROP, unlocked: true }, now: Date.now() });
    if (!('garden' in result)) { setNotice('This bed is not ready for planting yet.'); return; }
    update((previous) => ({ ...previous, garden: result.garden }));
    setSeedPanelOpen(false);
    setSeedSelected(false);
    setNotice('Green tea planted. Give it one drink from the watering can.');
  }
  function water() {
    const result = waterCrop(game.garden, { bedId: BED_ID, crop: CROP, now: Date.now() });
    if (!('garden' in result)) { setNotice('This crop has already been watered.'); return; }
    update((previous) => ({ ...previous, garden: result.garden })); setNotice('Watered once. A little time in the sun, then it will be ready.');
  }
  function harvest() {
    const result = harvestCrop(game.garden, { bedId: BED_ID, now: Date.now() });
    if (!('garden' in result)) { setNotice('The crop needs more time to grow.'); return; }
    const added = addToBasket(game.basket, { itemId: RAW_TEA, stage: 'raw', quantity: 1 });
    if (!('basket' in added)) return;
    update((previous) => ({ ...previous, garden: result.garden, basket: added.basket })); setNotice('Green tea leaves gathered and added to your shared basket.');
  }
  function processTea() {
    if (rawTea < 1) return;
    const removed = removeFromBasket(game.basket, { itemId: RAW_TEA, stage: 'raw', quantity: rawTea });
    if (!('basket' in removed)) return;
    const withProcessed = addToBasket(removed.basket, { itemId: PROCESSED_TEA, stage: 'processed', quantity: rawTea });
    if (!('basket' in withProcessed)) return;
    update((previous) => ({ ...previous, basket: withProcessed.basket }));
    setNotice('Preview processing step complete. The final green-tea route is still to be designed.');
  }
  function prepareTea() {
    if (processedTea < 1) return;
    const removed = removeFromBasket(game.basket, { itemId: PROCESSED_TEA, stage: 'processed', quantity: 1 });
    if (!('basket' in removed)) return;
    const tea = addToBasket(removed.basket, { itemId: FIRST_RECIPE, stage: 'finished_tea', quantity: 1 });
    if (!('basket' in tea)) return;
    update((previous) => ({ ...previous, basket: tea.basket, discoveredRecipes: previous.discoveredRecipes.includes(FIRST_RECIPE) ? previous.discoveredRecipes : [...previous.discoveredRecipes, FIRST_RECIPE] }));
    setNotice('A new recipe was added to your tea book. The first order is ready to deliver.');
  }
  function deliverTea() {
    if (countOf(game, FIRST_RECIPE, 'finished_tea') < 1 || !game.order) return;
    const complete = completeOrder({ order: game.order, deliveredRecipeKey: FIRST_RECIPE, now: Date.now(), cooldownMs: PREVIEW_CONFIG.orderCooldownMs });
    if (!complete.ok) return;
    const removed = removeFromBasket(game.basket, { itemId: FIRST_RECIPE, stage: 'finished_tea', quantity: 1 });
    if (!('basket' in removed)) return;
    update((previous) => ({ ...previous, basket: removed.basket, firstOrderComplete: true, order: null, coins: previous.coins + PREVIEW_CONFIG.orderRewardCoins, xp: previous.xp + PREVIEW_CONFIG.orderRewardXp }));
    setNotice(`Order delivered. Meadow is now open. Preview reward: ${PREVIEW_CONFIG.orderRewardCoins} coins and ${PREVIEW_CONFIG.orderRewardXp} XP.`);
  }
  function startMeadowRun() {
    if (!game.firstOrderComplete) return;
    update((previous) => ({ ...previous, meadowRun: { board: createBoard(), moves: PREVIEW_CONFIG.match3Moves, score: 0 } }));
    setSelectedTile(null);
    setNotice(`Preview Match-3 started: ${PREVIEW_CONFIG.match3Moves} moves. This temporary move count is not approved balance.`);
  }
  function chooseTile(index: number) {
    if (!game.meadowRun || game.meadowRun.moves < 1) return;
    if (selectedTile === null) { setSelectedTile(index); return; }
    const from = selectedTile;
    setSelectedTile(null);
    if (Math.floor(from / 8) !== Math.floor(index / 8) || Math.abs(from - index) !== 1) {
      setSelectedTile(index);
      setNotice('Only neighbouring horizontal swaps are allowed. Choose a tile on the same row.');
      return;
    }
    const result = applySwap(game.meadowRun.board, { from, to: index }, game.meadowRun.score, game.meadowRun.moves);
    if (!result.ok) {
      setNotice(result.reason === 'no_match' ? 'No match there—the swap was returned and no move was used.' : 'That swap is not available.');
      return;
    }
    const previewDrop = Math.floor((result.cleared ?? 0) / PREVIEW_CONFIG.match3TilesPerPreviewDrop);
    const added = previewDrop > 0 ? addToBasket(game.basket, { itemId: 'meadow_ingredient_preview', stage: 'raw', quantity: previewDrop }) : null;
    update((previous) => ({
      ...previous,
      meadowRun: { board: result.board, moves: result.moves, score: result.score },
      basket: added && 'basket' in added ? added.basket : previous.basket,
    }));
    setNotice(previewDrop > 0
      ? `Match! Preview drop: ${previewDrop} Meadow ingredient${previewDrop === 1 ? '' : 's'} added to your basket.`
      : 'A little cascade!');
  }

  return <main className={`game-shell screen-${screen}`}>
    <header className="topbar game-topbar">
      <div className="brand"><span className="brand-mark" aria-hidden="true">茶</span><span><strong>CEREMONY</strong><small>TEA GARDEN</small></span></div>
      <div className="topbar-status"><span className="level-badge">LV. 1</span><div className="wallet" aria-label={`${game.coins} preview coins`}><span aria-hidden="true">◈</span>{game.coins}</div></div>
    </header>
    <div className="save-note"><span className="save-dot" /> Local save · this device</div>
    <div className="page-heading"><h1>{titles[screen]}</h1>{screen === 'home' && <span className="page-count">1 FIELD</span>}</div>

    {screen === 'home' && <section className="home-screen">
      <div className="location-stage home-stage">
        <ModularGardenScene scene="garden" />
        <div className="stage-label">HOMEBASE</div>
        <button className="garden-bed-hit" onClick={() => { setSeedPanelOpen(true); setSeedSelected(false); }} aria-label={crop ? 'Select green tea bed' : 'Open the empty planting bed'}>
          <span>{crop ? 'GREEN TEA' : 'PLANTING BED'}</span>
        </button>
        <div className="world-signs" aria-label="Garden paths">
          <button className="wood-sign" onClick={() => goTo('workshop')}><span>Workshop</span><b aria-hidden="true">→</b></button>
          <button className="wood-sign" onClick={() => game.firstOrderComplete ? goTo('meadow') : goTo('orders')}><span>{game.firstOrderComplete ? 'Meadow' : 'Orders'}</span><b aria-hidden="true">→</b></button>
        </div>
      </div>
      {!crop ? <section className="field-controls" aria-label="Planting bed">
        <div className="field-status"><span className="field-symbol" aria-hidden="true">▦</span><div><strong>Empty planting bed</strong><small>{seedCount} green tea seeds available</small></div></div>
        <button className="game-action" onClick={() => { setSeedPanelOpen(true); setSeedSelected(false); }}>Choose seed <span aria-hidden="true">→</span></button>
      </section> : <section className="field-controls" aria-label="Green tea crop">
        <div className="field-status"><span className="field-symbol" aria-hidden="true">❧</span><div><strong>Green tea</strong><small>{crop.readyAt == null ? 'Needs one watering' : ready ? 'Ready to harvest' : `Growing · ${remaining}s`}</small></div></div>
        {crop.readyAt == null && <button className="game-action" onClick={water}>Water once <span aria-hidden="true">◦</span></button>}
        {crop.readyAt != null && !ready && <button className="game-action" disabled>Growing · {remaining}s</button>}
        {ready && <button className="game-action" onClick={harvest}>Harvest <span aria-hidden="true">↗</span></button>}
      </section>}
      {seedPanelOpen && !crop && <section className="seed-picker" aria-label="Choose a seed">
        <div className="picker-heading"><strong>Seeds</strong><button className="picker-close" onClick={() => { setSeedPanelOpen(false); setSeedSelected(false); }} aria-label="Close seed selection">×</button></div>
        <button className={`seed-option ${seedSelected ? 'selected' : ''}`} onClick={() => setSeedSelected(true)} aria-pressed={seedSelected} disabled={seedCount < 1}>
          <span className="seed-art" aria-hidden="true">❧</span><span><strong>Green tea</strong><small>Starting crop</small></span><b>× {seedCount}</b>
        </button>
        <button className="game-action plant-action" onClick={plant} disabled={!seedSelected || seedCount < 1}>Plant selected seed <span aria-hidden="true">→</span></button>
      </section>}
      <div className="location-footer"><span>HOMEBASE</span><span>Grow ingredients for the Workshop</span></div>
    </section>}

    {screen === 'workshop' && <section className="workshop-screen">
      <div className="location-stage workshop-stage">
        <ModularGardenScene scene="workshop" />
        <div className="stage-label">WORKSHOP</div>
        <div className="world-signs"><button className="wood-sign" onClick={() => goTo('home')}><b aria-hidden="true">←</b><span>Homebase</span></button><button className="wood-sign" onClick={() => goTo(game.firstOrderComplete ? 'meadow' : 'orders')}><span>{game.firstOrderComplete ? 'Meadow' : 'Orders'}</span><b aria-hidden="true">→</b></button></div>
      </div>
      <div className="workshop-console">
        <div className="basket-bar"><div><span className="console-kicker">SHARED BASKET</span><strong>{basketCount} items</strong></div><span className="basket-mark" aria-hidden="true">▤</span></div>
        <div className="station-rail" aria-label="Workshop stations">
          <div className="station-tile active"><span>01</span><strong>Wash</strong></div>
          <div className="station-tile"><span>02</span><strong>Dry</strong></div>
          <div className="station-tile"><span>03</span><strong>Ferment</strong></div>
        </div>
        <div className="ingredient-shelf">
          <span className="console-kicker">INGREDIENTS</span>
          {game.basket.stacks.length ? game.basket.stacks.map((item) => <div className="shelf-item" key={`${item.itemId}-${item.stage}`}><span className="shelf-icon" aria-hidden="true">{item.stage === 'finished_tea' ? '◉' : '❧'}</span><span><strong>{readable(item.itemId === FIRST_RECIPE ? 'hot-green-tea' : item.itemId)}</strong><small>{item.stage === 'finished_tea' ? 'Finished tea' : `${item.stage} ingredient`}</small></span><b>× {item.quantity}</b></div>) : <p className="shelf-empty">Harvested ingredients appear here.</p>}
        </div>
        {rawTea > 0 && <button className="game-action wide" onClick={processTea}>Try preview processing <span aria-hidden="true">→</span></button>}
        {processedTea > 0 && <div className="tea-mix-row"><div><span className="console-kicker">TEA MIXING</span><strong>Hot green tea</strong><small>No additions · served warm</small></div><button className="game-action" onClick={prepareTea}>Prepare <span aria-hidden="true">＋</span></button></div>}
        {countOf(game, FIRST_RECIPE, 'finished_tea') > 0 && <button className="game-action wide" onClick={deliverTea}>Deliver first order <span aria-hidden="true">→</span></button>}
        <p className="preview-caveat">Preview processing only. Exact green-tea route, quantities and timings are not approved.</p>
      </div>
    </section>}

    {screen === 'meadow' && game.firstOrderComplete && <section className="meadow-screen">
      <div className="meadow-scene-strip"><ModularGardenScene scene="meadow" /><button className="scene-back" onClick={() => goTo('home')}>← Homebase</button><span className="stage-label">FLOWERS · HERBS</span></div>
      <div className="meadow-hud">
        <div className="hud-score"><small>SCORE</small><strong>{game.meadowRun?.score ?? 0}</strong></div>
        <div className="hud-moves"><small>FIELD</small><strong>8 × 7</strong></div>
        {game.meadowRun && <div className="hud-moves"><small>MOVES</small><strong>{game.meadowRun.moves}</strong></div>}
      </div>
      {!game.meadowRun || game.meadowRun.moves === 0 ? <div className="meadow-start"><p>{game.meadowRun ? 'Gathering complete.' : 'Gather flowers and herbs.'}</p><button className="game-action" onClick={startMeadowRun}>{game.meadowRun ? 'Start another gathering' : 'Start gathering'} <span aria-hidden="true">→</span></button></div> : <>
        <div className="match-board" role="group" aria-label="Meadow Match-3 board; tap one tile and then a neighbouring tile on the same row">{game.meadowRun.board.map((tile, index) => <button key={index} className={`match-tile tile-${tile} ${selectedTile === index ? 'tile-selected' : ''}`} onClick={() => chooseTile(index)} aria-label={`Row ${Math.floor(index / 8) + 1}, column ${(index % 8) + 1}`} aria-pressed={selectedTile === index}><MatchTileArt type={tile} /></button>)}</div>
        <div className="meadow-controls"><span>Tap a piece, then its left or right neighbour.</span><span className="basket-mini">Basket {countOf(game, 'meadow_ingredient_preview', 'raw')}</span></div>
        <p className="preview-caveat">Preview only: {PREVIEW_CONFIG.match3Moves} moves; generic ingredient per {PREVIEW_CONFIG.match3TilesPerPreviewDrop} cleared pieces. Tile list and rewards remain unapproved.</p>
      </>}
    </section>}

    {screen === 'orders' && <section className="orders-screen">
      <div className="order-board">
        <div className="order-board-head"><span className="order-marker" aria-hidden="true">01</span><div><span className="console-kicker">FIRST GUEST</span><h2>{game.firstOrderComplete ? 'Order delivered' : 'Hot green tea'}</h2></div><span className={`order-state ${game.firstOrderComplete ? 'done' : ''}`}>{game.firstOrderComplete ? 'DONE' : 'OPEN'}</span></div>
        <p className="order-request">One hot green tea, with no additions.</p>
        <div className="order-item"><span className="tea-cup-token" aria-hidden="true">◉</span><div><strong>Green tea</strong><small>Hot · no additional ingredients</small></div><span className="order-quantity">× 1</span></div>
        <div className="order-reward"><span>Delivery reward</span><strong>{PREVIEW_CONFIG.orderRewardCoins} coins · {PREVIEW_CONFIG.orderRewardXp} XP*</strong></div>
        <p className="preview-caveat">*Temporary preview reward, not approved balance.</p>
        {game.firstOrderComplete ? <div className="delivered-strip">Meadow is now open</div> : countOf(game, FIRST_RECIPE, 'finished_tea') ? <button className="game-action wide" onClick={deliverTea}>Deliver order <span aria-hidden="true">→</span></button> : <button className="game-action wide" onClick={() => goTo('home')}>Go to Homebase <span aria-hidden="true">→</span></button>}
      </div>
    </section>}

    {screen === 'shop' && <section className="shop-screen">
      <div className="shop-shelves" aria-hidden="true"><span /><span /><span /></div>
      <div className="offers-heading"><strong>ROTATING OFFERS</strong><small>3 slots · content pending</small></div>
      <div className="offer-slots" aria-label="Three rotating offers awaiting definition">{[1, 2, 3].map((slot) => <div className="offer-slot" key={slot}><span>{String(slot).padStart(2, '0')}</span><div><strong>Offer slot</strong><small>Not configured</small></div></div>)}</div>
      <div className="shop-tabs" role="tablist" aria-label="Shop categories">{(['Seeds', 'Items', 'Furniture'] as ShopTab[]).map((tab) => <button key={tab} role="tab" aria-selected={shopTab === tab} className={shopTab === tab ? 'active' : ''} onClick={() => setShopTab(tab)}>{tab}</button>)}</div>
      <div className="shop-empty"><span className="shop-box" aria-hidden="true">▣</span><h2>{shopTab}</h2><p>This catalogue is not configured in the preview. No items or prices have been invented.</p></div>
      <div className="shop-note">The full Shop has Seeds, Items and Furniture, plus three rotating offers. Stock and prices remain to be defined.</div>
    </section>}

    {screen === 'collection' && <section className="collection-screen">
      <div className="collection-count"><strong>{game.discoveredRecipes.length}</strong><span>RECIPES FOUND</span></div>
      {game.discoveredRecipes.length ? <div className="recipe-list">{game.discoveredRecipes.map((recipe) => <div className="recipe-row" key={recipe}><span className="recipe-token" aria-hidden="true">◉</span><span><strong>{readable(recipe.includes('hot') ? 'hot-green-tea' : recipe)}</strong><small>Recipe discovered · saved on this device</small></span></div>)}</div> : <div className="collection-empty"><h2>No recipes found</h2><p>Prepare tea in the Workshop to add the first recipe.</p><button className="game-action" onClick={() => goTo('workshop')}>Go to Workshop <span aria-hidden="true">→</span></button></div>}
    </section>}

    {notice && <aside className="notice" aria-live="polite"><span aria-hidden="true">✧</span>{notice}</aside>}
    <nav className="bottom-nav" aria-label="Game screens">{nav.map((item) => <button key={item.id} className={`nav-item ${screen === item.id ? 'active' : ''} ${item.locked ? 'nav-locked' : ''}`} onClick={() => goTo(item.id)} aria-current={screen === item.id ? 'page' : undefined}><span className="nav-mark" aria-hidden="true">{item.locked ? '⌑' : item.mark}</span><small>{item.label}</small></button>)}</nav>
  </main>;
}

export default App;
