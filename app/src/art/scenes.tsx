import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C } from '../theme';
import { Bird, Marigold } from './Bird';

// Every scene is drawn on a 360 x 220 stage. The ground is at y = 190.
const line = { stroke: C.ink, strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
const FRIEND = '#8493AE';

const Book = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <G transform={`translate(${x} ${y}) scale(${s})`}>
    <Path fill={C.hibiscus} d="M-46 0V-30H46V0Z" />
    <Path fill={C.white} d="M0 -4C-12 -12 -28 -12 -41 -7V-39C-28 -44 -12 -44 0 -36C12 -44 28 -44 41 -39V-7C28 -12 12 -12 0 -4Z" />
    <Path d="M0 -35V-6M-32 -31C-24 -33 -16 -32 -10 -29M-32 -21C-24 -23 -16 -22 -10 -19M10 -29C16 -32 24 -33 32 -31M10 -19C16 -22 24 -23 32 -21" {...line} strokeWidth={2.5} opacity={0.35} />
  </G>
);
const Cloud = ({ x, y, s = 1, fill = C.white }: { x: number; y: number; s?: number; fill?: string }) => (
  <Path fill={fill} transform={`translate(${x} ${y}) scale(${s})`} d="M-34 14C-46 14 -46 -4 -32 -4C-30 -20 -8 -24 0 -12C10 -20 28 -14 26 -2C42 -4 42 14 30 14Z" />
);
const Kite = ({ x, y }: { x: number; y: number }) => (
  <G transform={`translate(${x} ${y}) rotate(18)`}>
    <Path fill={C.hibiscus} d="M0 -26L20 0L0 28L-20 0Z" /><Path fill={C.marigold} d="M0 -26L20 0H-20Z" />
    <Path d="M0 28C8 38 -8 46 2 58" {...line} strokeWidth={3} />
  </G>
);

