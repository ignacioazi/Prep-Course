import { useEffect, useState, useCallback } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { Link } from 'expo-router';
import { listShipments } from '@/src/api/shipments';
import type { Shipment } from '@/src/types';
import { useRole } from '@/src/state/RoleProvider';

export default function ShipmentsScreen() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const { role } = useRole();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listShipments();
      setShipments(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={shipments}
        keyExtractor={(it) => it.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <Card>
            <Card.Title title={`#${item.id.slice(0, 6)} · ${item.status}`} subtitle={`${item.fromAddress} → ${item.toAddress}`} />
            <Card.Content>
              <Text>{item.description}</Text>
              <Text>Oferta: ${item.priceOffer.toFixed(2)}</Text>
              <Text>Peso: {item.weightKg} kg</Text>
              <Text>Postulaciones: {item.bids.length}</Text>
            </Card.Content>
            <Card.Actions>
              <Link href={`/shipments/${item.id}`} asChild>
                <Button>Ver detalle</Button>
              </Link>
            </Card.Actions>
          </Card>
        )}
        ListEmptyComponent={!loading ? (
          <View style={{ padding: 24 }}>
            <Text>No hay envíos aún.</Text>
          </View>
        ) : null}
      />

      {role === 'sender' ? (
        <View style={{ position: 'absolute', right: 16, bottom: 16 }}>
          <Link href="/shipments/create" asChild>
            <Button mode="contained">Crear envío</Button>
          </Link>
        </View>
      ) : null}
    </View>
  );
}
