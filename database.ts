import * as SQLite from "expo-sqlite";
import { Department, Post, PostScope, PostType, Role, User } from "../types";

const db = SQLite.openDatabaseSync("campusconnect.db");

export function initDb() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      department_id INTEGER,
      year INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      department_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      year INTEGER,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS group_members (
      group_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      PRIMARY KEY(group_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      department_id INTEGER,
      scope TEXT NOT NULL,
      type TEXT NOT NULL,
      content TEXT NOT NULL,
      anonymous INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL,
      sender_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS senior_tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      tagged_user_id INTEGER NOT NULL
    );
  `);

  const departments = ["CSE", "ECE", "Mechanical", "Electrical", "Civil", "AIML"];
  departments.forEach((name) => {
    db.runSync("INSERT OR IGNORE INTO departments (name) VALUES (?)", [name]);
  });

  const rows = db.getAllSync<Department>("SELECT id, name FROM departments");
  rows.forEach((d) => {
    db.runSync(
      "INSERT OR IGNORE INTO groups (department_id, type, year, name) VALUES (?, 'general', NULL, ?)",
      [d.id, `${d.name} General`]
    );
    [1, 2, 3, 4].forEach((year) => {
      db.runSync(
        "INSERT OR IGNORE INTO groups (department_id, type, year, name) VALUES (?, 'year', ?, ?)",
        [d.id, year, `${d.name} Year ${year}`]
      );
    });
  });
}

export function getDepartments(): Department[] {
  return db.getAllSync<Department>("SELECT id, name FROM departments ORDER BY name");
}

export function registerUser(payload: {
  role: Role;
  name: string;
  username: string;
  password: string;
  departmentId: number | null;
  year: 1 | 2 | 3 | 4 | null;
}) {
  db.runSync(
    "INSERT INTO users (role, name, username, password, department_id, year) VALUES (?, ?, ?, ?, ?, ?)",
    [payload.role, payload.name, payload.username, payload.password, payload.departmentId, payload.year]
  );
  const user = db.getFirstSync<User>(
    "SELECT id, role, name, username, password, department_id as departmentId, year FROM users WHERE username = ?",
    [payload.username]
  );
  if (!user) return null;

  if (payload.role === "student" && payload.departmentId && payload.year) {
    const general = db.getFirstSync<{ id: number }>(
      "SELECT id FROM groups WHERE department_id = ? AND type = 'general' LIMIT 1",
      [payload.departmentId]
    );
    const yearGroup = db.getFirstSync<{ id: number }>(
      "SELECT id FROM groups WHERE department_id = ? AND type = 'year' AND year = ? LIMIT 1",
      [payload.departmentId, payload.year]
    );
    if (general) {
      db.runSync("INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)", [general.id, user.id]);
    }
    if (yearGroup) {
      db.runSync("INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)", [yearGroup.id, user.id]);
    }
  }
  return user;
}

export function login(username: string, password: string): User | null {
  const user = db.getFirstSync<User>(
    "SELECT id, role, name, username, password, department_id as departmentId, year FROM users WHERE username = ? AND password = ?",
    [username, password]
  );
  return user ?? null;
}

export function createPost(input: {
  userId: number;
  departmentId: number | null;
  scope: PostScope;
  type: PostType;
  content: string;
  anonymous?: number;
}) {
  const result = db.runSync(
    "INSERT INTO posts (user_id, department_id, scope, type, content, anonymous) VALUES (?, ?, ?, ?, ?, ?)",
    [input.userId, input.departmentId, input.scope, input.type, input.content, input.anonymous ?? 0]
  );
  return Number(result.lastInsertRowId);
}

export function getPosts(scope?: PostScope, departmentId?: number): Post[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (scope) {
    where.push("p.scope = ?");
    params.push(scope);
  }
  if (departmentId) {
    where.push("p.department_id = ?");
    params.push(departmentId);
  }
  const condition = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return db.getAllSync<Post>(
    `SELECT
      p.id,
      p.user_id as userId,
      CASE WHEN p.anonymous = 1 THEN 'Anonymous' ELSE u.name END as userName,
      p.department_id as departmentId,
      p.scope as scope,
      p.type as type,
      p.content as content,
      p.anonymous as anonymous,
      p.created_at as createdAt
     FROM posts p
     JOIN users u ON u.id = p.user_id
     ${condition}
     ORDER BY p.id DESC`,
    params
  );
}

export function addComment(postId: number, userId: number, content: string) {
  db.runSync("INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)", [postId, userId, content]);
}

export function getComments(postId: number) {
  return db.getAllSync<{ id: number; content: string; userName: string }>(
    `SELECT c.id, c.content, u.name as userName
     FROM comments c
     JOIN users u ON u.id = c.user_id
     WHERE c.post_id = ?
     ORDER BY c.id ASC`,
    [postId]
  );
}

export function searchAll(keyword: string) {
  const q = `%${keyword}%`;
  const users = db.getAllSync<{ id: number; name: string; username: string }>(
    "SELECT id, name, username FROM users WHERE name LIKE ? OR username LIKE ?",
    [q, q]
  );
  const posts = db.getAllSync<{ id: number; content: string; type: string }>(
    "SELECT id, content, type FROM posts WHERE content LIKE ?",
    [q]
  );
  return { users, posts };
}

export function promoteDepartmentYear(departmentId: number) {
  db.runSync("UPDATE users SET year = year + 1 WHERE role = 'student' AND department_id = ? AND year IN (1,2,3)", [
    departmentId
  ]);
  db.runSync("DELETE FROM group_members WHERE user_id IN (SELECT id FROM users WHERE department_id = ?)", [
    departmentId
  ]);
  const students = db.getAllSync<{ id: number; year: number }>(
    "SELECT id, year FROM users WHERE role = 'student' AND department_id = ? AND year IN (1,2,3,4)",
    [departmentId]
  );
  const general = db.getFirstSync<{ id: number }>(
    "SELECT id FROM groups WHERE department_id = ? AND type = 'general' LIMIT 1",
    [departmentId]
  );
  students.forEach((student) => {
    if (general) {
      db.runSync("INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)", [general.id, student.id]);
    }
    const yearGroup = db.getFirstSync<{ id: number }>(
      "SELECT id FROM groups WHERE department_id = ? AND type = 'year' AND year = ? LIMIT 1",
      [departmentId, student.year]
    );
    if (yearGroup) {
      db.runSync("INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)", [yearGroup.id, student.id]);
    }
  });
}

export function getGroupId(departmentId: number, year: number | null): number | null {
  if (year === null) {
    const row = db.getFirstSync<{ id: number }>(
      "SELECT id FROM groups WHERE department_id = ? AND type = 'general' LIMIT 1",
      [departmentId]
    );
    return row?.id ?? null;
  }
  const row = db.getFirstSync<{ id: number }>(
    "SELECT id FROM groups WHERE department_id = ? AND type = 'year' AND year = ? LIMIT 1",
    [departmentId, year]
  );
  return row?.id ?? null;
}

export function sendGroupMessage(groupId: number, senderId: number, content: string) {
  db.runSync("INSERT INTO messages (group_id, sender_id, content) VALUES (?, ?, ?)", [groupId, senderId, content]);
}

export function getGroupMessages(groupId: number) {
  return db.getAllSync<{ id: number; content: string; senderName: string; createdAt: string }>(
    `SELECT m.id, m.content, m.created_at as createdAt, u.name as senderName
     FROM messages m
     JOIN users u ON u.id = m.sender_id
     WHERE m.group_id = ?
     ORDER BY m.id ASC`,
    [groupId]
  );
}

export function getSeniorCandidates(departmentId: number, currentUserId: number) {
  return db.getAllSync<{ id: number; name: string; year: number }>(
    `SELECT id, name, year
     FROM users
     WHERE role = 'student'
       AND department_id = ?
       AND year IN (3,4)
       AND id != ?
     ORDER BY year DESC, name ASC`,
    [departmentId, currentUserId]
  );
}

export function tagSeniorsForDoubt(postId: number, seniorIds: number[]) {
  seniorIds.forEach((seniorId) => {
    db.runSync("INSERT INTO senior_tags (post_id, tagged_user_id) VALUES (?, ?)", [postId, seniorId]);
  });
}

export function getTaggedDoubtsForSenior(userId: number) {
  return db.getAllSync<{ postId: number; content: string; createdAt: string }>(
    `SELECT p.id as postId, p.content as content, p.created_at as createdAt
     FROM senior_tags st
     JOIN posts p ON p.id = st.post_id
     WHERE st.tagged_user_id = ?
     ORDER BY p.id DESC`,
    [userId]
  );
}
