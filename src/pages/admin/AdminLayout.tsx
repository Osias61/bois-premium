import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  Database,
  ExternalLink,
  LogOut,
  Mail,
  Package,
  Phone,
  Send,
  ShoppingCart,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { isLoading, isAdmin, userEmail, isDemoMode, signOut } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm font-medium text-muted-foreground">
          Vérification de votre session administrateur...
        </p>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const navItems = [
    { to: "/admin", label: "Produits & Excel", icon: Package },
    { to: "/admin/commandes", label: "Commandes", icon: ShoppingCart },
    { to: "/admin/emails", label: "Emails générés", icon: Mail },
    { to: "/admin/contact", label: "Coordonnées", icon: Phone },
    { to: "/admin/mail-client", label: "Mail client", icon: Send },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header Admin */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="flex items-center gap-2.5 font-serif text-lg font-bold">
              <BrandLogo size="sm" />
              Bois Premium <span className="font-sans text-xs font-medium text-muted-foreground">Admin</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {userEmail && (
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {userEmail}
              </span>
            )}
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-semibold hover:bg-muted"
            >
              Voir la boutique
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Button type="button" variant="outline" size="sm" onClick={() => signOut()}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Déconnexion
            </Button>
          </div>
        </div>

        {/* Navigation onglets */}
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap transition-colors sm:gap-2 sm:px-4 sm:py-3 sm:text-sm",
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Bannière état base de données */}
      {isDemoMode ? (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-medium">
              <Database className="h-4 w-4 text-amber-700" aria-hidden="true" />
              Mode Aperçu Local (données enregistrées dans votre navigateur). Configurez{" "}
              <code>.env.local</code> avec votre projet Supabase pour passer en base réelle.
            </span>
          </div>
        </div>
      ) : null}

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
