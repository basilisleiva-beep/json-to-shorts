import React from 'react';

export type SlideProps = {
  role: 'doctor' | 'engineer' | 'scientist' | 'astronaut' | 'everyday';
  mood: 'calm' | 'worried' | 'shock' | 'happy';
  tag: string;      // e.g. "WHAT IF Â· MEDICAL"
  n: number;
  total: number;
  text: string;     // *accent* words are highlighted
  kind: 'hook' | 'fact' | 'end';
};

const ACC: Record<string, string> = {doctor: '#4FD1C5', engineer: '#FFB703', scientist: '#7CFC8A', astronaut: '#7AA2FF', everyday: '#FF7AA2'};

const Character: React.FC<{role: SlideProps['role']; mood: SlideProps['mood']}> = ({role, mood}) => {
  const skin = '#F2C9A0', dark = '#1B1F3A';
  const coat = role === 'doctor' || role === 'scientist';
  const shirt = role === 'engineer' ? '#FF8C1A' : role === 'astronaut' ? '#F4F6FF' : role === 'everyday' ? '#FF7AA2' : '#2EC4B6';
  return (
    <svg viewBox="0 0 300 420" width={470} height={658}>
      {/* legs */}
      <rect x={105} y={320} width={38} height={85} rx={14} fill={role === 'astronaut' ? '#E1E5F5' : '#2B3156'} />
      <rect x={157} y={320} width={38} height={85} rx={14} fill={role === 'astronaut' ? '#E1E5F5' : '#2B3156'} />
      <ellipse cx={122} cy={407} rx={30} ry={11} fill={dark} />
      <ellipse cx={178} cy={407} rx={30} ry={11} fill={dark} />
      {/* arms */}
      <rect x={52} y={195} width={36} height={110} rx={18} fill={coat ? '#FFFFFF' : shirt} />
      <rect x={212} y={195} width={36} height={110} rx={18} fill={coat ? '#FFFFFF' : shirt} />
      <circle cx={70} cy={308} r={18} fill={skin} />
      <circle cx={230} cy={308} r={18} fill={skin} />
      {/* torso */}
      <rect x={85} y={180} width={130} height={160} rx={34} fill={shirt} />
      {coat && (<>
        <rect x={80} y={180} width={140} height={175} rx={30} fill="#FFFFFF" />
        <polygon points="150,182 128,182 150,250" fill="#DDE3F0" />
        <polygon points="150,182 172,182 150,250" fill="#DDE3F0" />
        <line x1={150} y1={250} x2={150} y2={350} stroke="#C5CEE3" strokeWidth={3} />
      </>)}
      {role === 'doctor' && (<>
        <path d="M118 190 Q112 250 150 262 Q188 250 182 190" fill="none" stroke="#2A2F52" strokeWidth={6} />
        <circle cx={150} cy={268} r={11} fill="#9AA5C4" />
        <rect x={168} y={300} width={22} height={22} rx={4} fill="#FF4D5E" />
        <rect x={176} y={304} width={6} height={14} fill="#fff" /><rect x={172} y={308} width={14} height={6} fill="#fff" />
      </>)}
      {role === 'engineer' && (<>
        <polygon points="100,185 125,185 125,340 100,340" fill="#E0E34A" opacity={0.9} />
        <polygon points="175,185 200,185 200,340 175,340" fill="#E0E34A" opacity={0.9} />
        <g transform="rotate(25 238 300)"><rect x={232} y={250} width={12} height={80} rx={5} fill="#9AA5C4" /><circle cx={238} cy={248} r={16} fill="#9AA5C4" /><rect x={233} y={228} width={10} height={22} fill={dark} /></g>
      </>)}
      {role === 'scientist' && (<>
        <path d="M232 262 h22 l-4 22 q-7 10 -14 0 z" fill="#7CFC8A" opacity={0.9} />
        <rect x={236} y={246} width={14} height={20} fill="#CFE9FF" />
      </>)}
      {/* neck + head */}
      <rect x={135} y={160} width={30} height={30} fill={skin} />
      <circle cx={150} cy={105} r={68} fill={skin} />
      {/* hair */}
      {role !== 'engineer' && role !== 'astronaut' && <path d="M84 98 Q86 38 150 36 Q216 38 216 98 Q196 62 150 66 Q104 62 84 98Z" fill="#3A2A22" />}
      {/* face */}
      <circle cx={126} cy={108} r={7} fill={dark} /><circle cx={174} cy={108} r={7} fill={dark} />
      {mood === 'shock' && (<><circle cx={126} cy={108} r={11} fill="#fff" stroke={dark} strokeWidth={3} /><circle cx={174} cy={108} r={11} fill="#fff" stroke={dark} strokeWidth={3} /><circle cx={126} cy={108} r={4} fill={dark} /><circle cx={174} cy={108} r={4} fill={dark} /></>)}
      {(mood === 'worried' || mood === 'shock') && (<>
        <line x1={110} y1={88} x2={138} y2={80} stroke={dark} strokeWidth={5} strokeLinecap="round" />
        <line x1={190} y1={88} x2={162} y2={80} stroke={dark} strokeWidth={5} strokeLinecap="round" />
      </>)}
      {mood === 'calm' && <path d="M130 140 Q150 150 170 140" fill="none" stroke={dark} strokeWidth={5} strokeLinecap="round" />}
      {mood === 'happy' && <path d="M126 134 Q150 162 174 134 Z" fill={dark} />}
      {mood === 'worried' && <path d="M130 148 Q150 134 170 148" fill="none" stroke={dark} strokeWidth={5} strokeLinecap="round" />}
      {mood === 'shock' && <ellipse cx={150} cy={146} rx={12} ry={15} fill={dark} />}
      {/* role headgear */}
      {role === 'engineer' && (<>
        <path d="M80 92 Q82 28 150 26 Q218 28 220 92 Z" fill="#FFB703" />
        <rect x={70} y={88} width={160} height={14} rx={7} fill="#FFB703" />
        <rect x={140} y={26} width={20} height={40} fill="#E59F00" />
      </>)}
      {role === 'scientist' && (<>
        <rect x={96} y={84} width={108} height={38} rx={16} fill="#BFEFFF" opacity={0.55} stroke="#2A2F52" strokeWidth={5} />
        <line x1={150} y1={90} x2={150} y2={116} stroke="#2A2F52" strokeWidth={5} />
      </>)}
      {role === 'doctor' && <circle cx={150} cy={52} r={14} fill="#E8EEF9" stroke="#9AA5C4" strokeWidth={4} />}
      {role === 'astronaut' && (<>
        <circle cx={150} cy={105} r={88} fill="#BFD7FF" opacity={0.28} stroke="#F4F6FF" strokeWidth={10} />
        <rect x={112} y={178} width={76} height={20} rx={8} fill="#E1E5F5" />
      </>)}
    </svg>
  );
};

