import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Cookie,
  Eye,
  EyeOff,
  Hash,
  KeyRound,
  LogOut,
  Mail,
  Package,
  PlusCircle,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/StateFeedback";
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { useToast } from "@/context/ToastContext";
import { trackCustomerOrder } from "@/services/shopService";
import { cn } from "@/lib/utils";

type AuthTab = "cookie" | "supabase";
type SupabaseMode = "login" | "signup";

export function AccountPage() {
  const {
    account,
    isConnected,
    isClerkReady,
    isSupabaseReady,
    connectWithCookie,
    signUpWithSupabase,
    signInWithSupabase,
    attachOrderToAccount,
    detachOrderFromAccount,
    disconnect,
  } = useCustomerAccount();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AuthTab>("cookie");
  const [supabaseMode, setSupabaseMode] = useState<SupabaseMode>("login");

  // Champs création / connexion compte
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Champs rattachement commande
  const [orderToAttach, setOrderToAttach] = useState("");
  const [orderEmail, setOrderEmail] = useState("");
  const [isAttaching, setIsAttaching] = useState(false);
  const [attachError, setAttachError] = useState<string | null>(null);

  const handleCookieConnect = (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);

    if (fullName.trim().length < 2) {
      setAuthError("Veuillez saisir votre nom ou prénom.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setAuthError("Veuillez saisir une adresse e-mail valide.");
      return;
    }

    connectWithCookie(fullName, email);
    showToast("Compte activé dans votre navigateur (cookie).");
  };

  const handleSupabaseAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);

    if (supabaseMode === "signup" && fullName.trim().length < 2) {
      setAuthError("Veuillez saisir votre nom complet.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setAuthError("Veuillez saisir une adresse e-mail valide.");
      return;
    }
    if (password.length < 6) {
      setAuthError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setIsSubmittingAuth(true);
    try {
      if (supabaseMode === "signup") {
        const { needsEmailConfirmation } = await signUpWithSupabase(
          fullName,
          email,
          password,
        );
        if (needsEmailConfirmation) {
          setAuthInfo(
            "Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse, votre cookie local est déjà prêt pour rattacher vos commandes.",
          );
        }
        showToast("Compte client créé et connecté !");
      } else {
        await signInWithSupabase(email, password);
        showToast("Connexion réussie !");
      }
      setPassword("");
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Impossible de vous connecter.",
      );
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleAttachOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!account) return;
    setAttachError(null);

    const targetEmail = (orderEmail || account.email).trim();
    if (!orderToAttach.trim()) {
      setAttachError("Saisissez votre numéro de commande (ex. BP-20261204-A1B2C).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setAttachError("Saisissez une adresse e-mail valide.");
      return;
    }

    setIsAttaching(true);
    try {
      const found = await trackCustomerOrder(orderToAttach, targetEmail);
      if (!found) {
        setAttachError(
          "Aucune commande trouvée avec ce numéro et cet e-mail. Vérifiez les informations saisies.",
        );
        return;
      }

      attachOrderToAccount(found.orderNumber, targetEmail, account.fullName);
      setOrderToAttach("");
      showToast(`Commande ${found.orderNumber} rattachée à votre compte.`);
    } catch (err) {
      setAttachError(
        err instanceof Error
          ? err.message
          : "Impossible de vérifier cette commande pour le moment.",
      );
    } finally {
      setIsAttaching(false);
    }
  };

  return (
    <SiteLayout>
      <SeoHead
        title="Mon compte client | Bois Premium"
        description="Consultez vos commandes enregistrées par cookie ou connexion client."
        canonicalPath="/compte"
        noIndex
      />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <Card className="overflow-hidden rounded-2xl border-border shadow-xl">
          {/* En-tête boisé */}
          <div className="flex items-center justify-between bg-wood px-6 py-4 text-wood-foreground">
            <div className="flex items-center gap-2.5">
              <User className="h-5 w-5 text-amber-200" aria-hidden="true" />
              <h1 className="font-serif text-lg font-bold tracking-tight sm:text-xl">
                Espace Compte Client
              </h1>
            </div>
            <Link
              to="/"
              aria-label="Fermer et retourner à la boutique"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="bg-background px-6 py-8 sm:px-10 sm:py-10">
            {!isConnected ? (
              <div className="mx-auto max-w-xl">
                <div className="text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-wood text-amber-200 shadow-sm">
                    <UserPlus className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-serif text-2xl font-bold text-foreground sm:text-3xl">
                    Créer ou connecter un compte
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Facultatif : vous pouvez commander librement sans compte. Ce compte
                    conserve un simple <strong>cookie</strong> dans votre navigateur pour
                    retrouver et suivre vos commandes plus vite.
                  </p>
                </div>

                {/* Onglets Cookie rapide vs Supabase Auth */}
                <div
                  role="tablist"
                  aria-label="Méthode de connexion client"
                  className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-border bg-secondary/45 p-1.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "cookie"}
                    onClick={() => {
                      setTab("cookie");
                      setAuthError(null);
                    }}
                    className={cn(
                      "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition-all sm:text-sm",
                      tab === "cookie"
                        ? "bg-card text-wood shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Cookie className="h-4 w-4 text-primary" aria-hidden="true" />
                    Compte rapide (Cookie)
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "supabase"}
                    onClick={() => {
                      setTab("supabase");
                      setAuthError(null);
                    }}
                    className={cn(
                      "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition-all sm:text-sm",
                      tab === "supabase"
                        ? "bg-card text-wood shadow-xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <KeyRound className="h-4 w-4 text-accent" aria-hidden="true" />
                    Avec mot de passe
                  </button>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-destructive/40 bg-red-50 p-3.5 text-sm font-medium text-destructive"
                  >
                    {authError}
                  </div>
                )}

                {authInfo && (
                  <div
                    role="status"
                    className="mt-5 rounded-xl border border-accent/30 bg-accent/10 p-3.5 text-sm text-foreground"
                  >
                    {authInfo}
                  </div>
                )}

                {tab === "cookie" ? (
                  <form onSubmit={handleCookieConnect} noValidate className="mt-6 space-y-4">
                    <FormField
                      id="cookie-name"
                      label="Nom ou prénom"
                      required
                      hint="Mémorisé uniquement dans votre navigateur via cookie (aucune base de données client)."
                    >
                      <Input
                        id="cookie-name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ex : Jean Dupont"
                      />
                    </FormField>

                    <FormField
                      id="cookie-email"
                      label="Adresse e-mail"
                      required
                      hint="Utilisée pour retrouver vos commandes passées ou à venir."
                    >
                      <Input
                        id="cookie-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="vous@exemple.com"
                      />
                    </FormField>

                    <Button type="submit" size="lg" className="w-full">
                      Activer mon compte (Cookie)
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </form>
                ) : (
                  <div className="mt-6 space-y-4">
                    {!isSupabaseReady && (
                      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                        Supabase Auth n&apos;est pas détecté en mode local. Utilisez
                        l&apos;onglet <strong>Compte rapide (Cookie)</strong> ou connectez
                        Supabase.
                      </div>
                    )}

                    <div className="flex gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setSupabaseMode("login")}
                        className={cn(
                          "rounded-full px-3.5 py-1.5 font-bold transition-colors",
                          supabaseMode === "login"
                            ? "bg-wood text-wood-foreground"
                            : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        Se connecter
                      </button>
                      <button
                        type="button"
                        onClick={() => setSupabaseMode("signup")}
                        className={cn(
                          "rounded-full px-3.5 py-1.5 font-bold transition-colors",
                          supabaseMode === "signup"
                            ? "bg-wood text-wood-foreground"
                            : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        Créer un compte
                      </button>
                    </div>

                    <form onSubmit={handleSupabaseAuth} noValidate className="space-y-4">
                      {supabaseMode === "signup" && (
                        <FormField id="sb-name" label="Nom complet" required>
                          <Input
                            id="sb-name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Jean Dupont"
                          />
                        </FormField>
                      )}

                      <FormField id="sb-email" label="Adresse e-mail" required>
                        <Input
                          id="sb-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="vous@exemple.com"
                        />
                      </FormField>

                      <FormField
                        id="sb-password"
                        label="Mot de passe"
                        required
                        hint="Au moins 6 caractères (chiffré par Supabase Auth)."
                      >
                        <div className="relative">
                          <Input
                            id="sb-password"
                            type={showPassword ? "text" : "password"}
                            autoComplete={
                              supabaseMode === "signup"
                                ? "new-password"
                                : "current-password"
                            }
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="pr-11"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? "Masquer le mot de passe"
                                : "Afficher le mot de passe"
                            }
                            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:text-foreground"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </FormField>

                      <Button
                        type="submit"
                        size="lg"
                        isLoading={isSubmittingAuth}
                        disabled={!isSupabaseReady}
                        className="w-full"
                      >
                        {supabaseMode === "signup"
                          ? "Créer mon compte client"
                          : "Me connecter"}
                      </Button>
                    </form>
                  </div>
                )}

                <div className="mt-7 rounded-xl border border-border bg-secondary/40 p-4 text-xs leading-relaxed text-muted-foreground">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-foreground">
                        Authentification Clerk prête ({isClerkReady ? "activée" : "en attente de clé"})
                      </p>
                      <p className="mt-0.5">
                        Le bouton Compte est déjà en place pour accueillir{" "}
                        <strong>Clerk</strong> dès que vous ajouterez{" "}
                        <code>VITE_CLERK_PUBLISHABLE_KEY</code>. En attendant, votre cookie
                        et Supabase Auth fonctionnent immédiatement.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Vue compte connecté */
              <div className="space-y-8">
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-serif text-xl font-bold text-foreground">
                          {account?.fullName || "Client Bois Premium"}
                        </h2>
                        <Badge variant="success">
                          {account?.authProvider === "supabase"
                            ? "Connecté (Supabase + Cookie)"
                            : "Connecté (Cookie)"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{account?.email}</p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await disconnect();
                      showToast("Vous êtes déconnecté (cookie supprimé).");
                    }}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Déconnexion
                  </Button>
                </div>

                {/* Rattacher une commande au compte */}
                <div className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-foreground">
                    <PlusCircle className="h-5 w-5 text-primary" aria-hidden="true" />
                    Rattacher une commande à mon compte
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Saisissez le numéro de commande reçu après votre achat (commençant par{" "}
                    <code>BP</code>) ainsi que votre e-mail pour l&apos;associer à votre
                    compte et la suivre en un clic.
                  </p>

                  <form onSubmit={handleAttachOrder} noValidate className="mt-4 space-y-4">
                    {attachError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-destructive/40 bg-red-50 p-3 text-xs font-medium text-destructive"
                      >
                        {attachError}
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField id="attach-number" label="Numéro de commande" required>
                        <div className="relative">
                          <Hash
                            className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-primary"
                            aria-hidden="true"
                          />
                          <Input
                            id="attach-number"
                            value={orderToAttach}
                            onChange={(e) => setOrderToAttach(e.target.value)}
                            placeholder="Ex : BP-20261204-A1B2C"
                            className="pl-9"
                          />
                        </div>
                      </FormField>

                      <FormField
                        id="attach-email"
                        label="Adresse e-mail utilisée"
                        required
                      >
                        <div className="relative">
                          <Mail
                            className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-primary"
                            aria-hidden="true"
                          />
                          <Input
                            id="attach-email"
                            type="email"
                            value={orderEmail || account?.email || ""}
                            onChange={(e) => setOrderEmail(e.target.value)}
                            placeholder="vous@exemple.com"
                            className="pl-9"
                          />
                        </div>
                      </FormField>
                    </div>

                    <Button type="submit" isLoading={isAttaching}>
                      Rattacher cette commande
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </form>
                </div>

                {/* Liste des commandes rattachées */}
                <div>
                  <h3 className="mb-3 font-serif text-lg font-bold text-foreground">
                    Mes commandes rattachées ({account?.attachedOrderNumbers.length ?? 0})
                  </h3>

                  {!account || account.attachedOrderNumbers.length === 0 ? (
                    <EmptyState
                      icon={<Package className="h-6 w-6" aria-hidden="true" />}
                      title="Aucune commande rattachée pour le moment"
                      description="Passez une commande librement depuis le catalogue ou renseignez votre numéro BP ci-dessus pour la suivre ici en 1 clic."
                      action={
                        <Link
                          to="/"
                          className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground btn-glow"
                        >
                          Voir le catalogue
                        </Link>
                      }
                    />
                  ) : (
                    <div className="space-y-3">
                      {account.attachedOrderNumbers.map((num) => (
                        <div
                          key={num}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-wood">
                              <Package className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="font-mono text-sm font-bold text-foreground">
                                {num}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Rattachée à {account.email}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/suivi-commande?order=${encodeURIComponent(num)}&email=${encodeURIComponent(account.email)}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground btn-glow"
                            >
                              Suivre cette commande
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                detachOrderFromAccount(num);
                                showToast("Commande retirée de votre liste locale.");
                              }}
                              aria-label={`Retirer ${num} de la liste`}
                              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </SiteLayout>
  );
}
