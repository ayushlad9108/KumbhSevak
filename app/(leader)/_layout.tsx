import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { Colors, Typography } from '../../constants/Colors';
import React from 'react';

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  const React = require('react');
  const { Text } = require('react-native');
  return <Text style={{ fontSize: focused ? 22 : 20, opacity: focused ? 1 : 0.6 }}>{icon}</Text>;
}

export default function LeaderLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          height: Platform.OS === 'ios' ? 84 : 60,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: Colors.dark,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: Typography.fontWeightMedium },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Overview', tabBarIcon: ({ focused }) => <TabIcon icon="📊" focused={focused} /> }} />
      <Tabs.Screen name="team" options={{ title: 'Team', tabBarIcon: ({ focused }) => <TabIcon icon="👥" focused={focused} /> }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks', tabBarIcon: ({ focused }) => <TabIcon icon="📋" focused={focused} /> }} />
      <Tabs.Screen name="incidents" options={{ title: 'Incidents', tabBarIcon: ({ focused }) => <TabIcon icon="🚨" focused={focused} /> }} />
      <Tabs.Screen name="map" options={{ title: 'Map', tabBarIcon: ({ focused }) => <TabIcon icon="🗺️" focused={focused} /> }} />
    </Tabs>
  );
}
