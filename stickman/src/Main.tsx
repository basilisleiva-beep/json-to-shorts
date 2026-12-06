import React from 'react';
import {AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';
import props from './props.json';

export const INK = '#14161a', SKIN = '#a8afb8', HOOD = '#2f8f83', HOODD = '#1f6f66', PANTS = '#2b3347';
export const R = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const P = (x: number, y: number, len: number, deg: number) => { const r = deg * Math.PI / 180; return [x + Math.sin(r) * len, y + Math.cos(r) * len]; };

/* ---------- Character: Alex (grey head, teal hoodie) ---------- */
export type Expr = 'neutral' | 'smile' | 'tired' | 'dizzy' | 'shock' | 'sleep';
const Sleeve: React.FC<{ x: number; y: number; a: number; b: number }> = ({ x, y, a, b }) => {
  const [x2, y2] = P(x, y, 100, a); const [x3, y3] = P(x2, y2, 90, b);
  const pts = `${x},${y} ${x2},${y2} ${x3},${y3}`;
  return <g><polyline points={pts} fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
    <polyline points={pts} fill="none" stroke={HOOD} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={x3} cy={y3} r={21} fill={SKIN} stroke={INK} strokeWidth={7} /></g>;
};
const Face: React.FC<{ expr: Expr; f: number }> = ({ expr, f }) => {
  const blink = (f % 90) > 84;
  const eye = (cx: number) => {
    if (expr === 'sleep') return <path d={`M${cx - 14},-343 q14,12 28,0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (expr === 'dizzy') return <g transform={`translate(${cx},-345) rotate(${f * 14})`}><path d="M0,0 m-3,0 a3,3 0 1,1 6,0 a7,7 0 1,1 -14,0 a11,11 0 1,1 22,0" stroke={INK} strokeWidth={4} fill="none" /></g>;
    const big = expr === 'shock' ? 1.3 : 1;
    return <g><ellipse cx={cx} cy={-345} rx={15 * big} ry={(blink ? 2 : 17) * big} fill="#fff" stroke={INK} strokeWidth={4} />
      {!blink && <circle cx={cx + Math.sin(f / 25) * 3} cy={-343} r={expr === 'shock' ? 4 : 6.5} fill={INK} />}
      {expr === 'tired' && <path d={`M${cx - 17},-362 h34 v14 q-17,-12 -34,0z`} fill={SKIN} stroke={INK} strokeWidth={4} />}</g>;
  };
  const brow = (cx: number, s: number) => {
    const up = expr === 'shock' ? -10 : 0; const tilt = expr === 'tired' ? 7 * s : expr === 'shock' ? -3 * s : 0;
    return <line x1={cx - 15} y1={-374 + up + tilt} x2={cx + 15} y2={-374 + up - tilt} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  };
  return <g>{eye(-24)}{eye(24)}{expr !== 'sleep' && expr !== 'dizzy' && <>{brow(-24, 1)}{brow(24, -1)}</>}
    {expr === 'shock' ? <ellipse cx={0} cy={-300} rx={11} ry={16} fill={INK} />
      : expr === 'smile' ? <path d="M-20,-308 q20,22 40,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        : expr === 'tired' || expr === 'dizzy' ? <path d="M-16,-298 q16,-9 32,0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          : expr === 'sleep' ? <path d="M-10,-302 q10,7 20,0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            : <line x1={-13} y1={-302} x2={13} y2={-302} stroke={INK} strokeWidth={6} strokeLinecap="round" />}</g>;
};
export const Head: React.FC<{ expr: Expr; f: number }> = ({ expr, f }) => (
  <g><circle cx={0} cy={-340} r={66} fill={SKIN} stroke={INK} strokeWidth={8} /><Face expr={expr} f={f} /></g>);
export const Alex: React.FC<{ expr: Expr; f: number; armL: number[]; armR: number[]; tilt: number; dy: number; legs?: boolean; legAng?: number }> =
  ({ expr, f, armL, armR, tilt, dy, legs = true, legAng = 0 }) => (
    <g transform={`translate(0,${dy}) rotate(${tilt} 0 0)`}>
      {legs && <>{[-36, 36].map(x => <g key={x} transform={`rotate(${x < 0 ? legAng : -legAng} ${x} 0)`}><line x1={x} y1={0} x2={x} y2={175} stroke={INK} strokeWidth={50} strokeLinecap="round" /><line x1={x} y1={0} x2={x} y2={175} stroke={PANTS} strokeWidth={38} strokeLinecap="round" />
        <ellipse cx={x + (x < 0 ? -10 : 10)} cy={185} rx={34} ry={14} fill="#e5e7eb" stroke={INK} strokeWidth={6} /></g>)}</>}
      <ellipse cx={0} cy={-268} rx={74} ry={30} fill={HOODD} stroke={INK} strokeWidth={7} />
      <path d="M-76,-250 q0,-30 76,-30 q76,0 76,30 v250 h-152z" fill={HOOD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <rect x={-48} y={-110} width={96} height={52} rx={14} fill={HOODD} opacity={0.7} />
      <line x1={-16} y1={-262} x2={-18} y2={-205} stroke="#e5e7eb" strokeWidth={5} strokeLinecap="round" /><line x1={16} y1={-262} x2={18} y2={-205} stroke="#e5e7eb" strokeWidth={5} strokeLinecap="round" />
      <Sleeve x={-70} y={-240} a={armL[0]} b={armL[1]} /><Sleeve x={70} y={-240} a={armR[0]} b={armR[1]} />
      <Head expr={expr} f={f} />
    </g>);

/* ---------- Environment ---------- */
export const City: React.FC<{ x0: number; f: number; base: number }> = ({ x0, f, base }) => <g>{Array.from({ length: 8 }).map((_, i) => {
  const h = 90 + R(i + 3) * 170, w = 58, x = x0 + i * 62;
  return <g key={i}><rect x={x} y={base - h} width={w} height={h} fill="#0a1522" />
    {Array.from({ length: Math.floor(h / 36) }).map((_, j) => R(i * 9 + j) > 0.45 && <rect key={j} x={x + 10 + (j % 2) * 24} y={base - h + 12 + j * 32} width={14} height={16} fill="#fde68a" opacity={0.45 + 0.4 * Math.sin(f / 18 + i + j)} />)}</g>;
})}</g>;
export const Clock: React.FC<{ f: number; speed: number; x: number; y: number }> = ({ f, speed, x, y }) => (
  <g transform={`translate(${x},${y})`}><circle r={86} fill="#f8fafc" stroke={INK} strokeWidth={9} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-70} x2={0} y2={-78} stroke={INK} strokeWidth={4} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-58} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * speed})`} />
    <line x1={0} y1={0} x2={0} y2={-38} stroke="#ef4444" strokeWidth={8} strokeLinecap="round" transform={`rotate(${f * speed / 12})`} /></g>);
const Room: React.FC<{ kind: string; f: number; cam: number }> = ({ kind, f, cam }) => {
  const t = f / 30; const void_ = kind === 'halluc'; const bed = kind === 'brain' || kind === 'sleep';
  const w1 = void_ ? '#2e1065' : bed ? '#172554' : '#1d3b4a', w2 = void_ ? '#581c87' : bed ? '#1e3a8a' : '#12303f';
  return (<g>
    <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={w1} /><stop offset="1" stopColor={w2} /></linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1030" /><stop offset="1" stopColor="#25346b" /></linearGradient>
      <radialGradient id="glow"><stop offset="0" stopColor="#fff7c2" stopOpacity="0.85" /><stop offset="1" stopColor="#fff7c2" stopOpacity="0" /></radialGradient></defs>
    <rect x={-1000} y={-200} width={2000} height={1210} fill="url(#wall)" />
    {Array.from({ length: 16 }).map((_, i) => <line key={i} x1={-900 + i * 120} y1={-200} x2={-900 + i * 120} y2={1000} stroke="#fff" opacity={0.04} strokeWidth={30} />)}
    {/* window with parallax sky */}
    <rect x={-430} y={190} width={330} height={430} fill="url(#sky)" stroke={INK} strokeWidth={10} />
    <g transform={`translate(${cam * 0.25},0)`}><clipPath id="wc"><rect x={-430} y={190} width={330} height={430} /></clipPath><g clipPath="url(#wc)">
      {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={-430 + R(i) * 330} cy={190 + R(i + 40) * 250} r={1.5 + R(i + 9) * 2.5} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i))} />)}
      <circle cx={-190} cy={290} r={40} fill="#fde68a" /><circle cx={-190} cy={290} r={110} fill="url(#glow)" opacity={0.35} />
      <City x0={-440} f={f} base={620} /></g></g>
    <line x1={-265} y1={190} x2={-265} y2={620} stroke={INK} strokeWidth={8} /><line x1={-430} y1={400} x2={-100} y2={400} stroke={INK} strokeWidth={8} />
    {void_ && <>{Array.from({ length: 8 }).map((_, i) => <g key={i} transform={`translate(${-420 + R(i) * 840},${120 + R(i + 7) * 640 + Math.sin(t * 1.6 + i) * 24}) scale(${0.7 + R(i + 3) * 0.9})`} opacity={0.6}><ellipse rx={60} ry={34} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={Math.sin(t * 2 + i) * 18} r={17} fill={INK} /></g>)}
      {Array.from({ length: 6 }).map((_, i) => <text key={i} x={-480 + R(i + 30) * 900} y={80 + ((t * 80 + i * 190) % 900)} fontSize={96} fontWeight={900} fill="#fff" opacity={0.25} fontFamily="Arial">?</text>)}</>}
    {!bed && !void_ && <Clock f={f} speed={kind === 'intro' || kind === 'loop' ? 1.2 : 9} x={260} y={330} />}
    {kind === 'shutdown' && <g transform="translate(300,440)"><rect x={-120} y={-60} width={240} height={120} rx={18} fill="#fff" stroke={INK} strokeWidth={9} /><rect x={120} y={-24} width={22} height={48} fill={INK} /><rect x={-108} y={-48} width={Math.max(14, 190 - f * 1.5)} height={96} rx={10} fill="#ef4444" /></g>}
    {bed && <g>
      <circle cx={380} cy={300} r={40} fill="#fde047" /><circle cx={380} cy={300} r={170} fill="url(#glow)" opacity={0.3} />
      <rect x={-470} y={560} width={940} height={330} rx={30} fill="#7c2d12" stroke={INK} strokeWidth={9} />
    </g>}
    {/* floor */}
    <rect x={-1000} y={1000} width={2000} height={1000} fill={bed ? '#0f172a' : '#0b1a22'} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={-1000 + i * 170} y1={1000} x2={-1700 + i * 300} y2={1920} stroke="#1e293b" strokeWidth={4} />)}
    <ellipse cx={0} cy={1008} rx={300} ry={26} fill="#000" opacity={0.35} />
    {Array.from({ length: 10 }).map((_, i) => <circle key={'d' + i} cx={-800 + R(i + 70) * 1600 + Math.sin(t + i) * 30} cy={1500 - ((t * 36 + R(i + 80) * 1300) % 1500)} r={8 + R(i + 90) * 22} fill="#fff" opacity={0.06} />)}
  </g>);
};
export const Desk: React.FC<{ f: number; cans: number }> = ({ f, cans }) => (
  <g><rect x={-460} y={846} width={920} height={40} rx={8} fill="#92400e" stroke={INK} strokeWidth={8} />
    <rect x={-440} y={886} width={880} height={114} fill="#78350f" stroke={INK} strokeWidth={8} />
    {/* laptop (side view) */}
    <g transform="translate(250,846)"><rect x={-90} y={-14} width={180} height={14} fill="#94a3b8" stroke={INK} strokeWidth={6} />
      <rect x={-6} y={-190} width={14} height={180} rx={4} fill="#475569" stroke={INK} strokeWidth={6} transform="rotate(14 0 -14)" /></g>
    <g transform="translate(-330,846)"><rect x={-34} y={-70} width={68} height={70} rx={8} fill="#f8fafc" stroke={INK} strokeWidth={7} /><path d="M34,-52 q30,2 30,24 q0,22 -30,22" fill="none" stroke={INK} strokeWidth={7} />
      {[0, 1, 2].map(i => <path key={i} d="M-10,-86 q-12,-24 0,-48" stroke="#fff" strokeWidth={5} fill="none" opacity={0.5 - ((f / 40 + i * 0.3) % 1) * 0.4} transform={`translate(${i * 12},${-((f / 3 + i * 14) % 30)})`} />)}</g>
    {Array.from({ length: cans }).map((_, i) => <g key={i} transform={`translate(${-250 + i * 46},846)`}><rect x={-17} y={-80} width={34} height={80} rx={7} fill={['#22c55e', '#f59e0b', '#ef4444', '#38bdf8', '#a855f7'][i % 5]} stroke={INK} strokeWidth={6} /><rect x={-17} y={-60} width={34} height={14} fill="#fff" opacity={0.7} /></g>)}
  </g>);
