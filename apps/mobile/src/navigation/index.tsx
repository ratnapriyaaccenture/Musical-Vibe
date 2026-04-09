import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Text, View } from 'react-native'
import { colors } from '../theme'
import HomeScreen from '../screens/HomeScreen'
import StudioScreen from '../screens/StudioScreen'
import LibraryScreen from '../screens/LibraryScreen'
import ProfileScreen from '../screens/ProfileScreen'
import PlansScreen from '../screens/PlansScreen'

const Tab = createBottomTabNavigator()
const Stack = createNativeStackNavigator()

function TabIcon({ symbol, focused }: { symbol: string; focused: boolean }) {
  return (
    <Text style={{
      fontSize: 20,
      color: focused ? colors.gold.DEFAULT : colors.text.muted,
    }}>
      {symbol}
    </Text>
  )
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bg.dark,
          borderTopColor: 'rgba(255,255,255,0.08)',
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 20,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.gold.DEFAULT,
        tabBarInactiveTintColor: colors.text.muted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon symbol="⊞" focused={focused} />, title: 'Home' }}
      />
      <Tab.Screen
        name="Studio"
        component={StudioScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{
              width: 52, height: 52, borderRadius: 26, marginTop: -12,
              backgroundColor: focused ? colors.gold.DEFAULT : colors.bg.elevated,
              borderWidth: 2, borderColor: focused ? colors.gold.mid : 'rgba(255,255,255,0.1)',
              alignItems: 'center', justifyContent: 'center',
              shadowColor: colors.gold.DEFAULT,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: focused ? 0.8 : 0,
              shadowRadius: 12,
              elevation: focused ? 8 : 0,
            }}>
              <Text style={{ fontSize: 22, color: focused ? colors.bg.deep : colors.text.muted }}>🎙</Text>
            </View>
          ),
          title: 'Studio',
          tabBarLabelStyle: { fontSize: 10, fontWeight: '700', color: colors.gold.DEFAULT },
        }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon symbol="🎵" focused={focused} />, title: 'Library' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon symbol="◉" focused={focused} />, title: 'Profile' }}
      />
    </Tab.Navigator>
  )
}

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg.deep },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="Plans" component={PlansScreen} />
    </Stack.Navigator>
  )
}
