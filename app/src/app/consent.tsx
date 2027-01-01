import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useApp } from '../state';
import { CONSENT, T } from '../strings';
import { Button, Icon, Screen, Title, Txt } from '../ui';

export default function Consent() {
  const router = useRouter();
  const { t } = useApp();
  return (
    <Screen scene="consent" footer={<Button label={t(T.consentAgree)} onPress={() => router.push('/role')} />}>
      <Title style={{ marginBottom: 10 }}>{t(T.consentTitle)}</Title>
      <View style={{ gap: 14 }}>
        {CONSENT.map((c) => (
          <View key={c.icon} style={{ flexDirection: 'row', gap: 14 }}>
            <Icon name={c.icon} />
            <Txt style={{ flex: 1 }}>{t(c.text)}</Txt>
          </View>
        ))}
      </View>
    </Screen>
  );
}
