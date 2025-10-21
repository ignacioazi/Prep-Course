import { Link } from 'expo-router';
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';

export default function Home() {
  return (
    <View style={{ flex: 1, gap: 16, padding: 16, justifyContent: 'center' }}>
      <Text variant="headlineMedium">Paquetería Express</Text>
      <Link href="/shipments/create" asChild>
        <Button mode="contained">Crear envío</Button>
      </Link>
      <Link href="/shipments" asChild>
        <Button mode="outlined">Ver envíos</Button>
      </Link>
    </View>
  );
}
