import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initDb, login, registerUser } from "../db/database";
import { Role, User } from "../types";

type RegisterInput = {
  role: Role;
  name: string;
  username: string;
  password: string;
  departmentId: number | null;
  year: 1 | 2 | 3 | 4 | null;
};

type AuthContextType = {
  user: User | null;
  signIn: (username: string, password: string) => { ok: boolean; message: string };
  signUp: (input: RegisterInput) => { ok: boolean; message: string };
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    initDb();
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      signIn: (username, password) => {
        const found = login(username.trim(), password);
        if (!found) {
          return { ok: false, message: "Invalid username or password." };
        }
        setUser(found);
        return { ok: true, message: "Login successful." };
      },
      signUp: (input) => {
        if (!input.name || !input.username || !input.password) {
          return { ok: false, message: "Name, username and password are required." };
        }
        if (input.role === "student" && (!input.departmentId || !input.year)) {
          return { ok: false, message: "Department and year are required for students." };
        }
        try {
          const created = registerUser(input);
          if (!created) {
            return { ok: false, message: "Unable to create account." };
          }
          setUser(created);
          return { ok: true, message: "Registration successful." };
        } catch {
          return { ok: false, message: "Username already exists." };
        }
      },
      signOut: () => setUser(null)
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
