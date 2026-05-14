import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { StyleSheet } from "react-native";

import { GameProvider } from "./src/engine/gameState";

import TitleScreen from "./src/screens/TitleScreen";
import GameScreen from "./src/screens/GameScreen";
import InventoryScreen from "./src/screens/InventoryScreen";
import CraftingScreen from "./src/screens/CraftingScreen";
import MapScreen from "./src/screens/MapScreen";
import QuestsScreen from "./src/screens/QuestsScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" hidden />
      <GameProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Title"
            screenOptions={{ headerShown: false, animation: "fade" }}
          >
            <Stack.Screen name="Title" component={TitleScreen} />
            <Stack.Screen name="Game" component={GameScreen} />
            <Stack.Screen name="Inventory" component={InventoryScreen} />
            <Stack.Screen name="Crafting" component={CraftingScreen} />
            <Stack.Screen name="Map" component={MapScreen} />
            <Stack.Screen name="Quests" component={QuestsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </GameProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
