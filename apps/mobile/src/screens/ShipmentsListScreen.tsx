import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, Button } from 'react-native';
import { api } from '../api/client';
import { useAuth } from '../utils/hooks';

interface Shipment {
  id: string;
  title: string;
  origin: string;
  destination: string;
  status: 'open' | 'assigned' | 'in_transit' | 'delivered' | 'cancelled';
}

export default function ShipmentsListScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    try {
      const res = await api.get('/shipments');
      setShipments(res.data);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text>{user?.name} ({user?.role})</Text>
        <Button title="Salir" onPress={logout} />
      </View>
      <FlatList
        data={shipments}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.getParent()?.navigate('ShipmentDetail', { id: item.id })}
            style={{ padding: 16, borderBottomWidth: 1, borderColor: '#eee' }}
          >
            <Text style={{ fontWeight: 'bold' }}>{item.title}</Text>
            <Text>{item.origin} ➜ {item.destination}</Text>
            <Text>Estado: {item.status}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
