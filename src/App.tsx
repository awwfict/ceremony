import { useState } from 'react';

type Area = 'Garden' | 'Workshop' | 'Explore' | 'Collection' | 'Shop';

const destinations: { name: Area; japanese: string; note: string; direction: string }[] = [
  { name: 'Workshop', japanese: '工房', note: 'Prepare & blend tea', direction: '↗' },
  { name: 'Explore', japanese: '探索', note: 'Gather new ingredients', direction: '↖' },
  { name: 'Shop', japanese: 'お店', note: 'Today’s little market', direction: '→' },
];

function GardenScene() {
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
      <div className="garden-plot">
        <div className="plot-edge" />
        <div className="plot-soil">
          <span className="soil-speck speck-one" />
          <span className="soil-speck speck-two" />
          <span className="soil-speck speck-three" />
          <span className="plot-label">YOUR FIRST BED <b>畑 · 01</b></span>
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

  return (
    <main className="game-shell">
      <header className="game-topbar">
        <button className="brand" type="button" onClick={() => setArea('Garden')} aria-label="Return to garden">
          <span className="brand-mark">茶</span>
          <span><b>CEREMONY</b><small>TEA GARDEN</small></span>
        </button>
        <div className="top-actions">
          <button className="collection-button" type="button" onClick={() => setArea('Collection')}>
            <span>▤</span><span>Collection</span><small>図鑑</small>
          </button>
          <div className="seed-count" aria-label="10 basic seeds">
            <span className="seed-icon">✿</span><b>10</b><small>SEEDS</small>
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
          <GardenScene />
          <section className="garden-status">
            <div><span className="status-dot" /><span>YOUR GARDEN</span></div>
            <p>One small bed is waiting for its first seed.</p>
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
