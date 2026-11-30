import type { ReactNode } from 'react';

type SceneKind = 'garden' | 'workshop' | 'meadow';
type Material = 'grass' | 'soil' | 'water' | 'stone' | 'path';
type Cell = { material: Material; detail?: 'tea' | 'flowers' | 'shrub' | 'bridge' | 'none' };

const maps: Record<SceneKind, Cell[][]> = {
  garden: [
    [{ material: 'grass', detail: 'shrub' }, { material: 'grass', detail: 'tea' }, { material: 'grass' }, { material: 'grass', detail: 'shrub' }, { material: 'grass' }, { material: 'grass', detail: 'flowers' }],
    [{ material: 'grass' }, { material: 'soil', detail: 'tea' }, { material: 'path' }, { material: 'grass', detail: 'tea' }, { material: 'grass' }, { material: 'grass', detail: 'flowers' }],
    [{ material: 'grass' }, { material: 'soil', detail: 'tea' }, { material: 'path' }, { material: 'grass' }, { material: 'grass', detail: 'shrub' }, { material: 'water' }],
    [{ material: 'stone' }, { material: 'grass', detail: 'flowers' }, { material: 'grass' }, { material: 'grass' }, { material: 'water' }, { material: 'water' }],
  ],
  workshop: [
    [{ material: 'grass', detail: 'shrub' }, { material: 'grass' }, { material: 'grass' }, { material: 'grass', detail: 'flowers' }, { material: 'grass' }, { material: 'grass' }],
    [{ material: 'grass' }, { material: 'path' }, { material: 'path' }, { material: 'path' }, { material: 'grass' }, { material: 'grass', detail: 'shrub' }],
    [{ material: 'grass' }, { material: 'path' }, { material: 'path' }, { material: 'path' }, { material: 'grass' }, { material: 'grass' }],
    [{ material: 'stone' }, { material: 'grass' }, { material: 'grass' }, { material: 'grass', detail: 'flowers' }, { material: 'water' }, { material: 'water' }],
  ],
  meadow: [
    [{ material: 'grass', detail: 'flowers' }, { material: 'grass' }, { material: 'grass', detail: 'flowers' }, { material: 'grass' }, { material: 'grass', detail: 'shrub' }, { material: 'grass', detail: 'flowers' }],
    [{ material: 'grass' }, { material: 'stone' }, { material: 'grass', detail: 'flowers' }, { material: 'grass', detail: 'flowers' }, { material: 'grass' }, { material: 'grass' }],
    [{ material: 'water' }, { material: 'grass', detail: 'flowers' }, { material: 'grass' }, { material: 'stone' }, { material: 'grass', detail: 'flowers' }, { material: 'grass' }],
    [{ material: 'water' }, { material: 'water' }, { material: 'grass', detail: 'flowers' }, { material: 'grass' }, { material: 'grass', detail: 'shrub' }, { material: 'stone' }],
  ],
};

const surfaces: Record<Material, string> = {
  grass: 'url(#grass-top)', soil: 'url(#soil-top)', water: 'url(#water-top)', stone: 'url(#stone-top)', path: 'url(#path-top)',
};
const sides: Record<Material, [string, string]> = {
  grass: ['#548342', '#3d683a'], soil: ['#93613e', '#744831'], water: ['#268e9a', '#1e707e'], stone: ['#707a6c', '#596457'], path: ['#bc955b', '#947044'],
};

function points(cx: number, cy: number) {
  return {
    top: `${cx},${cy} ${cx + 34},${cy + 19} ${cx},${cy + 38} ${cx - 34},${cy + 19}`,
    left: `${cx - 34},${cy + 19} ${cx},${cy + 38} ${cx},${cy + 52} ${cx - 34},${cy + 33}`,
    right: `${cx},${cy + 38} ${cx + 34},${cy + 19} ${cx + 34},${cy + 33} ${cx},${cy + 52}`,
  };
}

