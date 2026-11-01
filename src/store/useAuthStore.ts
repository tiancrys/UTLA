import { create } from "zustand";
import type { UserRole, User, AuthState } from "../types/user";
import { MOCK_STUDENT, MOCK_TEACHER, MOCK_ADMIN } from "../mocks/mockUsers";
function restore(): {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
} {
  try {
    const s = JSON.parse(
      sessionStorage.getItem("utla_session_v2") ||
        localStorage.getItem("utla_session_v2") ||
        "null",
    );
    if (s?.user?.id && ["STUDENT", "TEACHER", "ADMIN"].includes(s.user.role))
      return { user: s.user, role: s.user.role, isAuthenticated: true };
  } catch {
    /* Invalid demo session: return to login. */
  }
  return { user: null, role: "STUDENT", isAuthenticated: false };
}
export const useAuthStore = create<AuthState>((set, get) => ({
  ...restore(),
  login: (role, email, profile, remember = true) => {
    const user = profile || {
      ...(role === "ADMIN"
        ? MOCK_ADMIN
        : role === "TEACHER"
          ? MOCK_TEACHER
          : MOCK_STUDENT),
      ...(email ? { email } : {}),
    };
    localStorage.removeItem("utla_session_v2");
    sessionStorage.removeItem("utla_session_v2");
    (remember ? localStorage : sessionStorage).setItem(
      "utla_session_v2",
      JSON.stringify({ user }),
    );
    set({ user, role: user.role, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem("utla_session_v2");
    sessionStorage.removeItem("utla_session_v2");
    localStorage.removeItem("utla_auth_session");
    set({ user: null, role: "STUDENT", isAuthenticated: false });
  },
  switchRole: (role) => {
    const user = get().user;
    if (!user?.allowedRoles?.includes(role)) return;
    const updated = { ...user, role };
    const storage = localStorage.getItem("utla_session_v2")
      ? localStorage
      : sessionStorage;
    storage.setItem("utla_session_v2", JSON.stringify({ user: updated }));
    set({ user: updated, role });
  },
}));
