import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../utils/hooks';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ShipmentsListScreen from '../screens/ShipmentsListScreen';
import CreateShipmentScreen from '../screens/CreateShipmentScreen';
import ShipmentDetailScreen from '../screens/ShipmentDetailScreen';

const AuthStack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function SellerTabs() {
  return (
    <Tabs.Navigator>
      <Tabs.Screen name="MisEnvios" component={ShipmentsListScreen} options={{ title: 'Mis envíos' }} />
      <Tabs.Screen name="CrearEnvio" component={CreateShipmentScreen} options={{ title: 'Crear envío' }} />
    </Tabs.Navigator>
  );
}

function CarrierTabs() {
  return (
    <Tabs.Navigator>
      <Tabs.Screen name="EnviosAbiertos" component={ShipmentsListScreen} options={{ title: 'Envíos abiertos' }} />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const { user, token, loading } = useAuth();
  if (loading) return null;

  return (
    <NavigationContainer>
      {!token || !user ? (
        <AuthStack.Navigator>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      ) : (
        <RootStack.Navigator>
          <RootStack.Screen
            name="Home"
            component={user.role === 'seller' ? SellerTabs : CarrierTabs}
            options={{ headerShown: false }}
          />
          <RootStack.Screen name="ShipmentDetail" component={ShipmentDetailScreen} options={{ title: 'Detalle' }} />
        </RootStack.Navigator>
      )}
    </NavigationContainer>
  );
}
