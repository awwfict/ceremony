import { useEffect, useState } from 'react';
import {
  authenticateWithTelegram,
  callTelegramServerless,
  type TelegramPlayerProfile,
} from './platform/telegram-auth.js';

interface DiscoveredRecipe {
  id: number;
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

function RecipeCard({ recipe }: { recipe: DiscoveredRecipe }) {
  return (
    <article className="recipe-card">
      <div className="recipe-card-top">
        <span className={`tea-type tea-type-${recipe.teaType}`}>
          {recipe.teaType === 'hot' ? 'HOT TEA · 温' : 'COLD TEA · 冷'}
        </span>
        <time dateTime={formatDateTime(recipe.discoveredAt)}>
          {formatDate(recipe.discoveredAt)}
        </time>
      </div>
      <div className="recipe-illustration" aria-hidden="true">
        <span className="tea-cup">茶</span>
        <span className="tea-steam steam-one" />
        <span className="tea-steam steam-two" />
      </div>
      <div className="recipe-copy">
        <p className="recipe-eyebrow">TEA BASE · 茶葉</p>
        <h2>{displayItemId(recipe.baseIngredientId)}</h2>
        <p className="recipe-ingredients">
          {recipe.additionalIngredientIds.length > 0
            ? recipe.additionalIngredientIds.map(displayItemId).join(' · ')
            : 'Base tea'}
        </p>
      </div>
    </article>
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
    <main className="collection-shell">
      <header className="collection-topbar">
        <div className="brand">
          <span className="brand-mark">茶</span>
          <span className="brand-copy">
            <strong>CEREMONY</strong>
            <small>THE LITTLE TEA GARDEN</small>
          </span>
        </div>
        {profile && <span className="profile-label">{profile.firstName}</span>}
      </header>

      <section className="collection-heading">
        <p className="eyebrow">YOUR DISCOVERIES · あなたの発見</p>
        <div className="heading-row">
          <div>
            <h1>Recipe book</h1>
            <p className="japanese-title">レシピ図鑑</p>
          </div>
          <div className="recipe-count" aria-label={`${recipes.length} discovered recipes`}>
            <strong>{recipes.length}</strong>
            <span>RECIPES</span>
          </div>
        </div>
        <p className="collection-intro">
          Every new combination is kept here, so you can return to your favourite teas.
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
        <section className="collection-state">
          <span className="state-mark">茶</span>
          <h2>A blank page, for now.</h2>
          <p>Your recipes will appear here automatically as you discover new tea combinations.</p>
          <small>NEW DISCOVERIES ARE SAVED AUTOMATICALLY · 自動保存</small>
        </section>
      ) : (
        <section className="recipe-grid" aria-label="Discovered tea recipes">
          {recipes.map((recipe) => <RecipeCard key={recipe.recipeKey} recipe={recipe} />)}
        </section>
      )}

      <footer className="collection-footer">
        <span>KEEP A LITTLE RECORD</span>
        <span>小さな記録</span>
      </footer>
    </main>
  );
}
