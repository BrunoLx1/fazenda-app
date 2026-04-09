import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { colors } from './src/components/theme';

import HomeScreen       from './src/screens/HomeScreen';
import FuncionariosScreen from './src/screens/FuncionariosScreen';
import CadastroScreen   from './src/screens/CadastroScreen';
import LancamentoScreen from './src/screens/LancamentoScreen';
import DetalheScreen    from './src/screens/DetalheScreen';
import FechamentoScreen from './src/screens/FechamentoScreen';
import RelatoriosScreen from './src/screens/RelatoriosScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

function TabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.verde,
        tabBarInactiveTintColor: colors.cinza,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1.5,
          paddingBottom: 8,
          paddingTop: 6,
          height: 64,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Início:      focused ? 'home'           : 'home-outline',
            Presença:    focused ? 'checkmark-circle': 'checkmark-circle-outline',
            Funcionários:focused ? 'people'         : 'people-outline',
            Fechamento:  focused ? 'cash'           : 'cash-outline',
          };
          return <Ionicons name={icons[route.name]} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Início"        component={HomeScreen} />
      <Tab.Screen name="Presença"      component={LancamentoScreen} />
      <Tab.Screen name="Funcionários"  component={FuncionariosScreen} />
      <Tab.Screen name="Fechamento"    component={FechamentoScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs"       component={TabsNavigator} />
        <Stack.Screen name="Cadastro"   component={CadastroScreen} />
        <Stack.Screen name="Detalhe"    component={DetalheScreen} />
        <Stack.Screen name="Relatorios" component={RelatoriosScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
