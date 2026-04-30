import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { addComment, getComments, getPosts } from "../db/database";
import { ui } from "./ui";

export function DepartmentScreen({ route, navigation }: any) {
  const { user } = useAuth();
  const { departmentId, departmentName } = route.params;
  const [commentText, setCommentText] = useState("");
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const [examPosts, setExamPosts] = useState(getPosts("exam", departmentId));
  const [departmentPosts, setDepartmentPosts] = useState(getPosts("department", departmentId));
  const [comments, setComments] = useState<{ id: number; content: string; userName: string }[]>([]);

  const refreshFeeds = useCallback(() => {
    setExamPosts(getPosts("exam", departmentId));
    setDepartmentPosts(getPosts("department", departmentId));
  }, [departmentId]);

  useFocusEffect(
    useCallback(() => {
      refreshFeeds();
    }, [refreshFeeds])
  );

  useFocusEffect(
    useCallback(() => {
      if (!selectedPostId) {
        setComments([]);
        return;
      }
      setComments(getComments(selectedPostId));
    }, [selectedPostId])
  );

  return (
    <ScrollView style={ui.screen}>
      <Text style={ui.title}>{departmentName} Department</Text>
      <View style={ui.row}>
        {[1, 2, 3, 4].map((y) => (
          <Pressable
            key={y}
            style={ui.button}
            onPress={() => navigation.navigate("Group", { departmentId, year: y, name: `${departmentName} Year ${y}` })}
          >
            <Text style={ui.buttonText}>Year {y} Group</Text>
          </Pressable>
        ))}
        <Pressable style={ui.button} onPress={() => navigation.navigate("Group", { departmentId, year: null, name: `${departmentName} General` })}>
          <Text style={ui.buttonText}>General Group</Text>
        </Pressable>
      </View>

      <Text style={[ui.text, { marginTop: 8 }]}>Exam Mode</Text>
      {examPosts.map((p) => (
        <Pressable key={p.id} style={ui.card} onPress={() => setSelectedPostId(p.id)}>
          <Text style={ui.text}>[{p.type}] {p.content}</Text>
          <Text style={ui.text}>By: {p.userName}</Text>
        </Pressable>
      ))}

      <Text style={[ui.text, { marginTop: 8 }]}>Department General Feed</Text>
      {departmentPosts.map((p) => (
        <Pressable key={p.id} style={ui.card} onPress={() => setSelectedPostId(p.id)}>
          <Text style={ui.text}>[{p.type}] {p.content}</Text>
          <Text style={ui.text}>By: {p.userName}</Text>
        </Pressable>
      ))}

      {selectedPostId && (
        <View style={ui.card}>
          <Text style={ui.text}>Comments</Text>
          {comments.map((c) => (
            <Text key={c.id} style={ui.text}>
              - {c.userName}: {c.content}
            </Text>
          ))}
          <TextInput style={ui.input} placeholder="Add comment" placeholderTextColor="#aaa" value={commentText} onChangeText={setCommentText} />
          <Pressable
            style={ui.button}
            onPress={() => {
              if (!user || !commentText.trim()) return;
              addComment(selectedPostId, user.id, commentText.trim());
              setCommentText("");
              setComments(getComments(selectedPostId));
            }}
          >
            <Text style={ui.buttonText}>Comment</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}
