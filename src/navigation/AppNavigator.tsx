import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import TeamsScreen from '../screens/TeamsScreen';
import PlayerDetailScreen from '../screens/PlayerDetailScreen';
import PlayerFormScreen from '../screens/PlayerFormScreen';
import GameSetupScreen from '../screens/GameSetupScreen';
import LiveGameScreen from '../screens/LiveGameScreen';
import PitchEntryScreen from '../screens/PitchEntryScreen';
import BattingOrderScreen from '../screens/BattingOrderScreen';
import StatsScreen from '../screens/StatsScreen';
import PlayerStatsScreen from '../screens/PlayerStatsScreen';
import VideoRadarScreen from '../screens/VideoRadarScreen';
import ExportScreen from '../screens/ExportScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1a1a2e' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} options={{ title: 'Home' }} />
      <Stack.Screen name="GameSetup" component={GameSetupScreen} options={{ title: 'New Game' }} />
      <Stack.Screen name="LiveGame" component={LiveGameScreen} options={{ title: 'Live Game' }} />
      <Stack.Screen name="PitchEntry" component={PitchEntryScreen} options={{ title: 'Pitch Entry' }} />
      <Stack.Screen name="BattingOrder" component={BattingOrderScreen} options={{ title: 'Lineup' }} />
      <Stack.Screen name="VideoRadar" component={VideoRadarScreen} options={{ title: 'Video Radar' }} />
      <Stack.Screen name="Export" component={ExportScreen} options={{ title: 'Export' }} />
    </Stack.Navigator>
  );
}

function TeamsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1a1a2e' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen name="TeamsMain" component={TeamsScreen} options={{ title: 'Roster' }} />
      <Stack.Screen name="PlayerDetail" component={PlayerDetailScreen} options={{ title: 'Player' }} />
      <Stack.Screen name="PlayerForm" component={PlayerFormScreen} options={{ title: 'Player' }} />
    </Stack.Navigator>
  );
}

function StatsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1a1a2e' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Stack.Screen name="StatsMain" component={StatsScreen} options={{ title: 'Stats' }} />
      <Stack.Screen name="PlayerStats" component={PlayerStatsScreen} options={{ title: 'Player Stats' }} />
    </Stack.Navigator>
  );
}

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Home: '\u{1F3E0}',
    Teams: '\u{1F465}',
    Game: '\u26BE',
    Stats: '\u{1F4CA}',
    More: '\u2699\uFE0F',
  };
  return <Text style={{ fontSize: focused ? 24 : 20, opacity: focused ? 1 : 0.5 }}>{icons[name] || '\u2022'}</Text>;
}

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarActiveTintColor: '#1a1a2e',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#eee',
          paddingBottom: 4,
          height: 56,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Teams" component={TeamsStack} />
      <Tab.Screen name="Game" component={GameSetupScreen}
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: '#1a1a2e' },
          headerTintColor: '#fff',
          title: 'New Game',
        }}
      />
      <Tab.Screen name="Stats" component={StatsStack} />
      <Tab.Screen name="More" component={SettingsScreen}
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: '#1a1a2e' },
          headerTintColor: '#fff',
          title: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
}
