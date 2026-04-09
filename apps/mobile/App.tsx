import React from 'react'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { NavigationContainer } from '@react-navigation/native'
import { RootNavigator } from './src/navigation'

const linking = {
  prefixes: ['musicalvibe://', 'https://musicalvibe.app'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: 'home',
          Studio: 'studio',
          Library: 'library',
          Profile: 'profile',
        },
      },
    },
  },
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer linking={linking}>
          <StatusBar style="light" backgroundColor="#050508" />
          <RootNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
