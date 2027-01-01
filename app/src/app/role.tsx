import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useApp } from '../state';
import { ROLES, T } from '../strings';
import { Choice, Icon, Screen, Title, useAdvance } from '../ui';

export default function RoleScreen() {
  const router = useRouter();
  const advance = useAdvance();
  const { t, role, setRole } = useApp();
  return (
    <Screen scene="role">
      <Title style={{ marginBottom: 14 }}>{t(T.roleTitle)}</Title>
      <View style={{ gap: 10 }}>
        {ROLES.map((r) => (
          <Choice key={r.id} label={t(r.label)} lead={(color) => <Icon name={r.icon} color={color} />} selected={role === r.id}
            onPress={() => { setRole(r.id); advance(() => router.push('/age')); }} />
        ))}
      </View>
    </Screen>
  );
}
