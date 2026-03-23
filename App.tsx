import React from "react";
import { AuthProvider } from "@/constants/AuthContext";
import { Stack } from "expo-router";

export default function App() {
  return (
    <AuthProvider>
      <Stack /> {/* or your root navigator / screens */}
    </AuthProvider>
  );
}
