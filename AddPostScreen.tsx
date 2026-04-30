import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { createPost, getSeniorCandidates, tagSeniorsForDoubt } from "../db/database";
import { PostScope, PostType } from "../types";
import { ui } from "./ui";

export function AddPostScreen() {
  const { user } = useAuth();
  const [scope, setScope] = useState<PostScope>("global");
  const [type, setType] = useState<PostType>("achievement");
  const [content, setContent] = useState("");
  const [anonymous, setAnonymous] = useState(0);
  const [seniors, setSeniors] = useState<{ id: number; name: string; year: number }[]>([]);
  const [selectedSeniorIds, setSelectedSeniorIds] = useState<number[]>([]);

  const departmentId = user?.departmentId ?? null;
  const userId = user?.id ?? 0;
  const isSeniorTagMode = useMemo(
    () => scope === "department" && type === "doubt" && anonymous === 1 && !!departmentId,
    [scope, type, anonymous, departmentId]
  );

  useFocusEffect(
    useCallback(() => {
      if (!departmentId || !userId) return;
      setSeniors(getSeniorCandidates(departmentId, userId));
    }, [departmentId, userId])
  );

  if (!user) return null;

  const onSubmit = () => {
    if (!content.trim()) return;
    if ((scope === "department" || scope === "exam") && !departmentId) {
      Alert.alert("Missing department", "Only department-mapped users can post in department or exam scope.");
      return;
    }
    const postId = createPost({
      userId: user.id,
      departmentId: scope === "department" || scope === "exam" ? departmentId : null,
      scope,
      type,
      content: content.trim(),
      anonymous
    });
    if (isSeniorTagMode && postId && selectedSeniorIds.length > 0) {
      tagSeniorsForDoubt(postId, selectedSeniorIds);
    }
    setContent("");
    setSelectedSeniorIds([]);
    Alert.alert("Posted", "Your post was added.");
  };

  return (
    <ScrollView style={ui.screen}>
      <Text style={ui.title}>Add Post</Text>
      <Text style={ui.text}>Scope</Text>
      <View style={ui.row}>
        {(["global", "department", "exam"] as PostScope[]).map((s) => (
          <Pressable key={s} style={ui.chip} onPress={() => setScope(s)}>
            <Text style={ui.chipText}>{s}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={ui.text}>Type</Text>
      <View style={ui.row}>
        {(["achievement", "doubt", "note", "question"] as PostType[]).map((t) => (
          <Pressable key={t} style={ui.chip} onPress={() => setType(t)}>
            <Text style={ui.chipText}>{t}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        style={[ui.input, { height: 120, textAlignVertical: "top" }]}
        multiline
        placeholder="Write your post..."
        placeholderTextColor="#aaa"
        value={content}
        onChangeText={setContent}
      />
      <Pressable style={ui.button} onPress={() => setAnonymous((v) => (v === 1 ? 0 : 1))}>
        <Text style={ui.buttonText}>{anonymous ? "Anonymous: ON" : "Anonymous: OFF"}</Text>
      </Pressable>
      {isSeniorTagMode && (
        <View style={ui.card}>
          <Text style={ui.text}>Tag seniors for this anonymous doubt</Text>
          <Text style={ui.text}>Selected: {selectedSeniorIds.length}</Text>
          {seniors.length === 0 && <Text style={ui.text}>No seniors found in this department yet.</Text>}
          {seniors.map((senior) => {
            const selected = selectedSeniorIds.includes(senior.id);
            return (
              <Pressable
                key={senior.id}
                style={ui.chip}
                onPress={() =>
                  setSelectedSeniorIds((prev) =>
                    prev.includes(senior.id) ? prev.filter((id) => id !== senior.id) : [...prev, senior.id]
                  )
                }
              >
                <Text style={ui.chipText}>
                  {selected ? "✓ " : ""}
                  {senior.name} (Year {senior.year})
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <Pressable style={ui.button} onPress={onSubmit}>
        <Text style={ui.buttonText}>Publish</Text>
      </Pressable>
    </ScrollView>
  );
}
