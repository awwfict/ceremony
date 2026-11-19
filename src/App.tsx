const areas = [
  { title: 'Garden', japanese: '庭', description: 'Grow your tea leaves and herbs.' },
  { title: 'Workbench', japanese: '工房', description: 'Prepare ingredients and blend tea.' },
  { title: 'Explore', japanese: '探索', description: 'Find flowers, herbs, and fruits.' },
  { title: 'Shop', japanese: 'お店', description: 'Browse today’s little selection.' },
];

export default function App() {
  return (
    <main className="scene">
      <header className="topbar">
        <div className="wordmark">CEREMONY <span>茶の時間</span></div>
        <div className="wallet" aria-label="Coins">◈ <span>0</span></div>
      </header>

      <section className="welcome">
        <p className="eyebrow">A LITTLE WORLD OF TEA · お茶の世界</p>
        <h1>Your quiet<br />corner of the world.</h1>
        <p className="intro">Plant something small. Discover something lovely.</p>
      </section>

      <section className="garden-preview" aria-label="Garden preview">
        <div className="sun" />
        <div className="hill hill-back" />
        <div className="hill hill-front" />
        <div className="garden-note"><span>YOUR GARDEN</span><strong>庭 · 01</strong></div>
        <div className="sprout sprout-one">♧</div>
        <div className="sprout sprout-two">♧</div>
        <div className="sprout sprout-three">♧</div>
      </section>

      <nav className="signposts" aria-label="Game locations">
        {areas.map((area, index) => (
          <button className="signpost" key={area.title} type="button" disabled>
            <span className="signpost-number">0{index + 1}</span>
            <span className="signpost-copy">
              <strong>{area.title}</strong>
              <small>{area.japanese}</small>
              <span>{area.description}</span>
            </span>
            <span className="signpost-arrow">↗</span>
          </button>
        ))}
      </nav>
      <footer>TAKE YOUR TIME · ゆっくりしてね</footer>
    </main>
  );
}
