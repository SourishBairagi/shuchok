import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, type ComponentProps, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type TextProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Scene } from './art/Scene';
import { SCENES } from './art/scenes';
import { useApp } from './state';
import { T } from './strings';
import { C, FONT } from './theme';

export function Txt({ size = 18, weight = 'regular', color = C.ink, style, ...rest }:
  TextProps & { size?: number; weight?: keyof typeof FONT; color?: string }) {
  // Bengali vowel signs sit above and below the line, so it needs extra height.
  return <Text {...rest} style={[{ fontFamily: FONT[weight], fontSize: size, lineHeight: Math.round(size * 1.45), color }, style]} />;
}
export const Title = (p: ComponentProps<typeof Txt>) => <Txt size={28} weight="bold" accessibilityRole="header" {...p} />;

export function Icon({ name, size = 26, color = C.ink }: { name: string; size?: number; color?: string }) {
  return <MaterialCommunityIcons name={name as ComponentProps<typeof MaterialCommunityIcons>['name']} size={size} color={color} aria-hidden />;
}

/** Small phones get a shorter picture and a tighter layout. */
export const useShort = () => useWindowDimensions().height < 700;

/** Runs the next step shortly after a tap, so the choice is seen first. Ignores double taps. */
export function useAdvance() {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useFocusEffect(useCallback(() => () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []));
  return (go: () => void) => {
    if (timer.current) return;
    timer.current = setTimeout(go, 280);
  };
}

/** Page frame: picture on top, text below, optional main button always in reach. */
export function Screen({ scene, hero, heroColor, top, children, footer, back = true, sceneHeight }:
  { scene?: string; hero?: ReactNode; heroColor?: string; top?: ReactNode; children: ReactNode; footer?: ReactNode; back?: boolean; sceneHeight?: number }) {
  const inset = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useApp();
  const short = useShort();
  const height = (sceneHeight ?? (short ? 178 : 270)) + inset.top;
  return (
    <View style={s.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: footer ? 16 : inset.bottom + 24 }}>
        {scene ? <Scene name={scene} height={height} />
          : <View style={{ backgroundColor: heroColor, paddingTop: inset.top + 60, paddingBottom: 14 }}>{hero}</View>}
        <View style={[s.content, short && { paddingTop: 6 }]}>{children}</View>
      </ScrollView>
      <View style={[s.header, { top: inset.top + 6 }]} pointerEvents="box-none">
        {back && (
          <Pressable accessibilityRole="button" accessibilityLabel={t(T.back)} style={s.back}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
            <Icon name="arrow-left" />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>{top}</View>
      </View>
      {footer && <View style={[s.footer, { paddingBottom: inset.bottom + 16 }]}>{footer}</View>}
    </View>
  );
}
export const sceneColor = (name: string) => SCENES[name].bg;

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.button, pressed && { transform: [{ scale: 0.97 }] }]}>
      <Txt size={21} weight="bold">{label}</Txt>
    </Pressable>
  );
}

export function Choice({ label, lead, selected, onPress, style }:
  { label: string; lead?: (color: string) => ReactNode; selected: boolean; onPress: () => void; style?: object }) {
  const ink = selected ? C.white : C.ink;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} aria-pressed={selected} onPress={onPress}
      style={({ pressed }) => [s.choice, selected && { backgroundColor: C.ink }, style, pressed && { transform: [{ scale: 0.97 }] }]}>
      {lead?.(selected ? C.marigold : C.ink)}
      <Txt size={19} weight="semi" color={ink} style={{ flexShrink: 1 }}>{label}</Txt>
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.white, width: '100%', maxWidth: 520, alignSelf: 'center' },
  header: { position: 'absolute', left: 16, right: 16, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 14 },
  back: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 14 },
  footer: { paddingHorizontal: 24, paddingTop: 10 },
  button: { minHeight: 60, borderRadius: 30, backgroundColor: C.marigold, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  choice: { minHeight: 56, borderRadius: 18, backgroundColor: C.soft, paddingHorizontal: 18, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 14 },
});
