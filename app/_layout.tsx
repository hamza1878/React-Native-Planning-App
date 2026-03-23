import { AuthProvider } from "@/constants/AuthContext"; // ✅ import your provider
import { Stack } from "expo-router";
import React from "react";
import { StyleSheet } from "react-native";

const _layout = () => {
  return (
    <AuthProvider>
      <Stack screenOptions={{headerShown: false,}}/>
    </AuthProvider>
  );
};

export default _layout;

const styles = StyleSheet.create({});
