import React, { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { searchAll } from "../db/database";
import { ui } from "./ui";

export function SearchScreen() {
  const [keyword, setKeyword] = useState("");
  const [result, setResult] = useState<{ users: any[]; posts: any[] }>({ users: [], posts: [] });

  return (
    <ScrollView style={ui.screen}>
      <Text style={ui.title}>Search</Text>
      <TextInput
        style={ui.input}
        placeholder="Search students, notes, posts..."
        placeholderTextColor="#aaa"
        value={keyword}
        onChangeText={setKeyword}
      />
      <Pressable style={ui.button} onPress={() => setResult(searchAll(keyword))}>
        <Text style={ui.buttonText}>Search</Text>
      </Pressable>

      <View style={ui.card}>
        <Text style={ui.text}>Users</Text>
        {result.users.map((u) => (
          <Text key={u.id} style={ui.text}>
            - {u.name} (@{u.username})
          </Text>
        ))}
      </View>
      <View style={ui.card}>
        <Text style={ui.text}>Posts/Notes</Text>
        {result.posts.map((p) => (
          <Text key={p.id} style={ui.text}>
            - [{p.type}] {p.content}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
