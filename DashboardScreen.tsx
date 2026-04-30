import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getDepartments, getPosts, getTaggedDoubtsForSenior } from "../db/database";
import { ui } from "./ui";

export function DashboardScreen({ navigation }: any) {
  const { user } = useAuth();
  const departments = getDepartments();
  const [globalPosts, setGlobalPosts] = useState(getPosts("global"));
  const [taggedDoubts, setTaggedDoubts] = useState<{ postId: number; content: string; createdAt: string }[]>([]);

  useFocusEffect(
    useCallback(() => {
      setGlobalPosts(getPosts("global"));
      if (user) {
        setTaggedDoubts(getTaggedDoubtsForSenior(user.id));
      }
    }, [user])
  );

  return (
    <ScrollView style={ui.screen}>
      <Text style={ui.title}>Dashboard</Text>
      <View style={ui.card}>
        <Text style={ui.text}>Search users, notes, posts, doubts from the Search tab.</Text>
      </View>

      <Text style={[ui.text, { marginBottom: 8 }]}>Departments</Text>
      {departments.map((d) => (
        <Pressable key={d.id} style={ui.button} onPress={() => navigation.navigate("Department", { departmentId: d.id, departmentName: d.name })}>
          <Text style={ui.buttonText}>{d.name}</Text>
        </Pressable>
      ))}

      <View style={ui.card}>
        <Text style={ui.text}>Exam Mode: open department and use exam feed for exam notes/doubts/messages.</Text>
      </View>
      <View style={ui.card}>
        <Text style={ui.text}>General: all departments can post achievements, doubts and questions.</Text>
      </View>

      {taggedDoubts.length > 0 && (
        <>
          <Text style={[ui.text, { marginBottom: 8 }]}>Tagged Doubts For You</Text>
          {taggedDoubts.map((doubt) => (
            <View key={doubt.postId} style={ui.card}>
              <Text style={ui.text}>Anonymous doubt tagged to you:</Text>
              <Text style={ui.text}>{doubt.content}</Text>
            </View>
          ))}
        </>
      )}

      <Text style={[ui.text, { marginBottom: 8 }]}>General Feed</Text>
      {globalPosts.map((p) => (
        <View key={p.id} style={ui.card}>
          <Text style={ui.text}>[{p.type}] {p.content}</Text>
          <Text style={ui.text}>By: {p.userName}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
