const inks = { leaf: '#315b34', wood: '#68452e', cream: '#f4eacb' };

export function MatchTileArt({ type }: { type: number }) {
  const common = { strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return <svg className="match-art" viewBox="0 0 48 48" aria-hidden="true" {...common}>
    {type === 0 && <g stroke={inks.leaf} strokeWidth="1.8">
      <path d="M8 35q7-8 13-9" fill="none" strokeWidth="2.4" />
      <path d="M10 31q-7-7-7-12 9 0 13 9m2-1q-3-11 4-17 7 8 2 17m3 0q6-11 14-10-1 9-10 14" fill="#6e9d45" />
      <g fill="#f7f0dc"><ellipse cx="24" cy="20" rx="5.4" ry="9"/><ellipse cx="24" cy="20" rx="5.4" ry="9" transform="rotate(72 24 20)"/><ellipse cx="24" cy="20" rx="5.4" ry="9" transform="rotate(144 24 20)"/><ellipse cx="24" cy="20" rx="5.4" ry="9" transform="rotate(216 24 20)"/><ellipse cx="24" cy="20" rx="5.4" ry="9" transform="rotate(288 24 20)"/></g>
      <circle cx="24" cy="20" r="4.1" fill="#e9b84d" stroke="#855c32"/><circle cx="22.7" cy="18.7" r="1.1" fill="#fff2bc" stroke="none"/>
    </g>}
    {type === 1 && <g stroke={inks.leaf} strokeWidth="1.8">
      <path d="M12 36Q25 27 35 11M18 31Q10 29 8 22q9-1 13 6m3-4Q20 17 24 10q9 6 5 16m-1 1q8-8 15-5-3 8-13 10" fill="#76a94b"/>
      <path d="M12 36Q25 27 35 11M18 29l-7-6m15-3-1-7m3 14 9-4" fill="none" stroke="#c2d977" strokeWidth="1.4"/>
      <path d="M9 38q14 2 29-3" fill="none" stroke="#8a633e" strokeWidth="2.4"/>
    </g>}
    {type === 2 && <g stroke={inks.wood} strokeWidth="1.8">
      <path d="M31 16q12-2 10 8-1 6-9 5" fill="none" stroke="#e5d9b4" strokeWidth="4"/>
      <path d="M8 15h25l-2 21q-1 4-11 4T9 36Z" fill="#eee7cc"/><path d="M9 22h24l-2 14q-1 4-11 4t-11-4Z" fill="#7c9853" stroke="none"/><path d="M10 22q10 3 22 0" fill="none" stroke="#d1cb9f" strokeWidth="2"/>
      <path d="M14 12q6-5 13 0M13 16h15" fill="none" stroke="#77946e" strokeWidth="2.5"/>
      <path d="M13 17h15" fill="none" stroke="#fff7df" strokeWidth="2.5"/>
    </g>}
    {type === 3 && <g stroke="#76442e" strokeWidth="1.8">
      <path d="M23 13q-10-10-13 1M25 13q9-10 13-2" fill="#5f8e3d" stroke={inks.leaf}/>
      <path d="M24 15q-10-9-15 1-5 13 13 24 18-11 16-24-3-10-14-1Z" fill="#e6a250"/><path d="M24 17q-8-4-11 3-2 8 11 15 12-8 11-15-2-7-11-3Z" fill="#f5c674" stroke="none"/>
      <path d="M15 22q2 7 7 10" fill="none" stroke="#fff0bf" strokeWidth="2"/>
    </g>}
    {type === 4 && <g stroke="#493958" strokeWidth="1.8">
      <path d="M10 19q7 1 10-5 7 4 13 0 4 7 8 8-5 5-4 12-8-1-13 5-7-5-14-3 2-9 0-17Z" fill="#a58ab3"/>
      <g fill="#5b4f76"><circle cx="17" cy="20" r="6.3"/><circle cx="28" cy="19" r="6.5"/><circle cx="22" cy="29" r="6.8"/><circle cx="33" cy="29" r="5.6"/></g>
      <path d="M14 18q2-3 5-2m6-1q3-2 5 0m-10 12q2-3 5-2" fill="none" stroke="#d9c5e1" strokeWidth="2"/>
      <path d="M19 14q-2-8 3-10m6 10q3-7 8-6" fill="none" stroke="#668a43" strokeWidth="2.5"/>
    </g>}
    {type === 5 && <g stroke={inks.wood} strokeWidth="1.8">
      <path d="M12 16h24l-2 22q-1 4-10 4t-10-4Z" fill="#bb7938"/><path d="M14 22h20l-1 14q-1 3-9 3t-9-3Z" fill="#e8ab49"/>
      <path d="M10 14h28v5H10z" fill="#7d5637"/><path d="M19 13q5-6 10 0" fill="none" stroke="#5e803d" strokeWidth="3"/>
      <path d="M18 24q4 4 0 8m12-8q-4 4 0 8" fill="none" stroke="#f8d478" strokeWidth="1.8"/>
      <path d="M16 40q8 4 16 0" fill="none" stroke="#f0d8a2" strokeWidth="1.4"/>
    </g>}
  </svg>;
}
