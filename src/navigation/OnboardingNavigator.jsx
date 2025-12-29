import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Onboarding1 from "../features/app/onboarding/Onboarding1";
import Onboarding2 from "../features/app/onboarding/Onboarding2";
import Onboarding3 from "../features/app/onboarding/Onboarding3";

const Stack = createNativeStackNavigator();

export default function OnboardingNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding1" component={Onboarding1} />
      <Stack.Screen name="Onboarding2" component={Onboarding2} />
      <Stack.Screen name="Onboarding3" component={Onboarding3} />
    </Stack.Navigator>
  );
}
