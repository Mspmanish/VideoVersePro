import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import SplashScreen from "../features/app/SplashScreen";
import OnboardingNavigator from "./OnboardingNavigator";
import AuthNavigator from "./AuthNavigator";
import MainTabs from "./MainTabs";

import VideoDetailScreen from "../features/videos/screens/VideoDetailScreen";
import PlaylistsScreen from "../features/playlists/screens/PlaylistsScreen";
import PlaylistDetailScreen from "../features/playlists/screens/PlaylistDetailScreen";
import CreateEditPlaylistScreen from "../features/playlists/screens/CreateEditPlaylistScreen";
import AddToPlaylistScreen from "../features/playlists/screens/AddToPlaylistScreen";
import HistoryScreen from "../features/videos/screens/HistoryScreen";
import ReportScreen from "../features/videos/screens/ReportScreen";
import SettingsScreen from "../features/profile/screens/SettingsScreen";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingNavigator} />
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="MainTabs" component={MainTabs} />

        {/* Modal/stack screens */}
        <Stack.Screen name="VideoDetail" component={VideoDetailScreen} />
        <Stack.Screen name="Playlists" component={PlaylistsScreen} />
        <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
        <Stack.Screen name="CreateEditPlaylist" component={CreateEditPlaylistScreen} />
        <Stack.Screen name="AddToPlaylist" component={AddToPlaylistScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="Report" component={ReportScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
