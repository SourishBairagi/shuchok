import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C } from '../theme';

export type Eye = 'open' | 'up' | 'down' | 'sleepy' | 'wide' | 'cross';
export type BirdProps = {
  /** Where the feet touch the ground. */
  x: number; y: number; size?: number; flip?: boolean; tilt?: number; tail?: number;
  eye?: Eye; talking?: boolean; wingUp?: boolean; legs?: boolean; color?: string; opacity?: number;
};

const PUPIL: Record<Eye, [number, number]> = {
  open: [2, 0], up: [2, -3], down: [2, 3], sleepy: [2, 1.5], wide: [0, 0], cross: [2, 1],
};

/** The doel (magpie-robin): one drawing, posed through props. Faces right. */
export function Bird({ x, y, size = 1, flip, tilt = 0, tail = -18, eye = 'open', talking, wingUp, legs = true, color = C.ink, opacity = 1 }: BirdProps) {
  const [px, py] = PUPIL[eye];
  const wing = color === C.ink ? '#30405F' : '#5D6D8C';
  return (
    <G opacity={opacity} transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size}) rotate(${tilt}) translate(-60 -106)`}>
      <G transform={`rotate(${tail} 30 66)`}>
        <Rect x={22} y={4} width={15} height={66} rx={7.5} fill={color} />
        <Rect x={22} y={12} width={5} height={42} rx={2.5} fill={C.white} />
      </G>
      {legs && <Path d="M54 90V105M54 105h9M70 90V105M70 105h9" stroke="#D98200" strokeWidth={4} strokeLinecap="round" fill="none" />}
      <Path fill={color} d="M20 66C20 46 40 40 54 30C58 18 68 12 80 12C94 12 104 23 104 37C104 48 98 54 97 64C95 84 78 95 58 95C36 95 20 84 20 66Z" />
      <Path fill={C.white} d="M96 62C94 82 78 92 60 92C54 92 48 91 43 89C62 86 74 76 80 64C85 58 92 57 96 62Z" />
      <Path fill={wing} d={wingUp ? 'M68 60C60 78 24 74 -6 44C16 36 52 38 68 60Z' : 'M66 54C70 68 54 82 26 78C28 62 46 48 66 54Z'} />
      <Path stroke={C.white} strokeWidth={5} strokeLinecap="round" fill="none"
        d={wingUp ? 'M52 62C38 62 22 57 9 48' : 'M58 61C52 68 44 71 36 72'} />
      <Path d={talking ? 'M103 33L119 28L104 39ZM103 42L116 48L101 47Z' : 'M103 34L119 41L102 46Z'}
        fill={C.marigold} stroke={C.marigold} strokeWidth={3} strokeLinejoin="round" />
      <Circle cx={76} cy={46} r={4.5} fill={C.hibiscus} />
      <Circle cx={86} cy={33} r={eye === 'wide' ? 9 : 7.5} fill={C.white} />
      <Circle cx={86 + px} cy={33 + py} r={eye === 'wide' ? 3 : 4} fill={C.ink} />
      {eye === 'sleepy' && <Path d="M77 33A9 9 0 0 1 95 33Z" fill={color} />}
      {eye === 'cross' && <Path d="M75 22L97 31L97 20Z" fill={color} />}
    </G>
  );
}

export function Marigold({ x, y, r = 12, color = C.marigold }: { x: number; y: number; r?: number; color?: string }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <Ellipse key={a} cx={0} cy={-r * 0.62} rx={r * 0.42} ry={r * 0.5} fill={color} transform={`rotate(${a})`} />
      ))}
      <Circle r={r * 0.38} fill={C.hibiscus} />
    </G>
  );
}
