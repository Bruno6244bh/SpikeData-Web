import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAuthMe, logoutUser, type AuthUser } from "@/api/auth";

export type AuthModalTab = "login" | "register";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  needsNickname: boolean;
  isAuthModalOpen: boolean;
  authModalTab: AuthModalTab;
  oauthError: string | null;
  openAuthModal: (tab?: AuthModalTab) => void;
  closeAuthModal: () => void;
  clearOAuthError: () => void;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>("login");
  const [oauthError, setOauthError] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: fetchAuthMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const setupNickname = params.get("setup_nickname");
    const authError = params.get("auth_error");
    if (!setupNickname && !authError) return;

    if (authError) {
      setOauthError(authError);
      setAuthModalTab("login");
      setIsAuthModalOpen(true);
    }

    params.delete("setup_nickname");
    params.delete("auth_error");
    const nextSearch = params.toString();
    const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
    window.history.replaceState({}, document.title, cleanUrl);

    if (setupNickname) {
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    }
  }, [queryClient]);

  const user = data?.authenticated ? data.user : null;
  const isAuthenticated = Boolean(user);
  const needsNickname = Boolean(user?.needsNickname);

  const openAuthModal = (tab: AuthModalTab = "login") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    if (needsNickname) return;
    setIsAuthModalOpen(false);
    setOauthError(null);
  };

  const clearOAuthError = () => setOauthError(null);

  const refreshAuth = async () => {
    await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      queryClient.setQueryData(["auth", "me"], { authenticated: false, user: null });
      setIsAuthModalOpen(false);
      setOauthError(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        needsNickname,
        isAuthModalOpen,
        authModalTab,
        oauthError,
        openAuthModal,
        closeAuthModal,
        clearOAuthError,
        refreshAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
