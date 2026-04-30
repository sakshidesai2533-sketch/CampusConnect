import React from "react";
import { Pressable, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getDepartments } from "../db/database";
import { ui } from "./ui";

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  if (!user) return null;

  const dept = getDepartments().find((d) => d.id === user.departmentId);

  return (
    <View style={ui.screen}>
      <Text style={ui.title}>Profile</Text>
      <View style={ui.card}>
        <Text style={ui.text}>Name: {user.name}</Text>
        <Text style={ui.text}>Username: {user.username}</Text>
        <Text style={ui.text}>Role: {user.role}</Text>
        <Text style={ui.text}>Department: {dept?.name ?? "N/A"}</Text>
        <Text style={ui.text}>Year: {user.year ?? "N/A"}</Text>
      </View>
      <Pressable style={ui.button} onPress={signOut}>
        <Text style={ui.buttonText}>Logout</Text>
      </Pressable>
    </View>
  );
}
