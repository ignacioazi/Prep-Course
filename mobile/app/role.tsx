import { useState } from 'react';
import { View } from 'react-native';
import { Button, RadioButton, Text, TextInput } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useRole } from '@/src/state/RoleProvider';
import type { UserRole } from '@/src/types';

export default function RoleScreen() {
  const router = useRouter();
  const { setRoleAndName } = useRole();
  const [role, setRole] = useState<UserRole>('sender');
  const [name, setName] = useState('');

  const canContinue = name.trim().length >= 2;

  return (
    <View style={{ flex: 1, padding: 16, gap: 16 }}>
      <Text variant="titleLarge">¿Cómo vas a usar la app?</Text>

      <RadioButton.Group onValueChange={(v) => setRole(v as UserRole)} value={role}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <RadioButton value="sender" />
          <Text>Quiero enviar paquetería (vendedor)</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <RadioButton value="carrier" />
          <Text>Voy a viajar o soy fletero (transportista)</Text>
        </View>
      </RadioButton.Group>

      <TextInput label="Tu nombre" value={name} onChangeText={setName} autoCapitalize="words" />

      <Button
        mode="contained"
        disabled={!canContinue}
        onPress={() => {
          setRoleAndName(role, name.trim());
          router.replace('/shipments');
        }}
      >
        Continuar
      </Button>
    </View>
  );
}
