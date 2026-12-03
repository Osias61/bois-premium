import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

const DEMO_ADMIN_SESSION_KEY = "bois_premium_demo_admin_v1";

interface AuthContextValue {
  isLoading: boolean;
  isAdmin: boolean;
  userEmail: string | null;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const isDemoMode = !isSupabaseConfigured;

  const verifyAdminRole = useCallback(async (userId: string, email: string | null) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    if (!error && data?.role === "admin") {
      setIsAdmin(true);
      setUserEmail(email);
    } else {
      setIsAdmin(false);
      setUserEmail(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured || !supabase) {
      const hasDemoSession = localStorage.getItem(DEMO_ADMIN_SESSION_KEY) === "1";
      setIsAdmin(hasDemoSession);
      setUserEmail(hasDemoSession ? "admin@bois-premium.fr (Aperçu local)" : null);
      setIsLoading(false);
      return;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const user = data.session?.user;
      if (user) {
        await verifyAdminRole(user.id, user.email ?? null);
      } else {
        setIsAdmin(false);
        setUserEmail(null);
      }
      if (mounted) setIsLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;
        const user = session?.user;
        if (user) {
          await verifyAdminRole(user.id, user.email ?? null);
        } else {
          setIsAdmin(false);
          setUserEmail(null);
        }
        setIsLoading(false);
      },
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [verifyAdminRole]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      throw new Error("Supabase n'est pas encore configuré.");
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      throw new Error("Identifiants incorrects. Vérifiez votre email et mot de passe.");
    }

    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (roleError || roleData?.role !== "admin") {
      await supabase.auth.signOut();
      throw new Error(
        "Ce compte ne dispose pas des droits administrateur sur la table user_roles.",
      );
    }

    setIsAdmin(true);
    setUserEmail(data.user.email ?? null);
  }, []);

  const signInDemo = useCallback(() => {
    localStorage.setItem(DEMO_ADMIN_SESSION_KEY, "1");
    setIsAdmin(true);
    setUserEmail("admin@bois-premium.fr (Aperçu local)");
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem(DEMO_ADMIN_SESSION_KEY);
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsAdmin(false);
    setUserEmail(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        isAdmin,
        userEmail,
        isDemoMode,
        signIn,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth doit être utilisé dans AuthProvider");
  }
  return ctx;
}
