import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, TextInput } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getGroupId, getGroupMessages, sendGroupMessage } from "../db/database";
import { ui } from "./ui";

export function GroupScreen({ route }: any) {
  const { user } = useAuth();
  const { name, departmentId, year } = route.params;
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<{ id: number; content: string; senderName: string }[]>([]);
  const groupId = useMemo(() => getGroupId(departmentId, year), [departmentId, year]);

  const refresh = useCallback(() => {
    if (!groupId) return;
    setMessages(getGroupMessages(groupId));
  }, [groupId]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return (
    <ScrollView style={ui.screen}>
      <Text style={ui.title}>{name}</Text>
      <Text style={ui.text}>Permanent group chat (stored in SQLite).</Text>
      {messages.map((m) => (
        <Text key={m.id} style={[ui.text, { marginVertical: 4 }]}>
          - {m.senderName}: {m.content}
        </Text>
      ))}
      <TextInput style={ui.input} placeholder="Send message..." placeholderTextColor="#aaa" value={message} onChangeText={setMessage} />
      <Pressable
        style={ui.button}
        onPress={() => {
          if (!message.trim() || !user || !groupId) return;
          sendGroupMessage(groupId, user.id, message.trim());
          setMessage("");
          refresh();
        }}
      >
        <Text style={ui.buttonText}>Send</Text>
      </Pressable>
    </ScrollView>
  );
}
