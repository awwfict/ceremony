import { MATCH_ART } from '../assets/match-art.js';

export function MatchTileArt({ type }: { type: number }) {
  const safeType = Math.max(0, Math.min(5, Math.trunc(type)));
  return (
    <span
      className="match-art-raster"
      aria-hidden="true"
      style={{
        backgroundImage: `url("${MATCH_ART}")`,
        backgroundPosition: `${safeType * 20}% center`,
      }}
    />
  );
}
