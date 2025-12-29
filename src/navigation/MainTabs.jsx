import React, { useMemo } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "react-native-vector-icons/Ionicons";

import HomeScreen from "../features/videos/screens/HomeScreen";
import SearchScreen from "../features/videos/screens/SearchScreen";
import SavedScreen from "../features/saved/screens/SavedScreen";
import ProfileScreen from "../features/profile/screens/ProfileScreen";
import { useAppTheme } from "../theme/ThemeProvider";

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const { colors } = useAppTheme();

  // ✅ memoize tabBarStyle so it updates on theme change
  const tabBarStyle = useMemo(
    () => ({
      backgroundColor: colors.card,
      borderTopColor: colors.border
    }),
    [colors]
  );

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarStyle,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,

        tabBarIcon: ({ color, size, focused }) => {
          let name = "home-outline";

          if (route.name === "Home") name = focused ? "home" : "home-outline";
          if (route.name === "Search") name = focused ? "search" : "search-outline";
          if (route.name === "Saved") name = focused ? "bookmark" : "bookmark-outline";
          if (route.name === "Profile") name = focused ? "person" : "person-outline";

          return <Ionicons name={name} size={size ?? 22} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Saved" component={SavedScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
