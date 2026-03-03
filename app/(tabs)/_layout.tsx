import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/components/useColorScheme';
import { colors } from '@/src/theme/colors';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

function TabBarIcon(props: { name: IoniconsName; color: string }) {
  return <Ionicons size={24} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary[500],
        tabBarInactiveTintColor: isDark ? colors.gray[400] : colors.gray[500],
        tabBarStyle: {
          backgroundColor: isDark ? colors.background.dark : colors.background.light,
          borderTopColor: isDark ? colors.gray[700] : colors.gray[200],
        },
        headerStyle: {
          backgroundColor: isDark ? colors.surface.dark : colors.surface.light,
        },
        headerTintColor: isDark ? colors.gray[50] : colors.gray[900],
      }}
    >
      <Tabs.Screen
        name="materia-medica"
        options={{
          title: 'Materia Medica',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabBarIcon name="book-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="repertory"
        options={{
          title: 'Repertory',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabBarIcon name="list-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="repertorization"
        options={{
          title: 'Repertorize',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabBarIcon name="analytics-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="reckeweg"
        options={{
          title: 'Reckeweg',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabBarIcon name="medical-outline" color={color} />,
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          headerShown: false,
          tabBarIcon: ({ color }) => <TabBarIcon name="ellipsis-horizontal-outline" color={color} />,
        }}
      />
      {/* Hide default scaffold routes */}
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="two" options={{ href: null }} />
    </Tabs>
  );
}
