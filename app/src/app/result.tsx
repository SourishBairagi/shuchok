import { Redirect, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Perches } from '../art/Perches';
import modelJson from '../model/model.json';
import { band, score, type Model } from '../model/score';
import { useApp } from '../state';
import { BAND_SHORT, RESULTS, T, TEACHER_STEP } from '../strings';
import { C } from '../theme';
import { Button, Screen, Title, Txt } from '../ui';

const model: Model = modelJson;
const HERO = { low: C.mint, moderate: C.butter, high: C.blush };

export default function Result() {
  const router = useRouter();
  const { t, lang, role, answers } = useApp();
  if (model.features.some((f) => answers[f] === undefined)) return <Redirect href="/" />;

  const level = band(model, score(model, model.features.map((f) => answers[f])));
  const r = RESULTS[level];
  const steps = role === 'teacher' ? [TEACHER_STEP, ...r.steps] : r.steps;
  return (
    <Screen heroColor={HERO[level]}
      hero={<Perches band={level} summary={t(r.title)} labels={{ low: t(BAND_SHORT.low), moderate: t(BAND_SHORT.moderate), high: t(BAND_SHORT.high) }} />}
      footer={<Button label={t(T.restart)} onPress={() => router.dismissTo('/')} />}>
      <Title size={32}>{t(r.title)}</Title>
      <Txt size={19}>{t(r.body)}</Txt>
      <View style={{ borderLeftWidth: 5, borderColor: C.marigold, paddingLeft: 14, marginVertical: 20 }}>
        <Txt weight="bold">{t(T.notDiagnosisTitle)}</Txt>
        <Txt size={16}>{t(T.notDiagnosis)}</Txt>
      </View>
      <Title size={22}>{t(T.nextSteps)}</Title>
      {steps.map((step) => (
        <View key={step.en} style={{ backgroundColor: C.soft, borderRadius: 18, paddingHorizontal: 18, paddingVertical: 12, marginTop: 10 }}>
          <Txt>{t(step)}</Txt>
        </View>
      ))}
    </Screen>
  );
}
