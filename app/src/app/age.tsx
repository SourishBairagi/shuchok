import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useApp } from '../state';
import { num, T } from '../strings';
import { C } from '../theme';
import { Choice, Screen, Title, Txt, useAdvance } from '../ui';

const AGES = Array.from({ length: 14 }, (_, i) => i + 4); // 4-17, as in the thesis

export default function Age() {
  const router = useRouter();
  const advance = useAdvance();
  const { t, lang, age, setAge } = useApp();
  return (
    <Screen scene="age">
      <Title>{t(T.ageTitle)}</Title>
      <Txt size={16} color={C.muted} style={{ marginBottom: 14 }}>{t(T.ageNote)}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {AGES.map((a) => (
          <Choice key={a} label={num(a, lang)} selected={age === a} onPress={() => { setAge(a); advance(() => router.push('/question/1')); }}
            style={{ flexBasis: '17%', flexGrow: 1, paddingHorizontal: 0, justifyContent: 'center' }} />
        ))}
        <View style={{ flexBasis: '17%', flexGrow: 1 }} />
      </View>
    </Screen>
  );
}