export const SCENES: Record<string, { bg: string; art: ReactNode }> = {
  welcome: { bg: C.sky, art: <>
    <Cloud x={62} y={52} /><Cloud x={312} y={84} s={0.7} />
    <Path d="M-10 196C90 176 230 204 370 178" {...line} stroke="#8A5A34" strokeWidth={12} />
    <Path fill={C.leaf} d="M262 190C262 168 284 160 300 164C300 182 284 194 262 190ZM84 186C84 206 66 214 50 210C50 194 64 184 84 186Z" />
    <Marigold x={308} y={186} r={20} /><Marigold x={42} y={184} r={15} />
    <Bird x={176} y={187} size={1.45} />
  </> },
  consent: { bg: C.mint, art: <>
    <Rect x={214} y={78} width={66} height={112} rx={12} fill={C.ink} /><Rect x={221} y={88} width={52} height={90} rx={5} fill={C.white} />
    <Path fill={C.leaf} d="M247 104L266 111V127C266 142 257 151 247 156C237 151 228 142 228 127V111Z" />
    <Path d="M238 130L245 137L257 122" {...line} stroke={C.white} strokeWidth={5} />
    <Bird x={138} y={190} size={1.15} />
  </> },
  role: { bg: C.butter, art: <>
    <Bird x={126} y={190} size={1.3} eye="down" /><Bird x={254} y={190} size={0.68} flip eye="up" talking />
    <Path fill={C.hibiscus} d="M236 72C228 60 214 68 220 80C224 88 232 92 236 96C240 92 248 88 252 80C258 68 244 60 236 72Z" />
  </> },
  age: { bg: C.blush, art: <>
    <Ellipse cx={62} cy={172} rx={15} ry={19} fill={C.white} /><Circle cx={57} cy={166} r={2.5} fill={C.muted} /><Circle cx={67} cy={176} r={2.5} fill={C.muted} />
    <Bird x={128} y={190} size={0.5} /><Bird x={198} y={190} size={0.76} /><Bird x={286} y={190} size={1.08} />
  </> },

  focus: { bg: C.mint, art: <>
    <Rect x={52} y={58} width={134} height={92} rx={8} fill="#B9793F" /><Rect x={60} y={66} width={118} height={76} rx={3} fill="#256B50" />
    <Path d="M78 150L66 190M160 150L172 190" {...line} stroke="#B9793F" strokeWidth={7} />
    <Path d="M80 86H124M80 102H112M80 118H130" {...line} stroke={C.white} strokeWidth={4} /><Circle cx={152} cy={100} r={13} {...line} stroke={C.marigold} />
    <Bird x={262} y={190} size={1.05} eye="sleepy" />
    <Circle cx={318} cy={96} r={5} fill={C.white} /><Circle cx={330} cy={78} r={8} fill={C.white} /><Cloud x={320} y={50} s={0.62} />
  </> },
  diverted: { bg: C.sky, art: <>
    <Book x={92} y={190} s={1.1} /><Bird x={196} y={190} size={1.1} eye="up" tilt={-6} />
    <Path d="M268 134C280 122 270 106 284 98C292 92 300 98 298 88" {...line} strokeWidth={3} strokeDasharray="1 9" />
    <G transform="translate(304 66) rotate(14)">
      <Path fill={C.hibiscus} d="M-2 0C-10 -24 -34 -22 -28 -4C-26 4 -12 4 -2 0ZM2 0C10 -24 34 -22 28 -4C26 4 12 4 2 0Z" />
      <Path fill={C.marigold} d="M-2 2C-22 4 -24 20 -12 20C-6 20 -3 10 -2 2ZM2 2C22 4 24 20 12 20C6 20 3 10 2 2Z" /><Path d="M0 -8V14" {...line} />
    </G>
  </> },
  tasks_forgotten: { bg: C.butter, art: <>
    <G transform="rotate(-4 110 120)"><Rect x={58} y={56} width={104} height={130} rx={8} fill={C.white} />
      {[82, 108].map((y) => <Path key={y} d={`M72 ${y}L78 ${y + 6}L88 ${y - 6}`} {...line} stroke={C.leaf} strokeWidth={5} />)}
      <Path d="M100 82H146M100 108H128" {...line} strokeWidth={4} />
      {[128, 154].map((y) => <Rect key={y} x={72} y={y} width={15} height={15} rx={4} {...line} strokeWidth={3} opacity={0.3} />)}
    </G>
    <G transform="translate(194 184) rotate(8)"><Rect x={-24} y={-5} width={42} height={10} fill={C.hibiscus} /><Path fill={C.white} d="M18 -5L31 0L18 5Z" /><Path fill={C.ink} d="M26 -2L31 0L26 2Z" /></G>
    <Bird x={284} y={186} size={1.05} tilt={-8} eye="up" />
    <Path d="M212 150H196M208 132H186" {...line} strokeWidth={3.5} opacity={0.5} />
  </> },
  details: { bg: C.blush, art: <>
    {[[62, 174], [108, 180], [246, 180], [294, 174], [330, 182]].map(([x, y]) => <Marigold key={x} x={x} y={y} r={13} />)}
    <Bird x={118} y={186} size={1.05} eye="down" tilt={6} />
    <Path d="M232 146L262 184" {...line} strokeWidth={11} stroke="#B9793F" /><Circle cx={212} cy={118} r={37} fill={C.white} stroke={C.ink} strokeWidth={8} />
    <Marigold x={212} y={119} r={27} color="#F0A9C8" />
  </> },
  sit_still: { bg: C.sky, art: <>
    <Path d="M140 190L148 142M220 190L212 142" {...line} stroke="#B9793F" strokeWidth={9} /><Rect x={126} y={132} width={108} height={14} rx={7} fill={C.hibiscus} />
    <Bird x={182} y={122} size={0.95} wingUp eye="wide" tilt={-6} />
    <Path d="M108 112C100 98 100 82 108 70M258 112C266 98 266 82 258 70M92 104C86 94 86 84 90 76M274 104C280 94 280 84 276 76" {...line} opacity={0.55} />
  </> },
  wait_turn: { bg: C.mint, art: <>
    <Bird x={52} y={188} size={0.86} tilt={8} eye="up" talking /><Bird x={152} y={190} size={0.66} color={FRIEND} /><Bird x={234} y={190} size={0.66} color={FRIEND} />
    <Path fill="#B9793F" d="M282 152H346L338 190H290Z" /><Path d="M286 164H342M288 177H340" {...line} stroke="#8A5A34" strokeWidth={3} />
    <Circle cx={298} cy={146} r={11} fill={C.marigold} /><Circle cx={318} cy={142} r={12} fill="#F59A2E" /><Circle cx={334} cy={148} r={9} fill={C.marigold} />
  </> },
  impulsive: { bg: C.butter, art: <>
    <Ellipse cx={196} cy={188} rx={88} ry={11} fill="#7DBFE3" /><Ellipse cx={196} cy={186} rx={52} ry={5} fill={C.sky} />
    <Path fill="#7DBFE3" d="M120 176C112 160 102 158 96 144C112 148 126 158 132 174ZM272 176C280 160 290 158 296 144C280 148 266 158 260 174Z" />
    <Circle cx={108} cy={122} r={5} fill="#7DBFE3" /><Circle cx={286} cy={120} r={5} fill="#7DBFE3" /><Circle cx={300} cy={134} r={3.5} fill="#7DBFE3" />
    <Bird x={194} y={168} size={1.05} wingUp eye="wide" talking tilt={4} />
  </> },
  irritation: { bg: C.blush, art: <>
    <Bird x={176} y={190} size={1.2} eye="cross" tail={-34} />
    <Path d="M250 62C236 44 268 34 274 54C280 76 240 80 244 56C248 32 292 38 288 64C284 84 256 82 262 66" {...line} strokeWidth={4.5} />
    <Path d="M92 92L78 84M88 112H72M94 72L84 60" {...line} stroke={C.hibiscus} strokeWidth={5} />
  </> },
  fidgeting: { bg: C.sky, art: <>
    <Bird x={176} y={190} size={1.12} tilt={-15} opacity={0.16} tail={-36} /><Bird x={184} y={190} size={1.12} tilt={14} opacity={0.16} tail={4} />
    <Bird x={180} y={190} size={1.12} eye="wide" />
    <Path d="M78 150C86 142 78 134 86 126C94 118 86 110 94 102M282 150C274 142 282 134 274 126C266 118 274 110 266 102" {...line} stroke={C.hibiscus} strokeWidth={4.5} />
  </> },
  social_difficulty: { bg: C.mint, art: <>
    <Bird x={52} y={190} size={0.72} color={FRIEND} talking /><Bird x={158} y={190} size={0.72} flip color={FRIEND} />
    <Path fill={C.white} d="M84 62H126C134 62 134 90 126 90H108L100 100V90H84C76 90 76 62 84 62Z" /><Circle cx={94} cy={76} r={3} fill={C.ink} /><Circle cx={105} cy={76} r={3} fill={C.ink} /><Circle cx={116} cy={76} r={3} fill={C.ink} />
    <Bird x={296} y={190} size={0.88} eye="down" tail={14} />
  </> },
  self_control: { bg: C.butter, art: <>
    <G transform="translate(222 166) rotate(80)"><Rect x={-23} y={-36} width={46} height={60} rx={10} fill={C.white} opacity={0.85} /><Rect x={-20} y={-6} width={40} height={27} rx={7} fill={C.hibiscus} opacity={0.75} /><Rect x={-19} y={-44} width={38} height={10} rx={3} fill="#7DBFE3" /></G>
    {[[272, 182, C.hibiscus], [292, 184, C.marigold], [310, 178, C.leaf], [330, 185, C.hibiscus], [286, 166, C.leaf]].map(([x, y, c]) => <Circle key={`${x}`} cx={x as number} cy={y as number} r={7} fill={c as string} />)}
    <Bird x={120} y={190} size={1.1} eye="wide" wingUp talking />
  </> },
  aggression: { bg: C.blush, art: <>
    <Cloud x={184} y={42} s={1.35} fill={C.ink} /><Path fill={C.marigold} d="M236 62L218 90H232L222 116L252 82H237L248 62Z" />
    <Bird x={160} y={190} size={1.12} eye="cross" talking wingUp tail={-32} />
    <Path d="M250 132L268 126M252 148H272M250 164L268 170" {...line} stroke={C.hibiscus} strokeWidth={5} />
  </> },
  study_focus: { bg: C.sky, art: <>
    <Rect x={86} y={172} width={128} height={18} rx={4} fill={C.hibiscus} /><Rect x={98} y={155} width={108} height={17} rx={4} fill={C.leaf} /><Rect x={90} y={138} width={116} height={17} rx={4} fill={C.marigold} />
    <Path d="M102 172V190M114 155V172M106 138V155" {...line} stroke={C.white} strokeWidth={4} />
    <Bird x={146} y={138} size={0.92} eye="up" />
    <Circle cx={222} cy={76} r={4} fill={C.white} /><Circle cx={236} cy={68} r={6.5} fill={C.white} /><Ellipse cx={296} cy={76} rx={48} ry={52} fill={C.white} /><Kite x={296} y={62} />
  </> },
};
