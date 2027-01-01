import { Animated, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Band } from '../model/score';
import { C } from '../theme';
import { Txt } from '../ui';
import { Bird } from './Bird';
import { useSpring } from './Scene';

const BANDS: Band[] = ['low', 'moderate', 'high'];
const COLOR: Record<Band, string> = { low: C.leaf, moderate: '#F0A81C', high: C.hibiscus };
const W = 312, H = 210, COL = W / 3, TOP = [150, 118, 86];

/** The result meter: the doel hops to one of three perches. No exact number is shown on purpose. */
export function Perches({ band, labels, summary }: { band: Band; labels: Record<Band, string>; summary: string }) {
  const v = useSpring(250);
  const i = BANDS.indexOf(band);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={summary} style={{ width: W, height: H, alignSelf: 'center' }}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
        {BANDS.map((b, k) => (
          <Path key={b} d={`M${k * COL + 52} ${TOP[k]}V176M${k * COL + 14} ${TOP[k]}H${k * COL + 90}`} stroke={k === i ? COLOR[b] : C.white}
            strokeWidth={13} strokeLinecap="round" fill="none" />
        ))}
      </Svg>
      {BANDS.map((b, k) => (
        <Txt key={b} size={17} weight={k === i ? 'bold' : 'regular'} style={{ position: 'absolute', top: 180, left: k * COL, width: COL, textAlign: 'center' }}>{labels[b]}</Txt>
      ))}
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, transform: [
        { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, i * COL] }) },
        { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [TOP[0] - 96, TOP[i] - 120, TOP[i] - 96] }) },
      ] }}>
        <Svg width={COL} height={96} viewBox="0 0 104 96"><Bird x={50} y={91} size={0.78} /></Svg>
      </Animated.View>
    </View>
  );
}
