import { Department, Post, PostScope, PostType, Role, User } from "../types";

type Group = { id: number; departmentId: number; type: "year" | "general"; year: number | null; name: string };
type GroupMember = { groupId: number; userId: number };
type Comment = { id: number; postId: number; userId: number; content: string };
type Message = { id: number; groupId: number; senderId: number; content: string; createdAt: string };
type SeniorTag = { id: number; postId: number; taggedUserId: number };

let initialized = false;
let users: User[] = [];
let departments: Department[] = [];
let groups: Group[] = [];
let groupMembers: GroupMember[] = [];
let posts: Post[] = [];
let comments: Comment[] = [];
let messages: Message[] = [];
let seniorTags: SeniorTag[] = [];

let userIdSeq = 1;
let groupIdSeq = 1;
let postIdSeq = 1;
let commentIdSeq = 1;
let messageIdSeq = 1;
let seniorTagIdSeq = 1;

export function initDb() {
  if (initialized) return;
  initialized = true;
  const names = ["AIML", "CSE", "Civil", "ECE", "Electrical", "Mechanical"];
  departments = names.map((name, i) => ({ id: i + 1, name }));
  departments.forEach((d) => {
    groups.push({ id: groupIdSeq++, departmentId: d.id, type: "general", year: null, name: `${d.name} General` });
    [1, 2, 3, 4].forEach((year) => {
      groups.push({ id: groupIdSeq++, departmentId: d.id, type: "year", year, name: `${d.name} Year ${year}` });
    });
  });
}

export function getDepartments(): Department[] {
  return [...departments];
}

export function registerUser(payload: {
  role: Role;
  name: string;
  username: string;
  password: string;
  departmentId: number | null;
  year: 1 | 2 | 3 | 4 | null;
}) {
  if (users.some((u) => u.username === payload.username)) throw new Error("Username already exists");
  const user: User = { id: userIdSeq++, ...payload };
  users.push(user);
  if (payload.role === "student" && payload.departmentId && payload.year) {
    const g1 = groups.find((g) => g.departmentId === payload.departmentId && g.type === "general");
    const g2 = groups.find((g) => g.departmentId === payload.departmentId && g.type === "year" && g.year === payload.year);
    if (g1) groupMembers.push({ groupId: g1.id, userId: user.id });
    if (g2) groupMembers.push({ groupId: g2.id, userId: user.id });
  }
  return user;
}

export function login(username: string, password: string): User | null {
  return users.find((u) => u.username === username && u.password === password) ?? null;
}

export function createPost(input: {
  userId: number;
  departmentId: number | null;
  scope: PostScope;
  type: PostType;
  content: string;
  anonymous?: number;
}) {
  const user = users.find((u) => u.id === input.userId);
  if (!user) return 0;
  const post: Post = {
    id: postIdSeq++,
    userId: input.userId,
    userName: input.anonymous ? "Anonymous" : user.name,
    departmentId: input.departmentId,
    scope: input.scope,
    type: input.type,
    content: input.content,
    anonymous: input.anonymous ?? 0,
    createdAt: new Date().toISOString()
  };
  posts.unshift(post);
  return post.id;
}

export function getPosts(scope?: PostScope, departmentId?: number): Post[] {
  return posts.filter((p) => (scope ? p.scope === scope : true) && (departmentId ? p.departmentId === departmentId : true));
}

export function addComment(postId: number, userId: number, content: string) {
  comments.push({ id: commentIdSeq++, postId, userId, content });
}

export function getComments(postId: number) {
  return comments
    .filter((c) => c.postId === postId)
    .map((c) => ({ id: c.id, content: c.content, userName: users.find((u) => u.id === c.userId)?.name ?? "User" }));
}

export function searchAll(keyword: string) {
  const q = keyword.toLowerCase();
  const matchedUsers = users.filter((u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q));
  const matchedPosts = posts.filter((p) => p.content.toLowerCase().includes(q));
  return {
    users: matchedUsers.map((u) => ({ id: u.id, name: u.name, username: u.username })),
    posts: matchedPosts.map((p) => ({ id: p.id, content: p.content, type: p.type }))
  };
}

export function promoteDepartmentYear(departmentId: number) {
  users = users.map((u) =>
    u.role === "student" && u.departmentId === departmentId && u.year && u.year < 4 ? { ...u, year: (u.year + 1) as 1 | 2 | 3 | 4 } : u
  );
}

export function getGroupId(departmentId: number, year: number | null): number | null {
  const g = groups.find((x) => x.departmentId === departmentId && ((year === null && x.type === "general") || (x.type === "year" && x.year === year)));
  return g?.id ?? null;
}

export function sendGroupMessage(groupId: number, senderId: number, content: string) {
  messages.push({ id: messageIdSeq++, groupId, senderId, content, createdAt: new Date().toISOString() });
}

export function getGroupMessages(groupId: number) {
  return messages
    .filter((m) => m.groupId === groupId)
    .map((m) => ({ id: m.id, content: m.content, senderName: users.find((u) => u.id === m.senderId)?.name ?? "User", createdAt: m.createdAt }));
}

export function getSeniorCandidates(departmentId: number, currentUserId: number) {
  return users
    .filter((u) => u.role === "student" && u.departmentId === departmentId && (u.year === 3 || u.year === 4) && u.id !== currentUserId)
    .map((u) => ({ id: u.id, name: u.name, year: u.year as number }));
}

export function tagSeniorsForDoubt(postId: number, seniorIds: number[]) {
  seniorIds.forEach((id) => seniorTags.push({ id: seniorTagIdSeq++, postId, taggedUserId: id }));
}

export function getTaggedDoubtsForSenior(userId: number) {
  return seniorTags
    .filter((s) => s.taggedUserId === userId)
    .map((s) => {
      const post = posts.find((p) => p.id === s.postId);
      return { postId: s.postId, content: post?.content ?? "", createdAt: post?.createdAt ?? "" };
    });
}
