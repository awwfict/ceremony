import type { CSSProperties } from 'react';
import { HOMEBASE_ART } from '../assets/ceremony-art.js';

type SceneKind = 'garden' | 'workshop' | 'meadow';

const captions: Record<SceneKind, string> = {
  garden: 'HOMEBASE · TEA GARDEN',
  workshop: 'TEA WORKSHOP',
  meadow: 'MEADOW · FLOWERS & HERBS',
};

const descriptions: Record<SceneKind, string> = {
  garden: 'An illustrated tea garden island with a wooden teahouse, flowering trees, vegetable beds and a little bridge over the pond.',
  workshop: 'The tea garden workshop and its surrounding garden.',
  meadow: 'The flowering garden meadow.',
};

export function ModularGardenScene({ scene }: { scene: SceneKind }) {
  const imageStyle: CSSProperties = scene === 'workshop'
    ? { objectPosition: '54% 26%', transform: 'scale(1.08)' }
    : scene === 'meadow'
      ? { objectPosition: '50% 74%', transform: 'scale(1.2)' }
      : { objectPosition: '50% 50%' };

  return (
    <div className={`scene-art modular-scene scene-${scene}`}>
      <img className="scene-illustration" src={HOMEBASE_ART} alt={descriptions[scene]} style={imageStyle} draggable={false} />
      <span className="scene-caption">{captions[scene]}</span>
    </div>
  );
}
