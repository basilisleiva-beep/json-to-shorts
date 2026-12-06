import React from 'react';
import {AbsoluteFill, Sequence, Audio, OffthreadVideo, staticFile, useCurrentFrame, interpolate} from 'remotion';
import props from './props.json';
import {INK, R, Alex, Head, Caption, SHOTS_ROOM, SHOTS_BED, hand, Glass, Drop, Counter, Clock, City, Brain, Blanket, BlanketFront} from './Main';
import type {Expr} from './Main';

/* =====================================================================
   GENERIC ENGINE. A scene is pure data:
   {text, setting, tod, action, expr?, props:["name:arg", ...]}
   settings: kitchen office bathroom study bedroom living outdoor abstract dark street gym
   tod: day | evening | night
   actions: idle type drink setglass jog throat dizzy shock slump think point wave lift sleep phone eat facepalm shrug
   props: clock:fast battery:0.3 calendar:3 cans:4 glass:full|empty brain heart thermometer:0.8 drops dropdark sun
          warning eyes zzz sweat book apple phone beaker dumbbell money
   ===================================================================== */
type SetDef = { wall: [string, string]; floor: string; layout: 'sit' | 'stand' | 'bed'; counter?: [string, string]; charX?: number };
const SETTINGS: Record<string, SetDef> = {
  kitchen: {wall: ['#fff3c4', '#fde9a8'], floor: '#d6b58a', layout: 'sit', counter: ['#e7d5b5', '#cdb48a']},
  office: {wall: ['#1d3b4a', '#12303f'], floor: '#0b1a22', layout: 'sit', counter: ['#92400e', '#78350f']},
  bathroom: {wall: ['#9fb1c4', '#7f93aa'], floor: '#5f6f86', layout: 'sit', counter: ['#e2e8f0', '#94a3b8']},
  study: {wall: ['#e2e8f0', '#cbd5e1'], floor: '#94a3b8', layout: 'sit', counter: ['#cbd5e1', '#94a3b8']},
  bedroom: {wall: ['#172554', '#1e3a8a'], floor: '#0f172a', layout: 'bed'},
  living: {wall: ['#b7c9a8', '#9db38d'], floor: '#a98467', layout: 'stand'},
  outdoor: {wall: ['#7dd3fc', '#fef9c3'], floor: '#4ade80', layout: 'stand'},
  abstract: {wall: ['#f1f5f9', '#cbd5e1'], floor: '#94a3b8', layout: 'stand', charX: -190},
  dark: {wall: ['#4a1d5a', '#0f4c5c'], floor: '#1b1034', layout: 'stand'},
  street: {wall: ['#fdba74', '#fde68a'], floor: '#64748b', layout: 'stand'},
  gym: {wall: ['#334155', '#1e293b'], floor: '#0f172a', layout: 'stand'},
};
const TOD: Record<string, [string, number]> = {day: ['#000000', 0], evening: ['#7c2d12', 0.18], night: ['#0b1030', 0.38]};
const SHOTS_ABS: number[][] = [[1.3, 60, 880], [1.7, 0, 700], [1.6, -100, 760], [2.0, -170, 640], [1.4, 40, 820]];

