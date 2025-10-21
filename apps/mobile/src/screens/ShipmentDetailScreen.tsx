import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, TextInput, Button, Alert } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { api } from '../api/client';
import { useAuth } from '../utils/hooks';
import io, { Socket } from 'socket.io-client';
import { API_BASE_URL } from '../api/client';

interface Offer { id: string; price: number; message?: string; status: 'pending'|'accepted'|'rejected'|'withdrawn'; carrierId: string; }
interface LocationPoint { lat: number; lng: number; at: string }
interface Shipment {
  id: string;
  title: string;
  origin: string;
  destination: string;
  status: 'open'|'assigned'|'in_transit'|'delivered'|'cancelled';
  assignedCarrierId?: string;
  acceptedOfferId?: string;
  lastLocation?: LocationPoint;
  offers?: Offer[];
}

interface ChatMessage { id: string; senderUserId: string; text: string; createdAt: string }

type ParamList = { ShipmentDetail: { id: string } };

export default function ShipmentDetailScreen() {
  const route = useRoute<RouteProp<ParamList, 'ShipmentDetail'>>();
  const id = route.params?.id;
  const { user, token } = useAuth();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatText, setChatText] = useState('');
  const socketRef = useRef<Socket | null>(null);

  const canOffer = useMemo(() => user?.role === 'carrier' && shipment?.status === 'open', [user, shipment]);
  const canAcceptOffers = useMemo(() => user?.role === 'seller' && shipment?.status === 'open', [user, shipment]);
  const canSendLocation = useMemo(() => user?.role === 'carrier' && shipment?.assignedCarrierId === user?.id, [user, shipment]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/shipments/${id}`);
      setShipment(res.data);
      const msgs = await api.get(`/shipments/${id}/messages`);
      setMessages(msgs.data);
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.error || 'No se pudo cargar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    if (!token) return;
    const socket = io(API_BASE_URL, { auth: { token } });
    socketRef.current = socket;
    socket.emit('join:shipment', id);
    socket.on('chat:new', (msg: ChatMessage) => setMessages((prev) => [...prev, msg]));
    socket.on('location:new', (loc: LocationPoint) => setShipment((prev) => prev ? { ...prev, lastLocation: loc } : prev));
    return () => { socket.disconnect(); };
  }, [id, token]);

  const sendChat = () => {
    if (!chatText.trim()) return;
    socketRef.current?.emit('chat:send', { shipmentId: id, text: chatText.trim() });
    setChatText('');
  };

  const sendDemoLocation = () => {
    const lat = -34.6037 + Math.random() * 0.01;
    const lng = -58.3816 + Math.random() * 0.01;
    socketRef.current?.emit('location:update', { shipmentId: id, lat, lng });
  };

  const createOffer = async () => {
    try {
      const price = Number(offerPrice);
      if (!price) return Alert.alert('Error', 'Precio inválido');
      const res = await api.post(`/shipments/${id}/offers`, { price, message: offerMessage });
      Alert.alert('Listo', 'Oferta creada');
      setOfferPrice(''); setOfferMessage('');
      setShipment((prev) => prev && prev.offers ? { ...prev, offers: [...prev.offers, res.data] } : prev);
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.error || 'No se pudo ofertar');
    }
  };

  const acceptOffer = async (offerId: string) => {
    try {
      await api.post(`/offers/${offerId}/accept`, {});
      Alert.alert('Listo', 'Oferta aceptada');
      await load();
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.error || 'No se pudo aceptar');
    }
  };

  if (loading || !shipment) return <View style={{ padding: 16 }}><Text>Cargando...</Text></View>;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{shipment.title}</Text>
      <Text>{shipment.origin} ➜ {shipment.destination}</Text>
      <Text>Estado: {shipment.status}</Text>
      {shipment.lastLocation && (
        <Text>Última ubicación: {shipment.lastLocation.lat.toFixed(5)}, {shipment.lastLocation.lng.toFixed(5)} a las {new Date(shipment.lastLocation.at).toLocaleTimeString()}</Text>
      )}

      {canOffer && (
        <View style={{ gap: 8, paddingVertical: 8 }}>
          <Text style={{ fontWeight: 'bold' }}>Hacer oferta</Text>
          <TextInput placeholder="Precio" keyboardType="number-pad" value={offerPrice} onChangeText={setOfferPrice} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8 }} />
          <TextInput placeholder="Mensaje (opcional)" value={offerMessage} onChangeText={setOfferMessage} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8 }} />
          <Button title="Enviar oferta" onPress={createOffer} />
        </View>
      )}

      {!!shipment.offers && shipment.offers.length > 0 && (
        <View style={{ gap: 8, paddingVertical: 8 }}>
          <Text style={{ fontWeight: 'bold' }}>Ofertas</Text>
          {shipment.offers.map((o) => (
            <View key={o.id} style={{ borderWidth: 1, borderColor: '#eee', borderRadius: 8, padding: 8, marginBottom: 8 }}>
              <Text>Precio: ${o.price} — Estado: {o.status}</Text>
              {canAcceptOffers && o.status === 'pending' && (
                <Button title="Aceptar" onPress={() => acceptOffer(o.id)} />
              )}
            </View>
          ))}
        </View>
      )}

      <View style={{ gap: 8, paddingVertical: 8 }}>
        <Text style={{ fontWeight: 'bold' }}>Chat</Text>
        {messages.map((m) => (
          <Text key={m.id}>• {m.text} ({new Date(m.createdAt).toLocaleTimeString()})</Text>
        ))}
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <TextInput value={chatText} onChangeText={setChatText} placeholder="Escribe un mensaje" style={{ flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8 }} />
          <Button title="Enviar" onPress={sendChat} />
        </View>
      </View>

      {canSendLocation && (
        <View style={{ gap: 8, paddingVertical: 8 }}>
          <Text style={{ fontWeight: 'bold' }}>Ubicación</Text>
          <Button title="Enviar ubicación de prueba" onPress={sendDemoLocation} />
        </View>
      )}
    </ScrollView>
  );
}
