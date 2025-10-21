import { Link, Stack } from 'expo-router';
import { Provider as PaperProvider, IconButton } from 'react-native-paper';
import { RoleProvider } from '@/src/state/RoleProvider';

export default function RootLayout() {
  return (
    <PaperProvider>
      <RoleProvider>
        <Stack>
          <Stack.Screen
            name="index"
            options={{
              title: 'Paquetería',
              headerRight: () => (
                <Link href="/role" asChild>
                  <IconButton icon="account" accessibilityLabel="Elegir rol" />
                </Link>
              ),
            }}
          />
          <Stack.Screen name="role" options={{ title: 'Tu perfil' }} />
          <Stack.Screen name="shipments/index" options={{ title: 'Envíos' }} />
          <Stack.Screen name="shipments/create" options={{ title: 'Crear envío' }} />
          <Stack.Screen name="shipments/[id]" options={{ title: 'Detalle envío' }} />
        </Stack>
      </RoleProvider>
    </PaperProvider>
  );
}
