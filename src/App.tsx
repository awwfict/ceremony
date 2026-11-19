import { useEffect, useState } from 'react';
import { authenticateWithTelegram, type TelegramPlayerProfile } from './platform/telegram-auth.js';

type Area = 'Garden' | 'Workshop' | 'Explore' | 'Collection' | 'Shop';
type BedStage = 'empty' | 'planted' | 'watered' | 'grown';

const destinations: { name: Area; japanese: string; note: string; direction: string }[] = [
  { name: 'Workshop', japanese: '工房', note: 'Prepare & blend tea', direction: '↗' },
  { name: 'Explore', japanese: '探索', note: 'Gather new ingredients', direction: '↖' },
  { name: 'Shop', japanese: 'お店', note: 'Today’s little market', direction: '→' },
];

function GardenScene({ stage }: { stage: BedStage }) {
  return (
    <section className="garden-scene" aria-label="Your tea garden">
      <div className="scene-sun" />
      <div className="scene-cloud cloud-one" />
      <div className="scene-cloud cloud-two" />
      <div className="mountain mountain-back" />
      <div className="mountain mountain-front" />
      <div className="tree tree-left"><i /><b /></div>
      <div className="tree tree-right"><i /><b /></div>
      <div className="garden-path" />
      <div className={`garden-plot plot-${stage}`}>
        <div className="plot-edge" />
        <div className="plot-soil">
          {stage === 'planted' && <span className="seedling seedling-small">⌁</span>}
          {stage === 'watered' && <span className="seedling">♧</span>}
          {stage === 'grown' && <span className="grown-plant">♣</span>}
          {stage === 'empty' && <span className="plot-label">YOUR FIRST BED <b>畑 · 01</b></span>}
        </div>
      </div>
      <div className="scene-flower flower-left">✿</div>
      <div className="scene-flower flower-right">✿</div>
      <div className="scene-caption"><span>THE GARDEN</span><span>庭</span></div>
    </section>
  );
}

function Signpost({ name, japanese, note, direction, onClick }: {
  name: Area; japanese: string; note: string; direction: string; onClick: () => void;
}) {
  return (
    <button className="wood-sign" type="button" onClick={onClick}>
      <span className="sign-direction">{direction}</span>
      <span className="sign-copy">
        <strong>{name}</strong>
        <small>{japanese} · {note}</small>
      </span>
      <span className="sign-notch" />
    </button>
  );
}

export default function App() {
  const [area, setArea] = useState<Area>('Garden');
  const [telegramProfile, setTelegramProfile] = useState<TelegramPlayerProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    let active = true;
    authenticateWithTelegram()
      .then((profile) => {
        if (active) {
          setTelegramProfile(profile);
          setPreviewMode(profile === null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthError(error instanceof Error ? error.message : 'Telegram authentication failed');
        }
      });
    return () => { active = false; };
  }, []);
  const [stage, setStage] = useState<BedStage>('empty');
  const [seeds, setSeeds] = useState(10);
  const [harvest, setHarvest] = useState(0);
  const [message, setMessage] = useState('One small bed is waiting for its first seed.');

  const plant = () => {
    if (seeds < 1) return;
    setSeeds((value) => value - 1);
    setStage('planted');
    setMessage('A little seed is tucked into the soil.');
  };

  const water = () => {
    setStage('watered');
    setMessage('Watered just once. Now let the garden do its thing.');
  };

  const grow = () => {
    setStage('grown');
    setMessage('A fresh tea plant is ready to harvest.');
  };

  const collect = () => {
    setHarvest((value) => value + 1);
    setStage('empty');
    setMessage('Tea leaves collected. Your bed is ready for another seed.');
  };

  const action = stage === 'empty'
    ? { label: 'Plant a tea seed', detail: 'PLANT · 種を植える', onClick: plant, disabled: seeds === 0 }
    : stage === 'planted'
      ? { label: 'Water the seed', detail: 'WATER · 水やり', onClick: water, disabled: false }
      : stage === 'watered'
        ? { label: 'Let a little time pass', detail: 'GROW · 成長', onClick: grow, disabled: false }
        : { label: 'Harvest tea leaves', detail: 'HARVEST · 収穫', onClick: collect, disabled: false };

  return (
    <main className="game-shell">
      <header className="game-topbar">
        <button className="brand" type="button" onClick={() => setArea('Garden')} aria-label="Return to garden">
          <span className="brand-mark">茶</span>
          <span>
            <b>CEREMONY</b>
            <small>TEA GARDEN</small>
            {telegramProfile && <small className="account-label">SIGNED IN · {telegramProfile.firstName}</small>}
            {previewMode && <small className="account-label">LOCAL PREVIEW · NOT SAVED</small>}
            {authError && <small className="account-label">TELEGRAM SIGN-IN REQUIRED</small>}
          </span>
        </button>
        <div className="top-actions">
          <div className="seed-count" aria-label={`${seeds} seeds remaining`}>
            <span className="seed-icon">✿</span><b>{seeds}</b><small>SEEDS</small>
          </div>
          <div className="seed-count harvest-count" aria-label={`${harvest} tea leaves collected`}>
            <span className="seed-icon">♧</span><b>{harvest}</b><small>LEAVES</small>
          </div>
        </div>
      </header>

      {area === 'Garden' ? (
        <>
          <section className="garden-heading">
            <p className="eyebrow">WELCOME TO YOUR LITTLE WORLD · ようこそ</p>
            <h1>A garden to grow<br />your own tea.</h1>
            <p className="subheading">A little patch of earth, and plenty of time.</p>
          </section>
          <GardenScene stage={stage} />
          <section className="garden-status">
            <div><span className="status-dot" /><span>YOUR GARDEN</span></div>
            <p>{authError ? 'Please reopen Ceremony from its Telegram bot to verify your account.' : previewMode ? 'Local preview only. Progress is not saved; open Ceremony from Telegram to sign in.' : message}</p>
          </section>
          <section className="bed-controls" aria-live="polite">
            <div className="bed-progress">
              <span className={stage !== 'empty' ? 'step-done' : ''}>01 Plant</span>
              <i />
              <span className={stage === 'watered' || stage === 'grown' ? 'step-done' : ''}>02 Water</span>
              <i />
              <span className={stage === 'grown' ? 'step-done' : ''}>03 Harvest</span>
            </div>
            <button className="garden-action" type="button" onClick={action.onClick} disabled={action.disabled}>
              <span>{action.label}</span><small>{action.detail}</small>
            </button>
            {stage === 'empty' && seeds === 0 && <p className="empty-note">No seeds left in your pouch.</p>}
          </section>
          <section className="destination-area">
            <div className="section-heading"><span>WHERE TO NEXT?</span><small>行き先</small></div>
            <div className="signpost-list">
              {destinations.map((item) => (
                <Signpost key={item.name} {...item} onClick={() => setArea(item.name)} />
              ))}
            </div>
          </section>
          <footer className="game-footer">TAKE YOUR TIME <span>·</span> ゆっくりしてね</footer>
        </>
      ) : (
        <section className="coming-soon">
          <p className="eyebrow">CEREMONY · 茶の庭</p>
          <h1>{area}</h1>
          <p className="japanese-title">{area === 'Workshop' ? '工房' : area === 'Explore' ? '探索' : area === 'Collection' ? '図鑑' : 'お店'}</p>
          <p>This part of the garden is still being prepared.</p>
          <button className="back-button" type="button" onClick={() => setArea('Garden')}>← Back to garden</button>
        </section>
      )}
    </main>
  );
}
