import { Tabs } from 'expo-router';
import { Platform, Text } from 'react-native';
import { Colors, Typography } from '../../constants/Colors';
import React from 'react';

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.6 }}>{icon}</Text>;
}

export default function ZonalLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.dark,
          borderTopColor: '#1A2A26',
          height: Platform.OS === 'ios' ? 84 : 60,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
        tabBarLabelStyle: { fontSize: 10, fontWeight: Typography.fontWeightMedium },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Command', tabBarIcon: ({ focused }) => <TabIcon icon="🏛️" focused={focused} /> }} />
      <Tabs.Screen name="zones" options={{ title: 'Zones', tabBarIcon: ({ focused }) => <TabIcon icon="🗺️" focused={focused} /> }} />
      <Tabs.Screen name="analytics" options={{ title: 'Analytics', tabBarIcon: ({ focused }) => <TabIcon icon="📊" focused={focused} /> }} />
      <Tabs.Screen name="allocation" options={{ title: 'Allocate', tabBarIcon: ({ focused }) => <TabIcon icon="⚡" focused={focused} /> }} />
      <Tabs.Screen name="incidents" options={{ title: 'Incidents', tabBarIcon: ({ focused }) => <TabIcon icon="🚨" focused={focused} /> }} />
      <Tabs.Screen name="simulation" options={{ href: null }} />
      <Tabs.Screen name="lostfound" options={{ href: null }} />
    </Tabs>
  );
}