export const Brain: React.FC<{ f: number }> = ({ f }) => { const t = f / 30; return (
  <g transform="translate(120,330)"><circle r={190} fill="url(#glow)" opacity={0.25 + 0.15 * Math.sin(t * 3)} />
    <g transform={`scale(${1 + 0.03 * Math.sin(t * 4)})`}><circle cx={-48} cy={0} r={78} fill="#f9a8d4" stroke={INK} strokeWidth={8} /><circle cx={48} cy={0} r={78} fill="#f9a8d4" stroke={INK} strokeWidth={8} />
      <path d="M0,-72 q-18,40 0,72 q18,32 0,64 M-92,-20 q30,16 56,-4 M40,26 q30,-14 56,6" fill="none" stroke="#be185d" strokeWidth={7} strokeLinecap="round" /></g>
    {Array.from({ length: 9 }).map((_, i) => { const p = ((t * 0.7 + i * 0.37) % 1); return <circle key={i} cx={-90 + R(i) * 180 + Math.sin(p * 6 + i) * 14} cy={-60 - p * 260} r={9 + R(i + 5) * 8} fill="#94a3b8" opacity={0.9 * (1 - p)} />; })}
    {Array.from({ length: 6 }).map((_, i) => { const a = (t * 1.4 + i) * 1.05; return <path key={'s' + i} d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4z" fill="#fde047" transform={`translate(${Math.cos(a + i) * 120},${Math.sin(a * 1.3 + i) * 110}) scale(${0.6 + 0.5 * Math.abs(Math.sin(t * 3 + i))})`} />; })}
  </g>); };
export const Blanket: React.FC = () => <g><rect x={-460} y={800} width={80} height={170} rx={30} fill="#7c2d12" stroke={INK} strokeWidth={8} /><ellipse cx={-210} cy={806} rx={120} ry={40} fill="#e5e7eb" stroke={INK} strokeWidth={8} /></g>;
export const BlanketFront: React.FC = () => <path d="M-300,846 q320,-30 740,-6 v130 h-740z" fill="#0ea5a0" stroke={INK} strokeWidth={8} />;

/* ---------- Scene logic ---------- */
export const SHOTS_ROOM: number[][] = [[1.3, 0, 880], [1.9, 0, 780], [3.0, 0, 520], [1.35, 230, 900], [2.2, 0, 700], [1.3, -240, 880]];
export const SHOTS_BED: number[][] = [[1.15, 0, 960], [2.2, -150, 790], [3.2, -190, 780], [1.5, 120, 600], [2.0, -100, 820]];

export const Caption: React.FC<{ text: string; f: number; speech: number }> = ({ text, f, speech }) => {
  const words = text.split(' '); const lens = words.map(w => w.replace(/[^a-z0-9]/gi, '').length + (/[.,]$/.test(w) ? 2 : 0) + 1);
  const total = lens.reduce((a, b) => a + b, 0); let acc = 0; const starts = lens.map(l => { const s = acc; acc += l; return s / total * speech; });
  let wi = starts.findIndex((s, i) => f < (starts[i + 1] ?? 1e9)); if (wi < 0) wi = words.length - 1;
  const rel = f - starts[wi]; const sc = interpolate(rel, [0, 4, 9], [0.7, 1.12, 1], { extrapolateRight: 'clamp' });
  const w = words[wi].replace(/[.,]$/, '').toUpperCase(); const hot = /^(ALEX|DRUNK|NAPS|THINGS|SHUT|WASTE|SLEEPING|AWAKE|WEEK|NIGHT|DAYS|THREE|TWO|ONE|WATER|DEHYDRATION|THIRST|DARKEN|CONFUSION|FAINTING|HEAT|EXERCISE|ILLNESS|WARNING|STOPPED|DRINKING)$/.test(w);
  return <div style={{ textAlign: 'center', fontFamily: 'Arial Black, Arial, sans-serif', fontWeight: 900, fontSize: w.length > 8 ? 130 : 160, color: hot ? '#fde047' : '#fff', transform: `scale(${sc})`, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textShadow: '0 8px 0 #000' }}>{w}</div>;
};

const Scene: React.FC<{ s: any }> = ({ s }) => {
  const f = useCurrentFrame(); const t = f / 30; const kind: string = s.kind;
  const bed = kind === 'brain' || kind === 'sleep';
  const shots = bed ? SHOTS_BED : SHOTS_ROOM; const SH = 48; const si = Math.floor(f / SH); const sp = (f % SH) / SH;
  const [z0, fx, fy] = shots[si % shots.length]; const z = z0 * (1 + 0.06 * sp);
  const shake = kind === 'halluc' ? Math.sin(f * 2.3) * 5 : kind === 'drunk' ? Math.sin(f / 6) * 6 : 0;
  // character params per kind
  let expr: Expr = 'neutral', tilt = 0, dy = 0, aL = [-6 + Math.sin(f / 2) * 3, 8], aR = [6 - Math.cos(f / 2.2) * 3, -8], cans = 0;
  if (kind === 'intro') { expr = f > 40 ? 'smile' : 'neutral'; }
  if (kind === 'loop') { expr = 'tired'; tilt = 4 + Math.sin(t) * 2; cans = 5; aL = [-8, 6]; aR = [8, -6]; }
  if (kind === 'drunk') { expr = 'dizzy'; tilt = Math.sin(t * 2.4) * 11; cans = 2; }
  if (kind === 'nap') { expr = 'tired'; const k = f % 40; tilt = k < 26 ? 4 : 4 + (k - 26) * 2.2; cans = 3; aL = [-8, 6]; aR = [8, -6]; if (k > 34) expr = 'sleep'; }
  if (kind === 'halluc') { expr = 'shock'; dy = Math.sin(f * 1.7) * 3; cans = 4; aL = [-128 - Math.sin(f) * 6, -20]; aR = [128 + Math.sin(f) * 6, 20]; }
  if (kind === 'shutdown') { expr = 'tired'; tilt = 14 + Math.sin(t) * 3; dy = 14; cans = 5; aL = [-4, 4]; aR = [4, -4]; }
  const sit = !bed; const charY = 880;
  const sleepZ = kind === 'nap' && f % 40 > 34 || kind === 'sleep' || kind === 'brain';
  return (<AbsoluteFill style={{ background: '#0b1a22' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${540 + shake},960) scale(${z}) translate(${-fx},${-fy})`}>
        <Room kind={kind} f={f} cam={fx} />
        {sit && <g transform={`translate(0,${charY})`}><Alex expr={expr} f={f} armL={aL} armR={aR} tilt={tilt} dy={dy} legs={false} /></g>}
        {sit && <Desk f={f} cans={cans} />}
        {bed && <><Blanket /><g transform="translate(-210,1150)"><Head expr="sleep" f={f} /></g><BlanketFront /></>}
        {kind === 'brain' && <Brain f={f} />}
        {sleepZ && [0, 1, 2].map(i => <text key={i} x={(bed ? -120 : 90) + i * 44} y={(bed ? 650 : 560) - i * 50 - ((f * 1.2 + i * 14) % 40)} fontSize={60 + i * 18} fontWeight={900} fill="#fff" fontFamily="Arial" opacity={0.9 - i * 0.15}>z</text>)}
      </g>
      {kind === 'halluc' && Array.from({ length: 6 }).map((_, i) => <rect key={i} x={0} y={(f * 17 + i * 330) % 1920} width={1080} height={6} fill="#fff" opacity={0.1} />)}
    </svg>
    <div style={{ position: 'absolute', top: 1220, left: 0, right: 0 }}><Caption text={s.text} f={f} speech={s.frames - 10} /></div>
    <Audio src={staticFile(s.audio)} />
    <Sequence from={0} durationInFrames={14}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} /></Sequence>
    {kind === 'halluc' && <Sequence from={0} durationInFrames={20}><Audio src={staticFile('sfx/thump.wav')} volume={0.6} /></Sequence>}
    {kind === 'sleep' && <Sequence from={4} durationInFrames={30}><Audio src={staticFile('sfx/ding.wav')} volume={0.3} /></Sequence>}
    {[1, 2, 3].map(k => <Sequence key={k} from={k * SH} durationInFrames={6}><Audio src={staticFile('sfx/pop.wav')} volume={0.25} /></Sequence>)}
  </AbsoluteFill>);
};

/* ================= WATER SCENARIO ================= */
const WATER = new Set(['waterintro', 'fluidloss', 'thirst', 'urine', 'emergency', 'factors', 'takeaway', 'waterloop']);
export const hand = (sx: number, sy: number, a: number, b: number) => { const [x2, y2] = P(sx, sy, 100, a); return P(x2, y2, 90, b); };
export const Glass: React.FC<{ x: number; y: number; level: number; rot?: number }> = ({ x, y, level, rot = 0 }) => {
  const top = -70 + (1 - level) * 62; const lx = -26 + (top + 70) / 70 * 6;
  return <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <path d={`M${lx},${top} L${-lx},${top} L20,0 L-20,0z`} fill="#38bdf8" opacity={0.85} />
    <path d="M-26,-70 L26,-70 L20,0 L-20,0z" fill="#e0f2fe" fillOpacity={0.35} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>;
};
export const Counter: React.FC<{ top: string; front: string; doors?: boolean }> = ({ top, front, doors }) => (
  <g><rect x={-520} y={846} width={1040} height={40} rx={8} fill={top} stroke={INK} strokeWidth={8} />
    <rect x={-500} y={886} width={1000} height={114} fill={front} stroke={INK} strokeWidth={8} />
    {doors && [-250, 0, 250].map(x => <rect key={x} x={x - 100} y={906} width={200} height={74} rx={8} fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />)}</g>);
export const Drop: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = '#38bdf8', o = 1 }) => (
  <path d="M0,-30 C20,-2 26,10 26,20 A26,26 0 1,1 -26,20 C-26,10 -20,-2 0,-30z" fill={c} stroke={INK} strokeWidth={5} opacity={o} transform={`translate(${x},${y}) scale(${s})`} />);
const WRoom: React.FC<{ kind: string; f: number; fy2?: number }> = ({ kind, f }) => {
  const t = f / 30;
  const th: any = {
    waterintro: ['#fff3c4', '#fde9a8', '#d6b58a'], waterloop: ['#fff3c4', '#fde9a8', '#d6b58a'],
    fluidloss: ['#f1f5f9', '#cbd5e1', '#94a3b8'], thirst: ['#b7c9a8', '#9db38d', '#a98467'],
    urine: ['#9fb1c4', '#7f93aa', '#5f6f86'], emergency: ['#4a1d5a', '#0f4c5c', '#1b1034'],
    factors: ['#7dd3fc', '#fef9c3', '#4ade80'], takeaway: ['#e2e8f0', '#cbd5e1', '#94a3b8']
  }[kind];
  return (<g>
    <defs><linearGradient id="ww" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={th[0]} /><stop offset="1" stopColor={th[1]} /></linearGradient></defs>
    <rect x={-1000} y={-300} width={2000} height={1310} fill="url(#ww)" />
    {(kind === 'waterintro' || kind === 'waterloop') && <g>
      <rect x={-420} y={150} width={340} height={440} fill="#bae6fd" stroke={INK} strokeWidth={10} />
      <polygon points="-420,150 -80,150 160,1000 -240,1000" fill="#fff" opacity={0.22 + 0.05 * Math.sin(t * 2)} />
      <line x1={-250} y1={150} x2={-250} y2={590} stroke={INK} strokeWidth={8} /><line x1={-420} y1={370} x2={-80} y2={370} stroke={INK} strokeWidth={8} />
      <circle cx={-170} cy={260} r={36} fill="#fde047" />
      <rect x={160} y={160} width={300} height={180} rx={10} fill="#e7d5b5" stroke={INK} strokeWidth={8} /><rect x={170} y={350} width={280} height={30} fill="#cdb48a" stroke={INK} strokeWidth={6} />
      <g transform="translate(330,846)"><path d="M-70,-30 q70,70 140,0z" fill="#fff" stroke={INK} strokeWidth={7} />{[['#ef4444', -30], ['#f59e0b', 5], ['#22c55e', 38]].map(([c, x]: any, i) => <circle key={i} cx={x} cy={-40 - (i % 2) * 12} r={22} fill={c} stroke={INK} strokeWidth={5} />)}</g></g>}
    {kind === 'fluidloss' && <g>
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={-900 + (i % 10) * 200} cy={-100 + Math.floor(i / 10) * 300} r={5} fill="#94a3b8" opacity={0.5} />)}
      <g transform="translate(250,520)">
        <rect x={-110} y={0} width={220} height={340} rx={16} fill="#fff" stroke={INK} strokeWidth={9} />
        <rect x={-100} y={Math.min(320, 70 + f * 1.6)} width={200} height={Math.max(10, 330 - Math.min(320, 70 + f * 1.6))} rx={8} fill="#38bdf8" />
        {[0, 1, 2].map(i => { const p = ((t * 0.9 + i / 3) % 1); return <Drop key={i} x={150 + p * 150} y={200 + p * 150} s={0.5} o={1 - p} />; })}
        <path d="M120,150 l110,60 m-24,-4 l24,4 l-6,-22" stroke="#ef4444" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-150,-60 l60,40 m-14,-2 l14,2 l-4,-14" stroke="#3b82f6" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g></g>}
    {kind === 'thirst' && <g>
      <rect x={-470} y={620} width={940} height={260} rx={40} fill="#c9b79c" stroke={INK} strokeWidth={9} /><rect x={-520} y={740} width={100} height={170} rx={30} fill="#b8a283" stroke={INK} strokeWidth={9} /><rect x={420} y={740} width={100} height={170} rx={30} fill="#b8a283" stroke={INK} strokeWidth={9} />
      <g transform="translate(-600,0)"><rect x={-8} y={300} width={16} height={700} fill={INK} /><path d="M-90,300 l180,0 l-45,-120 h-90z" fill="#fde047" stroke={INK} strokeWidth={8} /><circle cx={0} cy={240} r={230} fill="#fff7c2" opacity={0.3} /></g>
      <rect x={160} y={150} width={280} height={340} fill="#fde9a8" stroke={INK} strokeWidth={9} /><polygon points="160,150 440,150 300,1000 -120,1000" fill="#fff" opacity={0.18} />
      <ellipse cx={0} cy={1090} rx={480} ry={60} fill="#d4a373" stroke={INK} strokeWidth={7} /></g>}
    {kind === 'urine' && <g>
      <rect x={140} y={120} width={300} height={400} rx={14} fill="#dbeafe" stroke={INK} strokeWidth={10} />
      {[0, 1, 2, 3].map(i => <Drop key={i} x={-420 + i * 90} y={300} s={0.9} o={0.35} c="#bfdbfe" />)}
      <circle cx={-60} cy={300} r={58} fill="#fff" opacity={0.6} stroke="#ef4444" strokeWidth={7} /><Drop x={-60} y={300} s={1.0} c="#b45309" />
      <g transform="translate(300,846)"><path d="M-130,0 h260 v-26 q-130,60 -260,0z" fill="#fff" stroke={INK} strokeWidth={7} /><path d="M70,-30 v-110 q0,-30 -40,-30 h-50" stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
        <Drop x={-20} y={-150 + ((f % 45) * 3.6)} s={0.5} o={f % 45 < 38 ? 1 : 0} /></g>
      <rect x={-1000} y={-300} width={2000} height={1310} fill="#1e3a8a" opacity={0.18} /></g>}
    {kind === 'emergency' && <g>
      <g transform={`translate(0,520) scale(${1 + 0.04 * Math.sin(t * 3)})`}><path d="M0,-260 L270,200 L-270,200z" fill="none" stroke="#fbbf24" strokeWidth={26} strokeLinejoin="round" opacity={0.3} /><rect x={-12} y={-100} width={24} height={150} rx={10} fill="#fbbf24" opacity={0.3} /><circle cx={0} cy={110} r={16} fill="#fbbf24" opacity={0.3} /></g>
      {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-800 + R(i + 5) * 1600 + Math.sin(t + i) * 30} cy={1100 - ((t * 50 + R(i + 15) * 1200) % 1300)} r={10 + R(i) * 20} fill="#fff" opacity={0.08} />)}</g>}
    {kind === 'factors' && <g>
      <g transform={`translate(330,230) rotate(${t * 14})`}><circle r={90} fill="#fde047" stroke={INK} strokeWidth={8} />{Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-115} x2={0} y2={-160} stroke="#f59e0b" strokeWidth={14} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}</g>
      {[[-300, 200], [-80, 330]].map(([x, y], i) => <g key={i} transform={`translate(${x + ((t * 20) % 80)},${y})`}><ellipse rx={90} ry={34} fill="#fff" /><ellipse cx={-50} cy={10} rx={60} ry={28} fill="#fff" /><ellipse cx={50} cy={10} rx={60} ry={28} fill="#fff" /></g>)}
      <path d="M-1000,860 q300,-200 700,-60 q400,140 1300,-80 v280 h-2000z" fill="#86efac" stroke={INK} strokeWidth={6} />
      <polygon points="-120,1000 120,1000 420,1920 -420,1920" fill="#d6b58a" opacity={0.9} /></g>}
    {kind === 'takeaway' && <g>
      <rect x={-460} y={120} width={300} height={420} fill="#f8fafc" stroke={INK} strokeWidth={10} /><polygon points="-460,120 -160,120 120,1000 -300,1000" fill="#fff" opacity={0.35} />
      <line x1={-310} y1={120} x2={-310} y2={540} stroke={INK} strokeWidth={8} />
      <rect x={200} y={150} width={280} height={560} fill="#94a3b8" stroke={INK} strokeWidth={9} />
      {[0, 1, 2, 3].map(r => <g key={r}><rect x={210} y={170 + r * 135} width={260} height={8} fill={INK} />{Array.from({ length: 6 }).map((_, i) => <rect key={i} x={216 + i * 42} y={80 + r * 135 + (i % 3) * 8} width={30} height={90 - (i % 3) * 8} fill={['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6'][(i + r) % 6]} stroke={INK} strokeWidth={4} />)}</g>)}</g>}
    {/* floor */}
    <rect x={-1000} y={1000} width={2000} height={1000} fill={th[2]} />
    {kind !== 'factors' && Array.from({ length: 12 }).map((_, i) => <line key={i} x1={-1000 + i * 170} y1={1000} x2={-1700 + i * 300} y2={1920} stroke="#000" opacity={0.08} strokeWidth={4} />)}
    <ellipse cx={0} cy={1008} rx={300} ry={26} fill="#000" opacity={0.22} />
  </g>);
};
const SHOTS_ABS: number[][] = [[1.3, 60, 880], [2.0, 230, 640], [1.6, -100, 760], [2.4, 230, 700], [1.4, 40, 820]];
const WScene: React.FC<{ s: any }> = ({ s }) => {
  const f = useCurrentFrame(); const t = f / 30; const kind: string = s.kind;
  const sit = ['waterintro', 'waterloop', 'urine', 'takeaway'].includes(kind);
  const charX = kind === 'fluidloss' ? -190 : 0; const charY = sit ? 880 : 815;
  const shots = kind === 'fluidloss' ? SHOTS_ABS : SHOTS_ROOM; const SH = 48; const si = Math.floor(f / SH); const sp = (f % SH) / SH;
  const [z0, fx0, fy] = shots[si % shots.length]; const fx = fx0 + (kind === 'fluidloss' ? 0 : charX * 0.6); const z = z0 * (1 + 0.06 * sp);
  const shake = kind === 'emergency' ? Math.sin(f / 4) * 7 * (si < 2 ? 1 : 0.3) : 0;
  let expr: Expr = 'neutral', tilt = 0, dy = 0, legAng = 0; let aL = [-6, 8], aR = [6, -8]; let glass: any = null;
  const lerp = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
  if (kind === 'waterintro') { const k = interpolate(f, [0, 46], [0, 1], { extrapolateRight: 'clamp' }); aR = lerp([36, -112], [6, -6], k); const h = hand(70, -240, aR[0], aR[1]); glass = { x: h[0], y: charY + h[1] + 20, level: 0.8 }; }
  if (kind === 'waterloop') { const k = interpolate(f, [0, 40], [0, 1], { extrapolateRight: 'clamp' }); aR = lerp([6, -6], [38, -125], k); const h = hand(70, -240, aR[0], aR[1]); glass = { x: h[0], y: charY + h[1] + 20, level: 0.8 - 0.4 * Math.max(0, (f - 45) / 30), rot: k > 0.9 ? -25 : 0 }; expr = f > 36 ? 'smile' : 'neutral'; }
  if (kind === 'fluidloss') { aR = [96, 40 + Math.sin(f / 8) * 6]; aL = [-6, 8]; }
  if (kind === 'thirst') { expr = 'tired'; aR = [-95, 150]; tilt = 2; dy = Math.sin(t * 3) * 2; }
  if (kind === 'urine') { expr = 'neutral'; aL = [-8, 8]; aR = [8, -8]; }
  if (kind === 'emergency') { expr = 'dizzy'; tilt = Math.sin(t * 2.4) * 9; aL = [-30 - Math.sin(t * 3) * 14, 10]; aR = [30 + Math.sin(t * 3) * 14, -10]; }
  if (kind === 'factors') { expr = 'tired'; legAng = Math.sin(f / 3) * 26; dy = -Math.abs(Math.sin(f / 3)) * 14; aL = [-30 + Math.sin(f / 3) * 40, 70]; aR = [30 - Math.sin(f / 3) * 40, -70]; }
  if (kind === 'takeaway') { aL = [-20, 20]; aR = [20, -20]; expr = f > 30 ? 'smile' : 'neutral'; }
  const th = kind === 'waterloop' ? 'waterintro' : kind;
  return (<AbsoluteFill style={{ background: '#fde9a8' }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${540 + shake},960) scale(${z}) translate(${-fx},${-fy})`}>
        <WRoom kind={kind === 'waterloop' ? 'waterloop' : kind} f={f} />
        {kind === 'thirst' && null}
        <g transform={`translate(${charX},${charY})`}><Alex expr={expr} f={f} armL={aL} armR={aR} tilt={tilt} dy={dy} legs={!sit} legAng={legAng} /></g>
        {sit && <Counter top={kind === 'takeaway' ? '#cbd5e1' : kind === 'urine' ? '#e2e8f0' : '#e7d5b5'} front={kind === 'takeaway' ? '#94a3b8' : kind === 'urine' ? '#94a3b8' : '#cdb48a'} doors={kind !== 'takeaway'} />}
        {glass && <Glass x={glass.x} y={glass.y} level={glass.level} rot={glass.rot} />}
        {(kind === 'waterintro' || kind === 'waterloop') && null}
        {kind === 'takeaway' && <g transform="translate(0,846)"><rect x={-150} y={-70} width={300} height={70} rx={6} fill="#3b82f6" stroke={INK} strokeWidth={8} /><circle cx={0} cy={-35} r={24} fill="#fff" /><path d="M-12,-35 l8,10 l16,-22" stroke="#16a34a" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
        {kind === 'emergency' && [0, 1, 2].map(i => { const a = t * 3 + i * 2.1; return <g key={i} transform={`translate(${Math.cos(a) * 110},${815 - 340 + Math.sin(a) * 36}) rotate(${f * 12})`}><path d="M0,0 m-3,0 a3,3 0 1,1 6,0 a7,7 0 1,1 -14,0 a11,11 0 1,1 22,0 a16,16 0 1,1 -32,0" stroke="#fff" strokeWidth={4} fill="none" /></g>; })}
        {kind === 'factors' && <Drop x={90 + ((f * 2) % 40)} y={815 - 400 + (f * 4) % 90} s={0.7} o={1 - ((f * 4) % 90) / 90} />}
        {kind === 'thirst' && [0, 1].map(i => <path key={i} d="M-6,-10 q6,-14 12,0" stroke="#fff" strokeWidth={4} fill="none" transform={`translate(${70 + i * 30},${520 - ((f + i * 20) % 50)})`} opacity={0.6} />)}
      </g>
    </svg>
    <div style={{ position: 'absolute', top: 1220, left: 0, right: 0 }}><Caption text={s.text} f={f} speech={s.frames - 10} /></div>
    <Audio src={staticFile(s.audio)} />
    <Sequence from={0} durationInFrames={14}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} /></Sequence>
    {kind === 'waterintro' && <Sequence from={44} durationInFrames={14}><Audio src={staticFile('sfx/clink.wav')} volume={0.5} /></Sequence>}
    {kind === 'fluidloss' && <Sequence from={10} durationInFrames={30}><Audio src={staticFile('sfx/lowtone.wav')} volume={0.3} /></Sequence>}
    {kind === 'thirst' && <Sequence from={30} durationInFrames={12}><Audio src={staticFile('sfx/swallow.wav')} volume={0.5} /></Sequence>}
    {kind === 'urine' && [10, 55].map(k => <Sequence key={k} from={k} durationInFrames={10}><Audio src={staticFile('sfx/drip.wav')} volume={0.5} /></Sequence>)}
    {kind === 'emergency' && <Sequence from={0} durationInFrames={60}><Audio src={staticFile('sfx/hum.wav')} volume={0.25} /></Sequence>}
    {kind === 'factors' && Array.from({ length: 10 }).map((_, i) => <Sequence key={i} from={i * 10} durationInFrames={8}><Audio src={staticFile('sfx/step.wav')} volume={0.22} /></Sequence>)}
    {kind === 'takeaway' && <Sequence from={12} durationInFrames={15}><Audio src={staticFile('sfx/page.wav')} volume={0.4} /></Sequence>}
    {kind === 'waterloop' && <><Sequence from={5} durationInFrames={14}><Audio src={staticFile('sfx/clink.wav')} volume={0.3} /></Sequence><Sequence from={34} durationInFrames={34}><Audio src={staticFile('sfx/pour.wav')} volume={0.4} /></Sequence></>}
    {[1, 2, 3].map(k => <Sequence key={k} from={k * SH} durationInFrames={6}><Audio src={staticFile('sfx/pop.wav')} volume={0.2} /></Sequence>)}
  </AbsoluteFill>);
};
export const Main: React.FC = () => {
  let start = 0;
  return (<AbsoluteFill>
    <Audio src={staticFile('sfx/music.wav')} volume={0.1} />
    {(props.scenes as any[]).map((s, i) => { const from = start; start += s.frames; return <Sequence key={i} from={from} durationInFrames={s.frames}>{WATER.has(s.kind) ? <WScene s={s} /> : <Scene s={s} />}</Sequence>; })}
  </AbsoluteFill>);
};
