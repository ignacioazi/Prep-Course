import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, Card, Divider, Text, TextInput } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { acceptBid, createBid, getShipment } from '@/src/api/shipments';
import type { Bid, Shipment } from '@/src/types';
import { useRole } from '@/src/state/RoleProvider';

export default function ShipmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { role, name } = useRole();

  const [bidPrice, setBidPrice] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOpen = shipment?.status === 'open';
  const isCarrier = role === 'carrier' && name.trim().length > 0;
  const isSender = role === 'sender' && name.trim().length > 0 && shipment?.senderName === name.trim();

  useEffect(() => {
    let canceled = false;
    setLoading(true);
    getShipment(id!).then((s) => {
      if (!canceled) {
        setShipment(s);
        setLoading(false);
      }
    });
    return () => {
      canceled = true;
    };
  }, [id]);

  if (loading || !shipment) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Card>
        <Card.Title title={`Envío #${shipment.id.slice(0, 6)}`} subtitle={shipment.status} />
        <Card.Content>
          <Text>De: {shipment.fromAddress}</Text>
          <Text>A: {shipment.toAddress}</Text>
          <Text>Descripción: {shipment.description}</Text>
          <Text>Peso: {shipment.weightKg} kg</Text>
          <Text>Oferta: ${shipment.priceOffer.toFixed(2)}</Text>
          <Text>Remitente: {shipment.senderName}</Text>
        </Card.Content>
      </Card>

      <Divider />

      <Text variant="titleMedium">Postulaciones</Text>
      {shipment.bids.length === 0 ? <Text>No hay postulaciones aún.</Text> : null}
      {shipment.bids.map((bid: Bid) => (
        <Card key={bid.id}>
          <Card.Title title={`${bid.carrierName} · $${bid.price.toFixed(2)}`} subtitle={bid.status} />
          <Card.Content>
            {bid.message ? <Text>{bid.message}</Text> : null}
            <Text>Enviado: {new Date(bid.createdAt).toLocaleString()}</Text>
          </Card.Content>
          {isSender && isOpen && bid.status === 'pending' ? (
            <Card.Actions>
              <Button
                mode="contained"
                onPress={async () => {
                  setSubmitting(true);
                  try {
                    const updated = await acceptBid(shipment.id, name.trim(), bid.id);
                    setShipment(updated);
                  } finally {
                    setSubmitting(false);
                  }
                }}
                loading={submitting}
              >
                Aceptar
              </Button>
            </Card.Actions>
          ) : null}
        </Card>
      ))}

      {isCarrier && isOpen ? (
        <View style={{ gap: 12 }}>
          <Divider />
          <Text variant="titleMedium">Postularse</Text>
          <TextInput label="Precio ($)" value={bidPrice} onChangeText={setBidPrice} keyboardType="numeric" />
          <TextInput label="Mensaje (opcional)" value={bidMessage} onChangeText={setBidMessage} multiline />
          <Button
            mode="contained"
            disabled={!Number(bidPrice) || submitting}
            loading={submitting}
            onPress={async () => {
              setSubmitting(true);
              try {
                const bid = await createBid(shipment.id, {
                  carrierName: name.trim(),
                  price: Number(bidPrice),
                  message: bidMessage.trim() || undefined,
                });
                setShipment({ ...shipment, bids: [...shipment.bids, bid] });
                setBidPrice('');
                setBidMessage('');
              } finally {
                setSubmitting(false);
              }
            }}
          >
            Enviar postulación
          </Button>
        </View>
      ) : null}
    </ScrollView>
  );
}
