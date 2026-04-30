import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getDepartments } from "../db/database";
import { Role } from "../types";
import { ui } from "./ui";

export function RegisterScreen() {
  const { signUp } = useAuth();
  const departments = useMemo(() => getDepartments(), []);
  const [role, setRole] = useState<Role>("student");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [departmentId, setDepartmentId] = useState<number | null>(departments[0]?.id ?? null);
  const [year, setYear] = useState<1 | 2 | 3 | 4>(1);

  const onRegister = () => {
    const result = signUp({
      role,
      name,
      username,
      password,
      departmentId: role === "student" ? departmentId : null,
      year: role === "student" ? year : null
    });
    if (!result.ok) Alert.alert("Registration failed", result.message);
  };

  return (
    <ScrollView style={ui.screen}>
      <Text style={ui.title}>Register</Text>
      <Text style={ui.text}>Role</Text>
      <View style={ui.row}>
        {(["student", "teacher"] as Role[]).map((r) => (
          <Pressable key={r} style={ui.chip} onPress={() => setRole(r)}>
            <Text style={ui.chipText}>{r.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput placeholder="Name" placeholderTextColor="#aaa" style={ui.input} value={name} onChangeText={setName} />
      <TextInput placeholder="Username" placeholderTextColor="#aaa" style={ui.input} value={username} onChangeText={setUsername} />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#aaa"
        style={ui.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {role === "student" && (
        <>
          <Text style={[ui.text, { marginBottom: 8 }]}>Department</Text>
          <View style={ui.row}>
            {departments.map((d) => (
              <Pressable key={d.id} style={ui.chip} onPress={() => setDepartmentId(d.id)}>
                <Text style={ui.chipText}>{d.name}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[ui.text, { marginVertical: 8 }]}>Year</Text>
          <View style={ui.row}>
            {[1, 2, 3, 4].map((y) => (
              <Pressable key={y} style={ui.chip} onPress={() => setYear(y as 1 | 2 | 3 | 4)}>
                <Text style={ui.chipText}>{y}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Pressable style={ui.button} onPress={onRegister}>
        <Text style={ui.buttonText}>Create Account</Text>
      </Pressable>
    </ScrollView>
  );
}