/* ---------------- backgrounds ---------------- */
const Decor: React.FC<{ s: string; f: number }> = ({s, f}) => {
  const t = f / 30;
  if (s === 'kitchen') return (<g>
    <rect x={-420} y={150} width={340} height={440} fill="#bae6fd" stroke={INK} strokeWidth={10} />
    <polygon points="-420,150 -80,150 160,1000 -240,1000" fill="#fff" opacity={0.22 + 0.05 * Math.sin(t * 2)} />
    <line x1={-250} y1={150} x2={-250} y2={590} stroke={INK} strokeWidth={8} /><line x1={-420} y1={370} x2={-80} y2={370} stroke={INK} strokeWidth={8} />
    <circle cx={-170} cy={260} r={36} fill="#fde047" />
    <rect x={160} y={160} width={300} height={180} rx={10} fill="#e7d5b5" stroke={INK} strokeWidth={8} /><rect x={170} y={350} width={280} height={30} fill="#cdb48a" stroke={INK} strokeWidth={6} /></g>);
  if (s === 'office') return (<g>
    <rect x={-430} y={190} width={330} height={430} fill="#25346b" stroke={INK} strokeWidth={10} />
    {Array.from({length: 22}).map((_, i) => <circle key={i} cx={-430 + R(i) * 330} cy={190 + R(i + 40) * 230} r={1.5 + R(i + 9) * 2.5} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i))} />)}
    <circle cx={-190} cy={290} r={40} fill="#fde68a" /><City x0={-440} f={f} base={620} />
    <line x1={-265} y1={190} x2={-265} y2={620} stroke={INK} strokeWidth={8} /><line x1={-430} y1={400} x2={-100} y2={400} stroke={INK} strokeWidth={8} />
    <rect x={120} y={420} width={300} height={220} fill="#f8fafc" stroke={INK} strokeWidth={8} /><path d="M150,600 l60,-90 50,50 60,-110 70,150" fill="none" stroke="#ef4444" strokeWidth={10} /></g>);
  if (s === 'bathroom') return (<g>
    {Array.from({length: 10}).map((_, i) => <line key={i} x1={-1000 + i * 220} y1={-200} x2={-1000 + i * 220} y2={1000} stroke="#fff" opacity={0.12} strokeWidth={6} />)}
    <rect x={140} y={120} width={300} height={400} rx={14} fill="#dbeafe" stroke={INK} strokeWidth={10} /><polygon points="170,150 240,150 170,300" fill="#fff" opacity={0.6} />
    <g transform="translate(-300,846)"><path d="M70,-30 v-110 q0,-30 -40,-30 h-50" stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" /><Drop x={-20} y={-150 + ((f % 45) * 3.6)} s={0.5} o={f % 45 < 38 ? 1 : 0} /></g></g>);
  if (s === 'study') return (<g>
    <rect x={-460} y={120} width={300} height={420} fill="#f8fafc" stroke={INK} strokeWidth={10} /><polygon points="-460,120 -160,120 120,1000 -300,1000" fill="#fff" opacity={0.35} /><line x1={-310} y1={120} x2={-310} y2={540} stroke={INK} strokeWidth={8} />
    <rect x={200} y={150} width={280} height={560} fill="#94a3b8" stroke={INK} strokeWidth={9} />
    {[0, 1, 2, 3].map(r => <g key={r}><rect x={210} y={170 + r * 135} width={260} height={8} fill={INK} />{Array.from({length: 6}).map((_, i) => <rect key={i} x={216 + i * 42} y={80 + r * 135 + (i % 3) * 8} width={30} height={90 - (i % 3) * 8} fill={['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6'][(i + r) % 6]} stroke={INK} strokeWidth={4} />)}</g>)}</g>);
  if (s === 'bedroom') return (<g>
    <rect x={-300} y={-100} width={260} height={380} fill="#1e3a8a" stroke={INK} strokeWidth={10} />
    {Array.from({length: 14}).map((_, i) => <circle key={i} cx={-290 + R(i) * 240} cy={-90 + R(i + 20) * 360} r={3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}<circle cx={380} cy={300} r={40} fill="#fde047" />
    <rect x={-470} y={560} width={940} height={330} rx={30} fill="#7c2d12" stroke={INK} strokeWidth={9} /></g>);
  if (s === 'living') return (<g>
    <rect x={-470} y={620} width={940} height={260} rx={40} fill="#c9b79c" stroke={INK} strokeWidth={9} /><rect x={-520} y={740} width={100} height={170} rx={30} fill="#b8a283" stroke={INK} strokeWidth={9} /><rect x={420} y={740} width={100} height={170} rx={30} fill="#b8a283" stroke={INK} strokeWidth={9} />
    <g transform="translate(-600,0)"><rect x={-8} y={300} width={16} height={700} fill={INK} /><path d="M-90,300 l180,0 l-45,-120 h-90z" fill="#fde047" stroke={INK} strokeWidth={8} /><circle cx={0} cy={240} r={230} fill="#fff7c2" opacity={0.3} /></g>
    <rect x={160} y={150} width={280} height={340} fill="#fde9a8" stroke={INK} strokeWidth={9} /><polygon points="160,150 440,150 300,1000 -120,1000" fill="#fff" opacity={0.18} />
    <ellipse cx={0} cy={1090} rx={480} ry={60} fill="#d4a373" stroke={INK} strokeWidth={7} /></g>);
  if (s === 'outdoor') return (<g>
    {[[-300, 200], [-80, 330]].map(([x, y], i) => <g key={i} transform={`translate(${x + ((t * 20) % 80)},${y})`}><ellipse rx={90} ry={34} fill="#fff" /><ellipse cx={-50} cy={10} rx={60} ry={28} fill="#fff" /><ellipse cx={50} cy={10} rx={60} ry={28} fill="#fff" /></g>)}
    <path d="M-1000,860 q300,-200 700,-60 q400,140 1300,-80 v280 h-2000z" fill="#86efac" stroke={INK} strokeWidth={6} /><polygon points="-120,1000 120,1000 420,1920 -420,1920" fill="#d6b58a" opacity={0.9} /></g>);
  if (s === 'abstract') return (<g>{Array.from({length: 40}).map((_, i) => <circle key={i} cx={-900 + (i % 10) * 200} cy={-100 + Math.floor(i / 10) * 300} r={5} fill="#94a3b8" opacity={0.5} />)}</g>);
  if (s === 'dark') return (<g>{Array.from({length: 9}).map((_, i) => <circle key={i} cx={-800 + R(i + 5) * 1600 + Math.sin(t + i) * 30} cy={1100 - ((t * 50 + R(i + 15) * 1200) % 1300)} r={10 + R(i) * 20} fill="#fff" opacity={0.08} />)}</g>);
  if (s === 'street') return (<g>
    <circle cx={340} cy={470} r={120} fill="#fde047" opacity={0.9} />
    {Array.from({length: 9}).map((_, i) => { const h = 260 + R(i + 11) * 420, x = -1000 + i * 230; return <g key={i}><rect x={x} y={1000 - h - 120} width={210} height={h + 120} fill={['#475569', '#64748b', '#334155'][i % 3]} stroke={INK} strokeWidth={6} />{Array.from({length: Math.floor(h / 90)}).map((_, j) => <rect key={j} x={x + 30 + (j % 2) * 90} y={1000 - h - 90 + j * 90} width={50} height={50} fill="#fef3c7" opacity={0.75} />)}</g>; })}
    <rect x={-1000} y={1000} width={2000} height={80} fill="#94a3b8" stroke={INK} strokeWidth={6} /></g>);
  if (s === 'gym') return (<g>
    {[-380, 0, 380].map((x, i) => <rect key={i} x={x - 150} y={160} width={300} height={560} fill="#94a3b8" opacity={0.18} stroke="#fff" strokeWidth={6} />)}
    <g transform="translate(-380,1000)"><rect x={-130} y={-190} width={260} height={14} fill="#94a3b8" stroke={INK} strokeWidth={6} />{[-90, -30, 30, 90].map((x, i) => <g key={i}><rect x={x - 22} y={-250 + (i % 2) * 30} width={44} height={60} rx={8} fill={['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'][i]} stroke={INK} strokeWidth={6} /></g>)}</g></g>);
  return null;
};
const Background: React.FC<{ s: string; tod: string; f: number; layout: string }> = ({s, tod, f, layout}) => {
  const d = SETTINGS[s]; const [oc, oo] = TOD[tod] ?? TOD.day;
  return (<g>
    <defs><linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d.wall[0]} /><stop offset="1" stopColor={d.wall[1]} /></linearGradient>
      <radialGradient id="glow"><stop offset="0" stopColor="#fff7c2" stopOpacity="0.85" /><stop offset="1" stopColor="#fff7c2" stopOpacity="0" /></radialGradient></defs>
    <rect x={-1000} y={-300} width={2000} height={1310} fill="url(#gw)" />
    {s !== 'outdoor' && s !== 'abstract' && s !== 'street' && Array.from({length: 16}).map((_, i) => <line key={i} x1={-900 + i * 120} y1={-200} x2={-900 + i * 120} y2={1000} stroke="#fff" opacity={0.04} strokeWidth={30} />)}
    <Decor s={s} f={f} />
    <rect x={-1000} y={1000} width={2000} height={1000} fill={d.floor} />
    {s !== 'outdoor' && Array.from({length: 12}).map((_, i) => <line key={i} x1={-1000 + i * 170} y1={1000} x2={-1700 + i * 300} y2={1920} stroke="#000" opacity={0.08} strokeWidth={4} />)}
    <ellipse cx={0} cy={1008} rx={300} ry={26} fill="#000" opacity={0.22} />
    {oo > 0 && <rect x={-1000} y={-300} width={2000} height={2300} fill={oc} opacity={oo} />}
  </g>);
};

/* ---------------- props ---------------- */
const ICON_POS = (layout: string): [number, number] => layout === 'bed' ? [200, 360] : [210, 420];
const PropItem: React.FC<{ spec: string; f: number; layout: string; setting: string }> = ({spec, f, layout, setting}) => {
  const [name, arg] = spec.split(':'); const t = f / 30; const base = layout === 'sit' ? 846 : 1000; const n = arg !== undefined ? parseFloat(arg) : NaN;
  switch (name) {
    case 'icon': { const svg = ((props as any).icons || {})[arg]; if (!svg) return null; const k = interpolate(f, [0, 9], [0.55, 1], {extrapolateRight: 'clamp'}); const bob = Math.sin(t * 2.2) * 9; const [ix, iy] = ICON_POS(layout);
      return <g transform={`translate(${ix},${iy + bob}) scale(${k * 0.72})`}><circle r={215} fill="#ffffff" opacity={0.92} stroke={INK} strokeWidth={10} /><g transform="translate(-180,-180) scale(0.9)" dangerouslySetInnerHTML={{__html: svg}} /></g>; }
    case 'clock': return <Clock f={f} speed={arg === 'fast' ? 9 : 1.2} x={270} y={320} />;
    case 'battery': { const lv = isNaN(n) ? Math.max(0.06, 1 - f / 120) : n; return <g transform="translate(300,440)"><rect x={-120} y={-60} width={240} height={120} rx={18} fill="#fff" stroke={INK} strokeWidth={9} /><rect x={120} y={-24} width={22} height={48} fill={INK} /><rect x={-108} y={-48} width={Math.max(10, 216 * lv)} height={96} rx={10} fill={lv < 0.35 ? '#ef4444' : '#22c55e'} /></g>; }
    case 'calendar': return <g transform="translate(-300,330)"><rect x={-90} y={-100} width={180} height={200} rx={14} fill="#fff" stroke={INK} strokeWidth={9} /><rect x={-90} y={-100} width={180} height={52} rx={14} fill="#ef4444" stroke={INK} strokeWidth={9} /><text x={0} y={70} textAnchor="middle" fontSize={110} fontWeight={900} fontFamily="Arial Black, Arial" fill={INK}>{isNaN(n) ? '' : n}</text></g>;
    case 'cans': return <g>{Array.from({length: isNaN(n) ? 3 : n}).map((_, i) => <g key={i} transform={`translate(${(layout === 'sit' ? -250 : 200) + i * 46},${base})`}><rect x={-17} y={-80} width={34} height={80} rx={7} fill={['#22c55e', '#f59e0b', '#ef4444', '#38bdf8', '#a855f7'][i % 5]} stroke={INK} strokeWidth={6} /><rect x={-17} y={-60} width={34} height={14} fill="#fff" opacity={0.7} /></g>)}</g>;
    case 'glass': return <Glass x={layout === 'sit' ? -330 : 300} y={base} level={arg === 'empty' ? 0.05 : 0.85} />;
    case 'brain': return <Brain f={f} />;
    case 'heart': { const k = 1 + 0.14 * Math.max(0, Math.sin(t * 9)); return <g transform={`translate(280,420) scale(${k})`}><path d="M0,60 C-120,-30 -60,-110 0,-40 C60,-110 120,-30 0,60z" fill="#ef4444" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-150,110 h60 l20,-40 l30,80 l25,-60 h70" fill="none" stroke="#ef4444" strokeWidth={6} opacity={0.0} /></g>; }
    case 'thermometer': { const lv = isNaN(n) ? Math.min(1, 0.3 + f / 150) : n; return <g transform="translate(290,420)"><rect x={-18} y={-150} width={36} height={260} rx={18} fill="#fff" stroke={INK} strokeWidth={8} /><circle cx={0} cy={120} r={38} fill="#ef4444" stroke={INK} strokeWidth={8} /><rect x={-9} y={110 - 240 * lv} width={18} height={240 * lv} fill="#ef4444" /></g>; }
    case 'drops': return <g>{[0, 1, 2, 3].map(i => <Drop key={i} x={-440 + i * 90} y={300} s={0.9} o={0.35} c="#bfdbfe" />)}</g>;
    case 'dropdark': return <g><circle cx={-60} cy={300} r={58} fill="#fff" opacity={0.6} stroke="#ef4444" strokeWidth={7} /><Drop x={-60} y={300} s={1} c="#b45309" /></g>;
    case 'sun': return <g transform={`translate(330,230) rotate(${t * 14})`}><circle r={90} fill="#fde047" stroke={INK} strokeWidth={8} />{Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-115} x2={0} y2={-160} stroke="#f59e0b" strokeWidth={14} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}</g>;
    case 'warning': return <g transform={`translate(0,520) scale(${1 + 0.04 * Math.sin(t * 3)})`}><path d="M0,-260 L270,200 L-270,200z" fill="none" stroke="#fbbf24" strokeWidth={26} strokeLinejoin="round" opacity={0.3} /><rect x={-12} y={-100} width={24} height={150} rx={10} fill="#fbbf24" opacity={0.3} /><circle cx={0} cy={110} r={16} fill="#fbbf24" opacity={0.3} /></g>;
    case 'eyes': return <g>{Array.from({length: 8}).map((_, i) => <g key={i} transform={`translate(${-420 + R(i) * 840},${120 + R(i + 7) * 640 + Math.sin(t * 1.6 + i) * 24}) scale(${0.7 + R(i + 3) * 0.9})`} opacity={0.6}><ellipse rx={60} ry={34} fill="#fff" stroke={INK} strokeWidth={6} /><circle cx={Math.sin(t * 2 + i) * 18} r={17} fill={INK} /></g>)}{Array.from({length: 6}).map((_, i) => <text key={i} x={-480 + R(i + 30) * 900} y={80 + ((t * 80 + i * 190) % 900)} fontSize={96} fontWeight={900} fill="#fff" opacity={0.25} fontFamily="Arial">?</text>)}</g>;
    case 'zzz': return <g>{[0, 1, 2].map(i => <text key={i} x={(layout === 'bed' ? -120 : 90) + i * 44} y={(layout === 'bed' ? 650 : 560) - i * 50 - ((f * 1.2 + i * 14) % 40)} fontSize={60 + i * 18} fontWeight={900} fill="#fff" fontFamily="Arial" opacity={0.9 - i * 0.15}>z</text>)}</g>;
    case 'sweat': return <Drop x={90 + ((f * 2) % 40)} y={815 - 400 + (f * 4) % 90} s={0.7} o={1 - ((f * 4) % 90) / 90} />;
    case 'book': return <g transform={`translate(0,${base})`}><rect x={-150} y={-70} width={300} height={70} rx={6} fill="#3b82f6" stroke={INK} strokeWidth={8} /><circle cx={0} cy={-35} r={24} fill="#fff" /><path d="M-12,-35 l8,10 l16,-22" stroke="#16a34a" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
    case 'apple': return <g transform={`translate(${layout === 'sit' ? 330 : 280},${base})`}><circle cx={0} cy={-40} r={40} fill="#ef4444" stroke={INK} strokeWidth={7} /><path d="M0,-80 q10,-26 30,-30" stroke="#16a34a" strokeWidth={9} fill="none" strokeLinecap="round" /></g>;
    case 'phone': return <g transform={`translate(${layout === 'sit' ? 330 : 280},${base})`}><rect x={-34} y={-100} width={68} height={100} rx={10} fill="#1f2937" stroke={INK} strokeWidth={7} /><rect x={-26} y={-92} width={52} height={78} rx={5} fill="#38bdf8" /></g>;
    case 'dumbbell': return <g transform={`translate(260,${base})`}><rect x={-60} y={-28} width={120} height={14} fill="#94a3b8" stroke={INK} strokeWidth={5} /><rect x={-80} y={-50} width={28} height={58} rx={6} fill="#475569" stroke={INK} strokeWidth={6} /><rect x={52} y={-50} width={28} height={58} rx={6} fill="#475569" stroke={INK} strokeWidth={6} /></g>;
    case 'money': return <g transform={`translate(${layout === 'sit' ? 330 : 280},${base})`}>{[0, 1, 2, 3].map(i => <ellipse key={i} cx={0} cy={-14 - i * 20} rx={46} ry={14} fill="#fbbf24" stroke={INK} strokeWidth={6} />)}</g>;
    case 'beaker': { const lv = Math.max(0.1, isNaN(n) ? 0.9 - f / 160 : n); return <g transform="translate(250,520)"><rect x={-110} y={0} width={220} height={340} rx={16} fill="#fff" stroke={INK} strokeWidth={9} /><rect x={-100} y={330 - 320 * lv} width={200} height={320 * lv} rx={8} fill="#38bdf8" />{[0, 1, 2].map(i => { const p = ((t * 0.9 + i / 3) % 1); return <Drop key={i} x={150 + p * 150} y={200 + p * 150} s={0.5} o={1 - p} />; })}<path d="M120,150 l110,60 m-24,-4 l24,4 l-6,-22" stroke="#ef4444" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>; }
    default: return null;
  }
};

/* ---------------- poses ---------------- */
type Pose = { expr: Expr; aL: number[]; aR: number[]; tilt: number; dy: number; legAng: number; held?: string; heldRot?: number };
const lerp = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
const poseFor = (action: string, f: number): Pose => {
  const t = f / 30; const p: Pose = {expr: 'neutral', aL: [-6 + Math.sin(f / 2) * 2, 8], aR: [6 - Math.cos(f / 2.2) * 2, -8], tilt: 0, dy: 0, legAng: 0};
  const k40 = interpolate(f, [0, 40], [0, 1], {extrapolateRight: 'clamp'});
  switch (action) {
    case 'type': p.expr = f > 40 ? 'smile' : 'neutral'; break;
    case 'drink': p.aR = lerp([6, -6], [38, -125], k40); p.held = 'glass'; p.expr = f > 36 ? 'smile' : 'neutral'; p.heldRot = k40 > 0.9 ? -25 : 0; break;
    case 'setglass': p.aR = lerp([36, -112], [6, -6], interpolate(f, [0, 46], [0, 1], {extrapolateRight: 'clamp'})); p.held = 'glass'; break;
    case 'eat': p.aR = lerp([6, -6], [38, -125], k40); p.held = 'apple'; p.expr = f > 36 ? 'smile' : 'neutral'; break;
    case 'phone': p.aR = [38, -118]; p.held = 'phone'; p.expr = 'tired'; p.dy = Math.sin(t * 2) * 2; break;
    case 'jog': p.expr = 'tired'; p.legAng = Math.sin(f / 3) * 26; p.dy = -Math.abs(Math.sin(f / 3)) * 14; p.aL = [-30 + Math.sin(f / 3) * 40, 70]; p.aR = [30 - Math.sin(f / 3) * 40, -70]; break;
    case 'lift': p.aR = [40 + Math.sin(f / 6) * 30, -110 + Math.sin(f / 6) * 20]; p.held = 'dumbbell'; p.expr = 'tired'; p.dy = Math.sin(f / 6) * 3; break;
    case 'throat': p.expr = 'tired'; p.aR = [-95, 150]; p.tilt = 2; p.dy = Math.sin(t * 3) * 2; break;
    case 'think': p.aR = [-80, 155]; p.tilt = Math.sin(t * 1.5) * 3; break;
    case 'facepalm': p.expr = 'tired'; p.aR = [-130, 172]; p.tilt = 4; break;
    case 'dizzy': p.expr = 'dizzy'; p.tilt = Math.sin(t * 2.4) * 10; p.aL = [-30 - Math.sin(t * 3) * 14, 10]; p.aR = [30 + Math.sin(t * 3) * 14, -10]; break;
    case 'shock': p.expr = 'shock'; p.dy = Math.sin(f * 1.7) * 3; p.aL = [-128 - Math.sin(f) * 6, -20]; p.aR = [128 + Math.sin(f) * 6, 20]; break;
    case 'slump': p.expr = 'tired'; p.tilt = 14 + Math.sin(t) * 3; p.dy = 14; p.aL = [-4, 4]; p.aR = [4, -4]; break;
    case 'point': p.aR = [100, 45]; p.expr = f > 30 ? 'smile' : 'neutral'; break;
    case 'wave': p.aR = [140 + Math.sin(f / 3) * 20, 30]; p.expr = 'smile'; break;
    case 'shrug': p.aL = [-70, 50]; p.aR = [70, -50]; p.dy = -Math.abs(Math.sin(t * 2)) * 6; break;
    case 'sleep': p.expr = 'sleep'; break;
  }
  return p;
};

/* ---------------- scene ---------------- */
const SFX_BY: Record<string, [string, number, number][]> = {}; // filled below via function
const sfxFor = (sc: any, frames: number): [string, number, number][] => {
  const out: [string, number, number][] = [['whoosh', 0, 0.3]]; const a = sc.action, pr: string[] = (sc.props || []).map((p: string) => p.split(':')[0]);
  if (a === 'drink') { out.push(['pour', 34, 0.4], ['clink', 5, 0.3]); } if (a === 'setglass') out.push(['clink', 44, 0.5]);
  if (a === 'throat') out.push(['swallow', 30, 0.5]); if (a === 'jog') for (let i = 0; i < 10; i++) out.push(['step', i * 10, 0.22]);
  if (pr.includes('drops') || pr.includes('dropdark')) out.push(['drip', 10, 0.5], ['drip', 55, 0.5]);
  if (pr.includes('warning') || pr.includes('eyes') || a === 'dizzy') out.push(['hum', 0, 0.22]);
  if (a === 'shock') out.push(['thump', 0, 0.55]); if (pr.includes('book')) out.push(['page', 12, 0.4]);
  if (pr.includes('heart')) [0, 20, 40, 60, 80].forEach(k => out.push(['thump', k, 0.3]));
  if (a === 'sleep') out.push(['ding', 4, 0.3]); if (a === 'eat') out.push(['pop', 36, 0.4]);
  return out;
};

// Optional series overlay (all fields optional per scene): chapter "DAY 3", hud [["PHONE",0.6],["WATER",1]] (+hudFrom [..] to animate), label "~4 HOURS"
const barCol = (v: number) => v > 0.6 ? '#22c55e' : v > 0.3 ? '#f59e0b' : '#ef4444';
const HudOverlay: React.FC<{ s: any; f: number }> = ({s, f}) => {
  const k = interpolate(f, [0, 10], [0.6, 1], {extrapolateRight: 'clamp'});
  const op = interpolate(f, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const bars: any[] = s.hud || []; const from: number[] = s.hudFrom || [];
  const txt = (size: number, stroke: number): React.CSSProperties => ({fontFamily: 'Arial Black, Arial', fontWeight: 900, fontSize: size, color: '#fff', WebkitTextStroke: `${stroke}px ${INK}`, paintOrder: 'stroke fill'});
  return (<div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 1920}}>
    {(s.chapter || bars.length > 0) && <div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 460, background: 'linear-gradient(rgba(20,22,26,0.55), rgba(20,22,26,0))'}} />}
    {s.chapter && <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', letterSpacing: 4, opacity: op, ...txt(104, 10)}}>{s.chapter}</div>}
    {bars.length > 0 && <div style={{position: 'absolute', top: 290, left: 75, display: 'flex', gap: 30}}>
      {bars.map(([name, v]: [string, number], i: number) => {
        const cur = interpolate(f, [8, 38], [from[i] ?? v, v], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (<div key={i} style={{width: 290}}>
          <div style={{letterSpacing: 2, marginBottom: 4, ...txt(36, 7)}}>{name}</div>
          <div style={{height: 36, borderRadius: 18, background: 'rgba(20,22,26,0.7)', border: `6px solid ${INK}`, overflow: 'hidden'}}>
            <div style={{width: `${Math.max(0, Math.min(1, cur)) * 100}%`, height: '100%', background: barCol(cur)}} />
          </div></div>);
      })}</div>}
    {s.label && <div style={{position: 'absolute', top: 1085, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: op, transform: `scale(${k})`}}>
      <div style={{background: '#fff', border: `8px solid ${INK}`, borderRadius: 26, padding: '10px 34px', fontFamily: 'Arial Black, Arial', fontWeight: 900, fontSize: 66, color: '#dc2626'}}>{s.label}</div></div>}
  </div>);
};

