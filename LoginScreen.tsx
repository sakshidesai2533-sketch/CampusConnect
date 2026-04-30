import React, { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { ui } from "./ui";

export function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const onLogin = () => {
    const result = signIn(username, password);
    if (!result.ok) Alert.alert("Login failed", result.message);
  };

  return (
    <View style={ui.screen}>
      <Text style={ui.title}>CampusConnect Login</Text>
      <TextInput placeholder="Username" placeholderTextColor="#aaa" style={ui.input} value={username} onChangeText={setUsername} />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#aaa"
        style={ui.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Pressable style={ui.button} onPress={onLogin}>
        <Text style={ui.buttonText}>Login</Text>
      </Pressable>
      <Pressable style={ui.button} onPress={() => navigation.navigate("Register")}>
        <Text style={ui.buttonText}>Register</Text>
      </Pressable>
    </View>
  );
}