function Flower({ x, y, color = '#f6cf68', scale = 1 }: { x: number; y: number; color?: string; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 2 C-7 -9 -14 -1 -5 4 C-14 10 -6 17 1 8 C8 17 16 10 7 4 C16 -3 8 -10 2 1Z" fill={color} stroke="#f9edbd" strokeWidth="1.2" />
    <circle cy="4" r="2.2" fill="#815d35" />
  </g>;
}

function TeaShrub({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#315d37" strokeWidth="1.2" strokeLinejoin="round">
    <ellipse cy="8" rx="14" ry="5" fill="#345f37" opacity=".35" stroke="none" />
    <path d="M-13 4 Q-16 -5 -7 -9 Q-4 -17 3 -11 Q10 -16 13 -7 Q19 -1 12 6Z" fill="#79a94e" />
    <path d="M-8 1 Q-11 -7 -3 -8 Q1 -14 5 -7 Q12 -9 11 -1 Q12 5 3 6Z" fill="#4d843f" />
    <path d="M-6 -2l5 5M1 -5l2 7M7 -3l-2 6" stroke="#b6cf73" strokeWidth="1" fill="none" />
  </g>;
}

function Detail({ cell, x, y, index }: { cell: Cell; x: number; y: number; index: number }) {
  if (cell.material === 'soil' && cell.detail === 'tea') {
    return <g transform={`translate(${x} ${y})`}>
      <path d="M-8 6Q-10 -2 -4 -7M0 7Q0 -4 5 -9M8 5Q11 -2 10 -5" fill="none" stroke="#48753b" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-7 0Q-13 -5 -11 -9Q-6 -10 -4 -4M2 -1Q-1 -8 3 -10Q8 -7 5 -2M8 1Q13 -4 15 -1Q14 4 9 5" fill="#80a94a" stroke="#355f35" strokeWidth="1" />
      <circle cx="-1" cy="6" r="1.7" fill="#d3ab62" />
    </g>;
  }
  if (cell.material === 'water') {
    return <g transform={`translate(${x} ${y})`} fill="none" stroke="#a8e0d0" strokeWidth="1.4" strokeLinecap="round" opacity=".8">
      <path d={`M-16 ${-3 + index % 3}q6 -3 12 0t12 0`} /><path d={`M-8 ${5 + index % 2}q6 -3 12 0`} />
      <circle cx="12" cy="-5" r="2" fill="#d8edaa" stroke="none" />
    </g>;
  }
  if (cell.material === 'stone') {
    return <g transform={`translate(${x} ${y})`}>
      <path d="M-18 4l5-10 11-4 14 4 8 9-6 8-22 1z" fill="#a7a88b" stroke="#646b5e" strokeWidth="2" strokeLinejoin="round" />
      <path d="M-8 -5l6 4-4 5M8 -5l-2 4 5 3" fill="none" stroke="#d3c89a" strokeWidth="1.5" strokeLinecap="round" />
    </g>;
  }
  if (cell.detail === 'tea' || cell.detail === 'shrub') return <TeaShrub x={x} y={y} scale={cell.detail === 'shrub' ? 1.1 : .78} />;
  if (cell.detail === 'flowers') {
    const colors = ['#f3d36c', '#f1a886', '#f4ead1'];
    return <g><Flower x={x - 9} y={y + 1} color={colors[index % colors.length]} scale={.78} /><Flower x={x + 9} y={y + 4} color={colors[(index + 1) % colors.length]} scale={.6} /></g>;
  }
  return null;
}

function TeaHouse({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
    <ellipse cx="0" cy="17" rx="31" ry="9" fill="#334c30" opacity=".28" />
    <path d="M-27 -1l27-17 28 17v23h-55z" fill="#d3a667" stroke="#624833" strokeWidth="2" />
    <path d="M-33 0L0-24 34 0l-5 4L0-16-29 4Z" fill="#a94f36" stroke="#673d30" strokeWidth="2" />
    <path d="M-10 8h20v14h-20z" fill="#6d4b34" stroke="#543d2d" strokeWidth="1.5" />
    <path d="M-23 5h9v8h-9zM14 5h9v8h-9z" fill="#9bc0a0" stroke="#624833" strokeWidth="1.2" />
    <path d="M-23 5h9M14 5h9" stroke="#f1d395" strokeWidth="1.5" />
  </g>;
}

function TerrainTile({ cell, col, row, scene }: { cell: Cell; col: number; row: number; scene: SceneKind }) {
  const cx = 260 + (col - row) * 40;
  const cy = 34 + (col + row) * 22;
  const p = points(cx, cy);
  const [sideA, sideB] = sides[cell.material];
  const isWorkshop = scene === 'workshop' && row === 1 && col === 2;
  return <g key={`${row}-${col}`} strokeLinejoin="round">
    <polygon points={p.left} fill={sideA} stroke="#344f36" strokeWidth="1.5" />
    <polygon points={p.right} fill={sideB} stroke="#344f36" strokeWidth="1.5" />
    <polygon points={p.top} fill={surfaces[cell.material]} stroke={cell.material === 'water' ? '#226f78' : '#36573a'} strokeWidth="1.7" />
    {cell.material === 'grass' && <path d={`M${cx-20} ${cy+19}l8-4m18 13l8-4m-34 6l3-2`} stroke="#c2d567" strokeWidth="1.4" strokeLinecap="round" opacity=".75" />}
    {cell.material === 'path' && <path d={`M${cx-14} ${cy+14}l6-3m10 13l5-3m-12-7l4-2`} stroke="#e7c780" strokeWidth="2" strokeLinecap="round" opacity=".75" />}
    <Detail cell={cell} x={cx} y={cy + 13} index={row * 7 + col} />
    {isWorkshop && <TeaHouse x={cx} y={cy + 8} />}
  </g>;
}

function Definitions() {
  return <defs>
    <linearGradient id="scene-sky" x2="0" y2="1"><stop stopColor="#b5d6c0" /><stop offset="1" stopColor="#e5dba2" /></linearGradient>
    <pattern id="grass-top" width="24" height="18" patternUnits="userSpaceOnUse"><rect width="24" height="18" fill="#80ad4d" /><path d="M4 13l2-4m11 6l2-4M17 4l2-2" stroke="#a9c65a" strokeWidth="1.4" strokeLinecap="round" /><circle cx="10" cy="5" r="1" fill="#5e8d42" /></pattern>
    <pattern id="soil-top" width="20" height="16" patternUnits="userSpaceOnUse"><rect width="20" height="16" fill="#9a6741" /><path d="M3 5l4-1m6 8l5-2M4 14l2-1" stroke="#c08a58" strokeWidth="1.5" strokeLinecap="round" /><circle cx="13" cy="4" r="1" fill="#694833" /></pattern>
    <pattern id="water-top" width="28" height="18" patternUnits="userSpaceOnUse"><rect width="28" height="18" fill="#328d96" /><path d="M2 6q5-4 10 0t10 0M-3 15q5-4 10 0t10 0" fill="none" stroke="#6bc0b4" strokeWidth="1.5" opacity=".8" /><circle cx="19" cy="12" r="1.4" fill="#d5e6a2" /></pattern>
    <pattern id="stone-top" width="30" height="20" patternUnits="userSpaceOnUse"><rect width="30" height="20" fill="#858d7b" /><path d="M0 9l9-4 8 3 2 8-9 4-10-4zm18-8l8 2 4 5-6 4-7-3" fill="#a4a88a" stroke="#66715f" strokeWidth="1.2" /></pattern>
    <pattern id="path-top" width="30" height="20" patternUnits="userSpaceOnUse"><rect width="30" height="20" fill="#c4a16b" /><path d="M0 0h15v10H0zm15 10h15v10H15z" fill="none" stroke="#a98552" strokeWidth="1.5" /><path d="M4 4h5m12 11h5" stroke="#e0c383" strokeWidth="1.3" strokeLinecap="round" /></pattern>
  </defs>;
}

export function ModularGardenScene({ scene }: { scene: SceneKind }) {
  const cells = maps[scene];
  const tiles: ReactNode[] = [];
  cells.forEach((row, r) => row.forEach((cell, c) => tiles.push(<TerrainTile key={`${r}-${c}`} cell={cell} col={c} row={r} scene={scene} />)));
  tiles.sort((a, b) => {
    const key = (node: ReactNode) => {
      if (!node || typeof node !== 'object' || !('key' in node)) return 0;
      const [r, c] = String(node.key).split('-').map(Number); return r + c;
    };
    return key(a) - key(b);
  });
  return <div className={`scene-art modular-scene scene-${scene}`}>
    <svg className="terrain-map" viewBox={scene === 'meadow' ? '35 12 450 252' : '106 10 388 252'} role="img" aria-label={scene === 'garden' ? 'Isometric modular tea garden with grass, soil, stone and water blocks' : scene === 'workshop' ? 'Modular garden path and tea workshop' : 'Flower meadow on modular grass and water blocks'}>
      <Definitions />
      <rect x="0" y="0" width="520" height="280" fill="url(#scene-sky)" />
      <circle cx="416" cy="46" r="19" fill="#f5d46e" />
      <g opacity=".16" fill="#fff8da"><ellipse cx="92" cy="62" rx="42" ry="12" /><ellipse cx="455" cy="95" rx="28" ry="9" /></g>
      {tiles}
      {scene === 'workshop' && <path d="M175 120q56-24 112 0" fill="none" stroke="#e4c77f" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 8" />}
    </svg>
    <span className="scene-caption">{scene === 'garden' ? 'HOMEBASE · ホーム' : scene === 'workshop' ? 'TEA WORKSHOP · 工房' : 'MEADOW · 花畑'}</span>
  </div>;
}
