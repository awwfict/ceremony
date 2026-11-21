import { useEffect, useState } from 'react';
import {
  authenticateWithTelegram,
  callTelegramServerless,
  type TelegramPlayerProfile,
} from './platform/telegram-auth.js';

interface DiscoveredRecipe {
  recipeKey: string;
  baseIngredientId: string;
  additionalIngredientIds: string[];
  teaType: 'hot' | 'cold';
  discoveredAt: string | number | Date;
}

interface CollectionResponse {
  recipes: DiscoveredRecipe[];
}

function displayItemId(value: string): string {
  return value.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function asDate(value: DiscoveredRecipe['discoveredAt']): Date {
  return value instanceof Date ? value : new Date(value);
}

function formatDate(value: DiscoveredRecipe['discoveredAt']): string {
  const date = asDate(value);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date);
}

function formatDateTime(value: DiscoveredRecipe['discoveredAt']): string | undefined {
  const date = asDate(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
}

function TeaIllustration({ teaType }: { teaType: 'hot' | 'cold' }) {
  return (
    <div className={`tea-illustration tea-illustration-${teaType}`} aria-hidden="true">
      <span className="tea-shadow" />
      <span className="tea-saucer" />
      <span className="tea-cup-shape">
        <span className="tea-liquid" />
        <span className="tea-handle" />
      </span>
      {teaType === 'hot' && <span className="tea-steam"><i /><i /><i /></span>}
      {teaType === 'cold' && <span className="ice-cube ice-cube-one" />}
      <span className="tea-leaf leaf-one" />
      <span className="tea-leaf leaf-two" />
    </div>
  );
}

function RecipeCard({ recipe, index }: { recipe: DiscoveredRecipe; index: number }) {
  return (
    <article className={`recipe-card recipe-card-${index % 3}`}>
      <div className="recipe-card-top">
        <span className={`tea-type tea-type-${recipe.teaType}`}>
          <span className="tea-type-dot" />
          {recipe.teaType === 'hot' ? 'HOT TEA · 温' : 'COLD TEA · 冷'}
        </span>
        <time dateTime={formatDateTime(recipe.discoveredAt)}>{formatDate(recipe.discoveredAt)}</time>
      </div>
      <TeaIllustration teaType={recipe.teaType} />
      <div className="recipe-copy">
        <p className="recipe-eyebrow">TEA BASE · 茶葉</p>
        <h2>{displayItemId(recipe.baseIngredientId)}</h2>
        <p className="recipe-ingredients">
          {recipe.additionalIngredientIds.length > 0
            ? recipe.additionalIngredientIds.map(displayItemId).join(' · ')
            : 'Base tea'}
        </p>
      </div>
      <div className="recipe-card-foot"><span>DISCOVERED RECIPE</span><span>図鑑</span></div>
    </article>
  );
}

function GardenHeader() {
  return (
    <div className="garden-header-art" aria-hidden="true">
      <div className="sky-hill sky-hill-back" />
      <div className="sky-hill sky-hill-front" />
      <div className="garden-island">
        <div className="island-top">
          <span className="garden-path" />
          <span className="garden-plot plot-one"><i /><i /><i /><i /></span>
          <span className="garden-plot plot-two"><i /><i /><i /><i /></span>
          <span className="garden-tree tree-one"><i /></span>
          <span className="garden-tree tree-two"><i /></span>
          <span className="garden-flower flower-one">✿</span>
          <span className="garden-flower flower-two">✿</span>
          <span className="garden-stone stone-one" />
          <span className="garden-stone stone-two" />
        </div>
        <div className="island-side" />
      </div>
      <span className="island-shadow" />
      <span className="floating-leaf leaf-a" />
      <span className="floating-leaf leaf-b" />
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState<TelegramPlayerProfile | null>(null);
  const [recipes, setRecipes] = useState<DiscoveredRecipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadCollection() {
      try {
        const authenticatedProfile = await authenticateWithTelegram();
        if (!active) return;
        setProfile(authenticatedProfile);

        if (!authenticatedProfile) {
          setPreviewMode(true);
          return;
        }

        const collection = await callTelegramServerless<CollectionResponse>('getCollection');
        if (!collection || !Array.isArray(collection.recipes)) {
          throw new Error('The recipe collection response is invalid.');
        }
        if (active) setRecipes(collection.recipes);
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Could not load the recipe collection.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCollection();
    return () => { active = false; };
  }, []);

  return (
    <main className="game-shell">
      <header className="game-topbar">
        <div className="brand">
          <span className="brand-mark">茶</span>
          <span className="brand-copy">
            <strong>CEREMONY</strong>
            <small>THE LITTLE TEA GARDEN</small>
          </span>
        </div>
        {profile && <span className="profile-label">{profile.firstName}</span>}
      </header>

      <GardenHeader />

      <section className="collection-heading">
        <div className="section-kicker"><span /> YOUR LITTLE ARCHIVE <span>·</span> あなたの記録</div>
        <div className="heading-row">
          <div>
            <h1>Recipe book</h1>
            <p className="japanese-title">レシピ図鑑</p>
          </div>
          <div className="recipe-count">
            <strong>{recipes.length}</strong>
            <span>RECIPES</span>
          </div>
        </div>
        <p className="collection-intro">
          A record of the teas you have discovered in your garden. Each new blend finds a place on these pages.
        </p>
      </section>

      {loading ? (
        <section className="collection-state" aria-live="polite">
          <span className="state-mark">茶</span>
          <p>Opening your tea book…</p>
        </section>
      ) : error ? (
        <section className="collection-state collection-error" role="alert">
          <span className="state-mark">!</span>
          <h2>Could not open the collection</h2>
          <p>{error}</p>
          <small>Try reopening the book from Ceremony in Telegram.</small>
        </section>
      ) : previewMode ? (
        <section className="collection-state">
          <span className="state-mark">茶</span>
          <h2>Your tea book lives in Telegram</h2>
          <p>Open Ceremony from its Telegram bot to see recipes saved to your account.</p>
          <small>Browser preview · progress is not loaded or saved</small>
        </section>
      ) : recipes.length === 0 ? (
        <section className="collection-state empty-state">
          <span className="state-mark">茶</span>
          <h2>A blank page, for now.</h2>
          <p>Your recipes will appear here automatically as you discover new tea combinations.</p>
          <small>NEW DISCOVERIES ARE SAVED AUTOMATICALLY · 自動保存</small>
        </section>
      ) : (
        <section className="recipe-grid" aria-label="Discovered tea recipes">
          {recipes.map((recipe, index) => (
            <RecipeCard key={recipe.recipeKey} recipe={recipe} index={index} />
          ))}
        </section>
      )}

      <footer className="collection-footer">
        <span className="footer-rule" />
        <span>KEEP A LITTLE RECORD</span>
        <span>小さな記録</span>
        <span className="footer-rule" />
      </footer>
    </main>
  );
}
