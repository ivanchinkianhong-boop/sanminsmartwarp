import { createContext, useContext, useState, type ReactNode } from "react";

export type User = {
  name: string;
  email: string;
  classGrade: string;
  bio?: string;
  avatar?: string;
  isAdmin?: boolean;
};

type AuthContextType = {
  user: User | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  signup: (name: string, classGrade: string, email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (data: Partial<User>) => { ok: boolean; error?: string };
  updatePassword: (current: string, next: string) => { ok: boolean; error?: string };
  allAccounts: () => StoredAccount[];
  switchAccount: (email: string, password: string) => { ok: boolean; error?: string };
  deleteAccount: (email: string) => { ok: boolean; error?: string };
  grantAdmin: (email: string) => { ok: boolean; error?: string };
  revokeAdmin: (email: string) => { ok: boolean; error?: string };
  isLoggedIn: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = "smart_swap_user";
const ACCOUNTS_KEY = "smart_swap_accounts";

export type StoredAccount = { name: string; classGrade: string; email: string; password: string; bio?: string; avatar?: string; isAdmin?: boolean };

function getAccounts(): StoredAccount[] {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? "[]"); } catch { return []; }
}

function registerWithServer(u: { email: string; name: string; classGrade: string; avatar?: string }) {
  fetch(`${window.location.origin}/api/chat/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(u),
  }).catch(() => {});
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"); } catch { return null; }
  });

  function login(email: string, password: string): { ok: boolean; error?: string } {
    const accounts = getAccounts();
    const match = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password);
    if (!match) return { ok: false, error: "Incorrect email or password." };
    const u: User = { name: match.name, email: match.email, classGrade: match.classGrade, bio: match.bio, isAdmin: match.isAdmin };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
    registerWithServer({ email: u.email, name: u.name, classGrade: u.classGrade });
    return { ok: true };
  }

  function signup(name: string, classGrade: string, email: string, password: string): { ok: boolean; error?: string } {
    const accounts = getAccounts();
    if (accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "An account with this email already exists." };
    }
    const newAccount: StoredAccount = { name, classGrade, email, password };
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, newAccount]));
    const u: User = { name, email, classGrade };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
    registerWithServer({ email, name, classGrade });
    return { ok: true };
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }

  function updateProfile(data: Partial<User>): { ok: boolean; error?: string } {
    if (!user) return { ok: false, error: "Not logged in." };
    const accounts = getAccounts();
    const idx = accounts.findIndex((a) => a.email.toLowerCase() === user.email.toLowerCase());
    if (idx === -1) return { ok: false, error: "Account not found." };
    const updated: StoredAccount = {
      ...accounts[idx],
      name: data.name ?? accounts[idx].name,
      classGrade: data.classGrade ?? accounts[idx].classGrade,
      bio: data.bio ?? accounts[idx].bio,
      ...(data.avatar !== undefined ? { avatar: data.avatar } : {}),
    };
    accounts[idx] = updated;
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    const newUser: User = { ...user, ...data };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setUser(newUser);
    if (data.name || data.classGrade || data.avatar !== undefined) {
      registerWithServer({ email: newUser.email, name: newUser.name, classGrade: newUser.classGrade, avatar: newUser.avatar });
    }
    return { ok: true };
  }

  function updatePassword(current: string, next: string): { ok: boolean; error?: string } {
    if (!user) return { ok: false, error: "Not logged in." };
    const accounts = getAccounts();
    const idx = accounts.findIndex((a) => a.email.toLowerCase() === user.email.toLowerCase());
    if (idx === -1) return { ok: false, error: "Account not found." };
    if (accounts[idx].password !== current) return { ok: false, error: "Current password is incorrect." };
    if (next.length < 6) return { ok: false, error: "New password must be at least 6 characters." };
    accounts[idx] = { ...accounts[idx], password: next };
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    return { ok: true };
  }

  function allAccounts(): StoredAccount[] {
    return getAccounts();
  }

  function switchAccount(email: string, password: string): { ok: boolean; error?: string } {
    return login(email, password);
  }

  function deleteAccount(email: string): { ok: boolean; error?: string } {
    const accounts = getAccounts();
    const idx = accounts.findIndex((a) => a.email.toLowerCase() === email.toLowerCase());
    if (idx === -1) return { ok: false, error: "Account not found." };
    const filtered = accounts.filter((_, i) => i !== idx);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(filtered));
    if (user?.email.toLowerCase() === email.toLowerCase()) {
      localStorage.removeItem(STORAGE_KEY);
      setUser(null);
    }
    return { ok: true };
  }

  function grantAdmin(email: string): { ok: boolean; error?: string } {
    const accounts = getAccounts();
    const idx = accounts.findIndex((a) => a.email.toLowerCase() === email.toLowerCase());
    if (idx === -1) return { ok: false, error: "Account not found." };
    accounts[idx] = { ...accounts[idx], isAdmin: true };
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    if (user?.email.toLowerCase() === email.toLowerCase()) {
      const updated = { ...user, isAdmin: true };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setUser(updated);
    }
    return { ok: true };
  }

  function revokeAdmin(email: string): { ok: boolean; error?: string } {
    const accounts = getAccounts();
    const idx = accounts.findIndex((a) => a.email.toLowerCase() === email.toLowerCase());
    if (idx === -1) return { ok: false, error: "Account not found." };
    accounts[idx] = { ...accounts[idx], isAdmin: false };
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    if (user?.email.toLowerCase() === email.toLowerCase()) {
      const updated = { ...user, isAdmin: false };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setUser(updated);
    }
    return { ok: true };
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateProfile, updatePassword, allAccounts, switchAccount, deleteAccount, grantAdmin, revokeAdmin, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
