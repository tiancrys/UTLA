import { MOCK_ADMIN, MOCK_STUDENT, MOCK_TEACHER } from "../mocks/mockUsers";
import type { User } from "../types/user";
export const DEMO_PASSWORD = "Utla2026!";
export const DEMO_ACCOUNTS = [MOCK_STUDENT, MOCK_TEACHER, MOCK_ADMIN];
type Account = {
  user: User;
  salt: string;
  hash: string;
};
const KEY = "utla_demo_accounts_v1";
export const readAccounts = (): Account[] => {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
};
async function digest(password: string, salt: string) {
  const data = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(salt + password),
  );
  return Array.from(new Uint8Array(data))
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
}
export async function authenticate(
  email: string,
  password: string,
): Promise<User | null> {
  const normalized = email.trim().toLowerCase();
  const seed = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === normalized);
  if (seed) return password === DEMO_PASSWORD ? seed : null;
  const account = readAccounts().find((a) => a.user.email === normalized);
  return account && (await digest(password, account.salt)) === account.hash
    ? account.user
    : null;
}
export async function createDemoAccount(
  profile: Omit<User, "id" | "studentId" | "role" | "status">,
  password: string,
): Promise<User> {
  const accounts = readAccounts();
  const email = profile.email.trim().toLowerCase();
  if (
    [...DEMO_ACCOUNTS, ...accounts.map((a) => a.user)].some(
      (a) => a.email.toLowerCase() === email,
    )
  )
    throw new Error("EMAIL_EXISTS");
  const used = new Set([...accounts.map((a) => a.user.studentId), "77321113"]);
  let number = 77320001;
  while (used.has(String(number))) number++;
  const user: User = {
    ...profile,
    email,
    id: crypto.randomUUID(),
    studentId: String(number),
    role: "STUDENT",
    status: "Activo",
  };
  const salt = crypto.randomUUID();
  accounts.push({ user, salt, hash: await digest(password, salt) });
  // Local preview only. This verifier is not a substitute for server authentication.
  localStorage.setItem(KEY, JSON.stringify(accounts));
  return user;
}
