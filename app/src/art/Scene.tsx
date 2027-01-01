import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C } from '../theme';
import { SCENES } from './scenes';

/** Springs from 0 to 1 once; jumps straight to 1 when the phone asks for less motion. */
export function useSpring(delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((reduce) => {
      if (!live) return;
      if (reduce) v.setValue(1);
      else Animated.spring(v, { toValue: 1, delay, friction: 5, tension: 70, useNativeDriver: Platform.OS !== 'web' }).start();
    });
    return () => { live = false; v.stopAnimation(); };
  }, [v, delay]);
  return v;
}

/** Decorative picture with a white hill as its floor. The text always carries the meaning. */
export function Scene({ name, height }: { name: string; height: number }) {
  const v = useSpring();
  const { bg, art } = SCENES[name];
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ height, backgroundColor: bg, overflow: 'hidden' }}>
      <Svg width="100%" height={40} viewBox="0 0 360 40" preserveAspectRatio="none" style={{ position: 'absolute', bottom: -1 }}>
        <Path d="M0 26C90 0 270 0 360 26V40H0Z" fill={C.white} />
      </Svg>
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: Math.min(height, 230), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) }] }}>
        <Svg width="100%" height="100%" viewBox="0 0 360 220" preserveAspectRatio="xMidYMax meet">{art}</Svg>
      </Animated.View>
    </View>
  );
}
