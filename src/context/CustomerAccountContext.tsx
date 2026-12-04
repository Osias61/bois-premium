import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import {
  clearCustomerCookie,
  readCustomerCookie,
  writeCustomerCookie,
  type CustomerCookieAccount,
} from "@/lib/customerCookie";

export const isClerkConfigured = Boolean(
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim(),
);

interface CustomerAccountContextValue {
  account: CustomerCookieAccount | null;
  isConnected: boolean;
  isLoading: boolean;
  isClerkReady: boolean;
  isSupabaseReady: boolean;
  connectWithCookie: (fullName: string, email: string) => void;
  signUpWithSupabase: (
    fullName: string,
    email: string,
    password: string,
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  signInWithSupabase: (email: string, password: string) => Promise<void>;
  attachOrderToAccount: (orderNumber: string, email?: string, fullName?: string) => void;
  detachOrderFromAccount: (orderNumber: string) => void;
  disconnect: () => Promise<void>;
}

const CustomerAccountContext = createContext<CustomerAccountContextValue | null>(null);

export function CustomerAccountProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<CustomerCookieAccount | null>(() =>
    readCustomerCookie(),
  );
  const [isLoading, setIsLoading] = useState(true);

  // Synchronise avec une éventuelle session Supabase client existante (sans table client dédiée)
  useEffect(() => {
    let mounted = true;
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const user = data.session?.user;
      if (user?.email) {
        const existingCookie = readCustomerCookie();
        const synced: CustomerCookieAccount = {
          email: user.email.toLowerCase(),
          fullName:
            (user.user_metadata?.full_name as string | undefined) ||
            existingCookie?.fullName ||
            "",
          authProvider: "supabase",
          attachedOrderNumbers: existingCookie?.attachedOrderNumbers ?? [],
          updatedAt: new Date().toISOString(),
        };
        writeCustomerCookie(synced);
        setAccount(synced);
      }
      setIsLoading(false);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const connectWithCookie = useCallback((fullName: string, email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = readCustomerCookie();
    const next: CustomerCookieAccount = {
      email: cleanEmail,
      fullName: fullName.trim() || existing?.fullName || "",
      authProvider: "cookie",
      attachedOrderNumbers:
        existing && existing.email === cleanEmail ? existing.attachedOrderNumbers : [],
      updatedAt: new Date().toISOString(),
    };
    writeCustomerCookie(next);
    setAccount(next);
  }, []);

  const signUpWithSupabase = useCallback(
    async (fullName: string, email: string, password: string) => {
      if (!supabase) {
        throw new Error("Supabase n'est pas configuré sur cet environnement.");
      }

      const cleanEmail = email.trim().toLowerCase();
      const cleanName = fullName.trim();

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
        },
      });

      if (error) {
        throw new Error(error.message || "Impossible de créer le compte pour le moment.");
      }

      const existing = readCustomerCookie();
      const next: CustomerCookieAccount = {
        email: cleanEmail,
        fullName: cleanName,
        authProvider: "supabase",
        attachedOrderNumbers:
          existing && existing.email === cleanEmail ? existing.attachedOrderNumbers : [],
        updatedAt: new Date().toISOString(),
      };
      writeCustomerCookie(next);
      setAccount(next);

      return { needsEmailConfirmation: !data.session };
    },
    [],
  );

  const signInWithSupabase = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      throw new Error("Supabase n'est pas configuré sur cet environnement.");
    }

    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      throw new Error("E-mail ou mot de passe incorrect.");
    }

    const existing = readCustomerCookie();
    const next: CustomerCookieAccount = {
      email: (data.user.email ?? cleanEmail).toLowerCase(),
      fullName:
        (data.user.user_metadata?.full_name as string | undefined) ||
        existing?.fullName ||
        "",
      authProvider: "supabase",
      attachedOrderNumbers:
        existing && existing.email === cleanEmail ? existing.attachedOrderNumbers : [],
      updatedAt: new Date().toISOString(),
    };
    writeCustomerCookie(next);
    setAccount(next);
  }, []);

  const attachOrderToAccount = useCallback(
    (orderNumber: string, email?: string, fullName?: string) => {
      const cleanOrder = orderNumber.trim().toUpperCase();
      if (!cleanOrder) return;

      setAccount((prev) => {
        const targetEmail = (email ?? prev?.email ?? "").trim().toLowerCase();
        if (!targetEmail) return prev;

        const next: CustomerCookieAccount = {
          email: targetEmail,
          fullName: (fullName ?? prev?.fullName ?? "").trim(),
          authProvider: prev?.authProvider ?? "cookie",
          attachedOrderNumbers: Array.from(
            new Set([cleanOrder, ...(prev?.attachedOrderNumbers ?? [])]),
          ),
          updatedAt: new Date().toISOString(),
        };
        writeCustomerCookie(next);
        return next;
      });
    },
    [],
  );

  const detachOrderFromAccount = useCallback((orderNumber: string) => {
    const cleanOrder = orderNumber.trim().toUpperCase();
    setAccount((prev) => {
      if (!prev) return null;
      const next: CustomerCookieAccount = {
        ...prev,
        attachedOrderNumbers: prev.attachedOrderNumbers.filter((n) => n !== cleanOrder),
        updatedAt: new Date().toISOString(),
      };
      writeCustomerCookie(next);
      return next;
    });
  }, []);

  const disconnect = useCallback(async () => {
    clearCustomerCookie();
    setAccount(null);
    if (supabase && account?.authProvider === "supabase") {
      await supabase.auth.signOut().catch(() => {});
    }
  }, [account?.authProvider]);

  return (
    <CustomerAccountContext.Provider
      value={{
        account,
        isConnected: Boolean(account?.email),
        isLoading,
        isClerkReady: isClerkConfigured,
        isSupabaseReady: isSupabaseConfigured,
        connectWithCookie,
        signUpWithSupabase,
        signInWithSupabase,
        attachOrderToAccount,
        detachOrderFromAccount,
        disconnect,
      }}
    >
      {children}
    </CustomerAccountContext.Provider>
  );
}

export function useCustomerAccount() {
  const ctx = useContext(CustomerAccountContext);
  if (!ctx) {
    throw new Error(
      "useCustomerAccount doit être utilisé dans CustomerAccountProvider",
    );
  }
  return ctx;
}
