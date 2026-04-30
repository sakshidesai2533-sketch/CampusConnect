export type Role = "student" | "teacher";
export type PostType = "achievement" | "doubt" | "note" | "question";
export type PostScope = "global" | "department" | "exam";

export interface User {
  id: number;
  role: Role;
  name: string;
  username: string;
  password: string;
  departmentId: number | null;
  year: 1 | 2 | 3 | 4 | null;
}

export interface Department {
  id: number;
  name: string;
}

export interface Post {
  id: number;
  userId: number;
  userName: string;
  departmentId: number | null;
  scope: PostScope;
  type: PostType;
  content: string;
  anonymous: number;
  createdAt: string;
}
