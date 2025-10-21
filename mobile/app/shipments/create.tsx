import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { createShipment } from '@/src/api/shipments';
import { useRole } from '@/src/state/RoleProvider';

export default function CreateShipmentScreen() {
  const router = useRouter();
  const { role, name } = useRole();

  const [fromAddress, setFromAddress] = useState('');
  const [toAddress, setToAddress] = useState('');
  const [description, setDescription] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [priceOffer, setPriceOffer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isSender = role === 'sender' && name.trim().length > 0;

  const canSubmit =
    isSender &&
    fromAddress.trim() &&
    toAddress.trim() &&
    description.trim() &&
    Number(weightKg) > 0 &&
    Number(priceOffer) >= 0;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      {!isSender ? (
        <View style={{ padding: 12, backgroundColor: '#fee2e2', borderRadius: 8 }}>
          <Text>Primero configura tu perfil como "vendedor" en la pantalla de perfil.</Text>
        </View>
      ) : null}

      <TextInput label="Desde (dirección)" value={fromAddress} onChangeText={setFromAddress} />
      <TextInput label="Hasta (dirección)" value={toAddress} onChangeText={setToAddress} />
      <TextInput label="Descripción" value={description} onChangeText={setDescription} multiline />
      <TextInput label="Peso (kg)" value={weightKg} onChangeText={setWeightKg} keyboardType="numeric" />
      <TextInput label="Oferta ($)" value={priceOffer} onChangeText={setPriceOffer} keyboardType="numeric" />
      <HelperText type="info">El transportista puede ofertar distinto a tu oferta.</HelperText>

      <Button
        mode="contained"
        loading={submitting}
        disabled={!canSubmit || submitting}
        onPress={async () => {
          try {
            setSubmitting(true);
            const shipment = await createShipment({
              fromAddress: fromAddress.trim(),
              toAddress: toAddress.trim(),
              description: description.trim(),
              weightKg: Number(weightKg),
              priceOffer: Number(priceOffer),
              senderName: name.trim(),
            });
            router.replace(`/shipments/${shipment.id}`);
          } finally {
            setSubmitting(false);
          }
        }}
      >
        Publicar envío
      </Button>
    </ScrollView>
  );
}
