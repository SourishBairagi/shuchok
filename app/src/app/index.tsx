import { useRouter } from 'expo-router';
import { Pressable, useWindowDimensions, View } from 'react-native';
import type { Lang } from '../questions';
import { useApp } from '../state';
import { T } from '../strings';
import { C } from '../theme';
import { Button, Screen, Txt } from '../ui';

const LANGS: [Lang, string][] = [['bn', 'বাংলা'], ['en', 'English']];

export default function Welcome() {
  const router = useRouter();
  const { t, lang, setLang, reset } = useApp();
  const { height } = useWindowDimensions();
  return (
    <Screen back={false} scene="welcome" sceneHeight={Math.min(430, height * 0.48)}
      top={
        <View style={{ flexDirection: 'row', alignSelf: 'flex-end', backgroundColor: C.white, borderRadius: 24, padding: 4 }}>
          {LANGS.map(([id, name]) => (
            <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: lang === id }} aria-pressed={lang === id} onPress={() => setLang(id)}
              hitSlop={6} style={{ minHeight: 40, paddingHorizontal: 16, borderRadius: 20, justifyContent: 'center', backgroundColor: lang === id ? C.ink : C.white }}>
              <Txt size={16} weight="semi" color={lang === id ? C.white : C.ink}>{name}</Txt>
            </Pressable>
          ))}
        </View>
      }
      footer={<Button label={t(T.start)} onPress={() => { reset(); router.push('/consent'); }} />}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Txt size={64} weight="bold" accessibilityRole="header" style={{ lineHeight: 84 }}>সূচক</Txt>
        <Txt size={18} style={{ textAlign: 'center' }}>{t(T.tagline)}</Txt>
        <Txt size={15} color={C.muted} style={{ textAlign: 'center', marginTop: 10 }}>{t(T.prototype)}</Txt>
      </View>
    </Screen>
  );
}