const GenScene: React.FC<{ s: any; idx: number; total: number }> = ({s, idx, total}) => {
  const f = useCurrentFrame(); const setting: string = s.setting || 'office'; const d = SETTINGS[setting]; const layout = d.layout;
  const pose = poseFor(s.action || 'idle', f); if (s.expr) pose.expr = s.expr;
  const propList: string[] = s.props || [];
  if (s.video) {
    return (<AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile(s.video)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      {(s.chapter || s.hud || s.label) && <HudOverlay s={s} f={f} />}
      <div style={{position: 'absolute', top: 1220, left: 0, right: 0}}><Caption text={s.text} f={f} speech={s.frames - 10} /></div>
      <Audio src={staticFile(s.audio)} />
    </AbsoluteFill>);
  }
  const shots = layout === 'bed' ? SHOTS_BED : setting === 'abstract' ? SHOTS_ABS : SHOTS_ROOM;
  const SH = 48; const si = Math.floor(f / SH) + ((idx > 0 && idx < total - 1) ? idx % 2 : 0); const sp = (f % SH) / SH;
  const iconOn = propList.some(p => p.startsWith('icon:')); const focusNow = iconOn && s.focus === 'icon' && Math.floor(f / SH) % 2 === 0;
  const [z0, fx0, fy] = focusNow ? [2.6, ICON_POS(layout)[0], ICON_POS(layout)[1] + 100] : shots[si % shots.length]; const charX = d.charX ?? 0; const fx = focusNow ? fx0 : fx0 + (setting === 'abstract' ? 0 : charX * 0.6); const z = z0 * (1 + 0.06 * sp);
  const shake = (s.action === 'shock' ? Math.sin(f * 2.3) * 5 : s.action === 'dizzy' ? Math.sin(f / 6) * 6 : 0);
  const charY = layout === 'sit' ? 880 : 815;
  let heldEl: any = null;
  if (pose.held) {
    const h = hand(70, -240, pose.aR[0], pose.aR[1]); const hx = h[0] + charX, hy = charY + h[1];
    heldEl = pose.held === 'glass' ? <Glass x={hx} y={hy + 20} level={s.action === 'drink' ? 0.8 - 0.4 * Math.max(0, (f - 45) / 30) : 0.8} rot={pose.heldRot || 0} />
      : pose.held === 'apple' ? <g transform={`translate(${hx},${hy})`}><circle r={36} fill="#ef4444" stroke={INK} strokeWidth={7} /><path d="M0,-34 q8,-22 24,-26" stroke="#16a34a" strokeWidth={8} fill="none" strokeLinecap="round" /></g>
        : pose.held === 'phone' ? <g transform={`translate(${hx},${hy - 10}) rotate(-20)`}><rect x={-30} y={-56} width={60} height={90} rx={9} fill="#1f2937" stroke={INK} strokeWidth={7} /><rect x={-23} y={-48} width={46} height={72} rx={4} fill="#38bdf8" /></g>
          : <g transform={`translate(${hx},${hy})`}><rect x={-55} y={-12} width={110} height={12} fill="#94a3b8" stroke={INK} strokeWidth={5} /><rect x={-72} y={-34} width={26} height={56} rx={6} fill="#475569" stroke={INK} strokeWidth={6} /><rect x={46} y={-34} width={26} height={56} rx={6} fill="#475569" stroke={INK} strokeWidth={6} /></g>;
  }
  const sleepNow = layout === 'bed';
  return (<AbsoluteFill style={{background: d.wall[1]}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(${540 + shake},960) scale(${z}) translate(${-fx},${-fy})`}>
        <Background s={setting} tod={s.tod || 'day'} f={f} layout={layout} />
        {propList.filter(p => ['warning', 'eyes', 'sun', 'clock', 'battery', 'calendar', 'brain', 'heart', 'thermometer', 'drops', 'dropdark', 'beaker'].includes(p.split(':')[0])).map((p, i) => <PropItem key={i} spec={p} f={f} layout={layout} setting={setting} />)}
        {sleepNow ? <><Blanket /><g transform="translate(-210,1150)"><Head expr={pose.expr === 'neutral' ? 'sleep' : pose.expr} f={f} /></g><BlanketFront /></>
          : <g transform={`translate(${charX},${charY})`}><Alex expr={pose.expr} f={f} armL={pose.aL} armR={pose.aR} tilt={pose.tilt} dy={pose.dy} legs={layout !== 'sit'} legAng={pose.legAng} /></g>}
        {layout === 'sit' && d.counter && <Counter top={d.counter[0]} front={d.counter[1]} doors={setting === 'kitchen' || setting === 'bathroom'} />}
        {propList.filter(p => !['warning', 'eyes', 'sun', 'clock', 'battery', 'calendar', 'brain', 'heart', 'thermometer', 'drops', 'dropdark', 'beaker'].includes(p.split(':')[0])).map((p, i) => <PropItem key={'f' + i} spec={p} f={f} layout={layout} setting={setting} />)}
        {heldEl}
      </g>
      {s.action === 'shock' && Array.from({length: 6}).map((_, i) => <rect key={i} x={0} y={(f * 17 + i * 330) % 1920} width={1080} height={6} fill="#fff" opacity={0.1} />)}
    </svg>
    {(s.chapter || s.hud || s.label) && <HudOverlay s={s} f={f} />}
    <div style={{position: 'absolute', top: 1220, left: 0, right: 0}}><Caption text={s.text} f={f} speech={s.frames - 10} /></div>
    <Audio src={staticFile(s.audio)} />
    {sfxFor(s, s.frames).map(([n, at, v], i) => <Sequence key={i} from={at} durationInFrames={40}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
    {[1, 2, 3].map(k => <Sequence key={'p' + k} from={k * SH} durationInFrames={6}><Audio src={staticFile('sfx/pop.wav')} volume={0.2} /></Sequence>)}
  </AbsoluteFill>);
};

export const Gen: React.FC = () => {
  let start = 0; const sc = props.scenes as any[];
  return (<AbsoluteFill>
    <Audio src={staticFile('sfx/music.wav')} volume={0.1} />
    {sc.map((s, i) => { const from = start; start += s.frames; return <Sequence key={i} from={from} durationInFrames={s.frames}><GenScene s={s} idx={i} total={sc.length} /></Sequence>; })}
  </AbsoluteFill>);
};
