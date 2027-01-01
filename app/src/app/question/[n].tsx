import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Bird } from '../../art/Bird';
import { QUESTIONS } from '../../questions';
import { useApp } from '../../state';
import { num, T } from '../../strings';
import { C } from '../../theme';
import { Button, Choice, Screen, Title, Txt, useAdvance, useShort } from '../../ui';

/** 0 to 3 filled seeds show "how often" without reading. All answers share one colour, so none looks right or wrong. */
const Seeds = ({ n, color }: { n: number; color: string }) => (
  <Svg width={44} height={14} viewBox="0 0 44 14" aria-hidden>
    {[0, 1, 2].map((i) => <Circle key={i} cx={7 + i * 15} cy={7} r={5} fill={i < n ? color : 'none'} stroke={color} strokeWidth={2} opacity={i < n ? 1 : 0.4} />)}
  </Svg>
);

function Progress({ n, total, label }: { n: number; total: number; label: string }) {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: total, now: n }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 }}>
      <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: C.white }}>
        <View style={{ height: 6, borderRadius: 3, width: `${(n / total) * 100}%`, backgroundColor: C.ink }} />
        <Svg width={30} height={28} viewBox="0 0 120 112" style={{ position: 'absolute', bottom: 5, left: `${(n / total) * 100}%`, marginLeft: -24 }}><Bird x={60} y={108} /></Svg>
      </View>
      <Txt size={16} weight="semi">{label}</Txt>
    </View>
  );
}

export default function QuestionScreen() {
  const router = useRouter();
  const advance = useAdvance();
  const short = useShort();
  const n = Number(useLocalSearchParams<{ n: string }>().n);
  const { t, lang, role, age, answers, answer } = useApp();
  const q = QUESTIONS[n - 1];
  if (!q || !role || age === null) return <Redirect href="/" />;

  const total = QUESTIONS.length;
  const last = n === total;
  const often = q.options.length === 4;
  const grid = short && often;
  return (
    <Screen scene={q.id} top={<Progress n={n} total={total} label={`${num(n, lang)} / ${num(total, lang)}`} />}
      footer={last && answers[q.id] !== undefined ? <Button label={t(T.seeResult)} onPress={() => router.push('/result')} /> : undefined}>
      <Title size={short ? 22 : 26}>{t(q.text)}</Title>
      <Txt size={16} color={C.muted} style={{ marginBottom: short ? 10 : 16 }}>{t(T.lastSixMonths)}</Txt>
      <View style={grid ? { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } : { gap: 9 }}>
        {q.options.map((o) => (
          <Choice key={o.value} label={t(o.label)} selected={answers[q.id] === o.value}
            lead={often && !grid ? (color) => <Seeds n={o.value} color={color} /> : undefined}
            style={grid ? { flexGrow: 1, flexBasis: '45%', justifyContent: 'center', paddingHorizontal: 8 } : undefined}
            onPress={() => {
              answer(q.id, o.value);
              if (!last) advance(() => router.push(`/question/${n + 1}`));
            }} />
        ))}
      </View>
    </Screen>
  );
}
