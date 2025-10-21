import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView } from 'react-native';
import { api } from '../api/client';

export default function CreateShipmentScreen() {
  const [title, setTitle] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    try {
      setLoading(true);
      await api.post('/shipments', { title, origin, destination, recipientName, recipientPhone });
      Alert.alert('Listo', 'Envío creado');
      setTitle(''); setOrigin(''); setDestination(''); setRecipientName(''); setRecipientPhone('');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.error || 'No se pudo crear');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Crear envío</Text>
      <TextInput style={styles.input} placeholder="Título" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Origen" value={origin} onChangeText={setOrigin} />
      <TextInput style={styles.input} placeholder="Destino" value={destination} onChangeText={setDestination} />
      <TextInput style={styles.input} placeholder="Recibe (nombre)" value={recipientName} onChangeText={setRecipientName} />
      <TextInput style={styles.input} placeholder="Teléfono receptor" value={recipientPhone} onChangeText={setRecipientPhone} />
      <Button title={loading ? 'Creando...' : 'Crear'} onPress={onSubmit} disabled={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
});