const renderText = (t: string, color: string) =>
  t.split('*').map((p, i) => (i % 2 ? <span key={i} style={{color}}>{p}</span> : <React.Fragment key={i}>{p}</React.Fragment>));

export const Slide: React.FC<SlideProps> = ({role, mood, tag, n, total, text, kind}) => {
  const a = ACC[role];
  const big = kind === 'hook';
  return (
    <div style={{width: 1080, height: 1350, background: 'linear-gradient(160deg,#0B1030 0%,#161B4A 60%,#0B1030 100%)', fontFamily: '"Segoe UI","Arial Black",Arial,sans-serif', position: 'relative', overflow: 'hidden', color: '#fff'}}>
      <div style={{position: 'absolute', left: 70, top: 64, fontSize: 34, fontWeight: 800, letterSpacing: 4, color: a}}>{tag}</div>
      <div style={{position: 'absolute', right: 70, top: 64, fontSize: 34, fontWeight: 700, opacity: 0.6}}>{n}/{total}</div>
      <div style={{position: 'absolute', left: 70, top: 190, width: 940, fontSize: big ? 118 : 80, lineHeight: 1.12, fontWeight: 900}}>{renderText(text, a)}</div>
      <div style={{position: 'absolute', right: -10, bottom: -70}}><Character role={role} mood={mood} /></div>
      {n < total && <div style={{position: 'absolute', left: 70, bottom: 70, fontSize: 38, fontWeight: 800, color: a}}>{n === 1 ? 'SWIPE  →' : '→'}</div>}
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 10, width: `${(n / total) * 100}%`, background: a}} />
    </div>
  );
};

