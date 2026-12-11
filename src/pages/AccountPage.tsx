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
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import type { SupportedLanguage } from "@/i18n/translations";
import { trackCustomerOrder } from "@/services/shopService";
import { cn } from "@/lib/utils";

type AuthTab = "cookie" | "supabase";
type SupabaseMode = "login" | "signup";

const ACCOUNT_UI: Record<
  SupportedLanguage,
  {
    seoTitle: string;
    seoDesc: string;
    headerTitle: string;
    closeAria: string;
    heroTitle: string;
    heroDesc: string;
    tabAria: string;
    tabCookie: string;
    tabPassword: string;
    errShortName: string;
    errFullName: string;
    errEmail: string;
    errPasswordLength: string;
    errAuthGeneric: string;
    toastCookieActive: string;
    toastSignupSuccess: string;
    signupEmailConfirm: string;
    toastLoginSuccess: string;
    errOrderNumber: string;
    errAttachNotFound: string;
    errAttachGeneric: string;
    toastOrderAttachedPrefix: string;
    labelShortName: string;
    hintCookie: string;
    placeholderName: string;
    labelEmail: string;
    hintEmail: string;
    placeholderEmail: string;
    btnActivateCookie: string;
    supabaseLocalWarning: string;
    btnLoginTab: string;
    btnSignupTab: string;
    labelFullName: string;
    labelPassword: string;
    hintPassword: string;
    hidePasswordAria: string;
    showPasswordAria: string;
    btnCreateAccount: string;
    btnSignIn: string;
    clerkTitle: string;
    clerkActive: string;
    clerkPending: string;
    clerkDesc: string;
    defaultCustomerName: string;
    badgeSupabase: string;
    badgeCookie: string;
    btnLogout: string;
    toastLogout: string;
    attachTitle: string;
    attachDesc: string;
    labelOrderNumber: string;
    placeholderOrder: string;
    labelUsedEmail: string;
    btnAttachOrder: string;
    myOrdersTitle: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    attachedToPrefix: string;
    btnTrackOrder: string;
    toastOrderRemoved: string;
    removeAriaPrefix: string;
  }
> = {
  fr: {
    seoTitle: "Mon compte client | Bois Premium",
    seoDesc: "Consultez vos commandes enregistrées par cookie ou connexion client.",
    headerTitle: "Espace Compte Client",
    closeAria: "Fermer et retourner à la boutique",
    heroTitle: "Créer ou connecter un compte",
    heroDesc:
      "Facultatif : vous pouvez commander librement sans compte. Ce compte conserve un simple cookie dans votre navigateur pour retrouver et suivre vos commandes plus vite.",
    tabAria: "Méthode de connexion client",
    tabCookie: "Compte rapide (Cookie)",
    tabPassword: "Avec mot de passe",
    errShortName: "Veuillez saisir votre nom ou prénom.",
    errFullName: "Veuillez saisir votre nom complet.",
    errEmail: "Veuillez saisir une adresse e-mail valide.",
    errPasswordLength: "Le mot de passe doit contenir au moins 6 caractères.",
    errAuthGeneric: "Impossible de vous connecter.",
    toastCookieActive: "Compte activé dans votre navigateur (cookie).",
    toastSignupSuccess: "Compte client créé et connecté !",
    signupEmailConfirm:
      "Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse, votre cookie local est déjà prêt pour rattacher vos commandes.",
    toastLoginSuccess: "Connexion réussie !",
    errOrderNumber: "Saisissez votre numéro de commande (ex. BP-20261204-A1B2C).",
    errAttachNotFound:
      "Aucune commande trouvée avec ce numéro et cet e-mail. Vérifiez les informations saisies.",
    errAttachGeneric: "Impossible de vérifier cette commande pour le moment.",
    toastOrderAttachedPrefix: "Commande rattachée à votre compte :",
    labelShortName: "Nom ou prénom",
    hintCookie: "Mémorisé uniquement dans votre navigateur via cookie (aucune base client requise).",
    placeholderName: "Ex : Jean Dupont",
    labelEmail: "Adresse e-mail",
    hintEmail: "Utilisée pour retrouver vos commandes passées ou à venir.",
    placeholderEmail: "vous@exemple.com",
    btnActivateCookie: "Activer mon compte (Cookie)",
    supabaseLocalWarning:
      "Supabase Auth n'est pas détecté en mode local. Utilisez l'onglet Compte rapide (Cookie) ou connectez Supabase.",
    btnLoginTab: "Se connecter",
    btnSignupTab: "Créer un compte",
    labelFullName: "Nom complet",
    labelPassword: "Mot de passe",
    hintPassword: "Au moins 6 caractères (chiffré par Supabase Auth).",
    hidePasswordAria: "Masquer le mot de passe",
    showPasswordAria: "Afficher le mot de passe",
    btnCreateAccount: "Créer mon compte client",
    btnSignIn: "Me connecter",
    clerkTitle: "Authentification sécurisée",
    clerkActive: "activée",
    clerkPending: "prête",
    clerkDesc:
      "Votre compte navigateur (cookie) et Supabase Auth restent disponibles à tout moment pour retrouver vos commandes BP.",
    defaultCustomerName: "Client Bois Premium",
    badgeSupabase: "Connecté (Supabase + Cookie)",
    badgeCookie: "Connecté (Cookie)",
    btnLogout: "Déconnexion",
    toastLogout: "Vous êtes déconnecté (cookie supprimé).",
    attachTitle: "Rattacher une commande à mon compte",
    attachDesc:
      "Saisissez le numéro de commande reçu après votre achat (commençant par BP) ainsi que votre e-mail pour l'associer à votre compte et la suivre en un clic.",
    labelOrderNumber: "Numéro de commande",
    placeholderOrder: "Ex : BP-20261204-A1B2C",
    labelUsedEmail: "Adresse e-mail utilisée",
    btnAttachOrder: "Rattacher cette commande",
    myOrdersTitle: "Mes commandes rattachées",
    emptyTitle: "Aucune commande rattachée pour le moment",
    emptyDesc:
      "Passez une commande librement depuis le catalogue ou renseignez votre numéro BP ci-dessus pour la suivre ici en 1 clic.",
    emptyCta: "Voir le catalogue",
    attachedToPrefix: "Rattachée à",
    btnTrackOrder: "Suivre cette commande",
    toastOrderRemoved: "Commande retirée de votre liste locale.",
    removeAriaPrefix: "Retirer de la liste :",
  },
  de: {
    seoTitle: "Mein Kundenkonto | Bois Premium",
    seoDesc: "Verwalten Sie Ihre Bestellungen per Cookie-Konto oder Kunden-Login.",
    headerTitle: "Kundenkonto",
    closeAria: "Schließen und zurück zum Shop",
    heroTitle: "Konto erstellen oder anmelden",
    heroDesc:
      "Optional: Sie können jederzeit auch ohne Konto bestellen. Dieses Konto speichert lediglich einen Cookie in Ihrem Browser, um Ihre Bestellungen schneller wiederzufinden und zu verfolgen.",
    tabAria: "Anmeldemethode",
    tabCookie: "Schnellkonto (Cookie)",
    tabPassword: "Mit Passwort",
    errShortName: "Bitte geben Sie Ihren Vor- oder Nachnamen ein.",
    errFullName: "Bitte geben Sie Ihren vollständigen Namen ein.",
    errEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    errPasswordLength: "Das Passwort muss mindestens 6 Zeichen lang sein.",
    errAuthGeneric: "Anmeldung derzeit nicht möglich.",
    toastCookieActive: "Konto in Ihrem Browser aktiviert (Cookie).",
    toastSignupSuccess: "Kundenkonto erstellt und angemeldet!",
    signupEmailConfirm:
      "Konto erstellt! Prüfen Sie Ihr Postfach zur Bestätigung. Ihr lokaler Cookie ist bereits einsatzbereit.",
    toastLoginSuccess: "Erfolgreich angemeldet!",
    errOrderNumber: "Bitte geben Sie Ihre Bestellnummer ein (z. B. BP-20261204-A1B2C).",
    errAttachNotFound:
      "Keine Bestellung mit dieser Nummer und E-Mail gefunden. Bitte prüfen Sie Ihre Angaben.",
    errAttachGeneric: "Diese Bestellung konnte derzeit nicht überprüft werden.",
    toastOrderAttachedPrefix: "Bestellung mit Ihrem Konto verknüpft:",
    labelShortName: "Vor- oder Nachname",
    hintCookie: "Wird nur lokal per Cookie in Ihrem Browser gespeichert.",
    placeholderName: "Z. B. Max Mustermann",
    labelEmail: "E-Mail-Adresse",
    hintEmail: "Wird zum Auffinden Ihrer bisherigen und zukünftigen Bestellungen genutzt.",
    placeholderEmail: "sie@beispiel.de",
    btnActivateCookie: "Mein Konto aktivieren (Cookie)",
    supabaseLocalWarning:
      "Supabase Auth ist im lokalen Modus nicht aktiv. Nutzen Sie bitte das Schnellkonto (Cookie).",
    btnLoginTab: "Anmelden",
    btnSignupTab: "Konto erstellen",
    labelFullName: "Vollständiger Name",
    labelPassword: "Passwort",
    hintPassword: "Mindestens 6 Zeichen (verschlüsselt über Supabase Auth).",
    hidePasswordAria: "Passwort verbergen",
    showPasswordAria: "Passwort anzeigen",
    btnCreateAccount: "Kundenkonto erstellen",
    btnSignIn: "Anmelden",
    clerkTitle: "Sichere Authentifizierung",
    clerkActive: "aktiv",
    clerkPending: "bereit",
    clerkDesc:
      "Ihr Browser-Konto (Cookie) sowie Supabase Auth ermöglichen Ihnen jederzeit schnellen Zugriff auf Ihre BP-Bestellungen.",
    defaultCustomerName: "Bois Premium Kunde",
    badgeSupabase: "Angemeldet (Supabase + Cookie)",
    badgeCookie: "Angemeldet (Cookie)",
    btnLogout: "Abmelden",
    toastLogout: "Sie wurden abgemeldet (Cookie entfernt).",
    attachTitle: "Bestellung meinem Konto zuordnen",
    attachDesc:
      "Geben Sie Ihre Bestellnummer (beginnend mit BP) sowie Ihre E-Mail-Adresse ein, um die Lieferung mit einem Klick zu verfolgen.",
    labelOrderNumber: "Bestellnummer",
    placeholderOrder: "Z. B. BP-20261204-A1B2C",
    labelUsedEmail: "Verwendete E-Mail-Adresse",
    btnAttachOrder: "Bestellung verknüpfen",
    myOrdersTitle: "Meine verknüpften Bestellungen",
    emptyTitle: "Noch keine Bestellung verknüpft",
    emptyDesc:
      "Bestellen Sie frei im Katalog oder fügen Sie oben Ihre BP-Bestellnummer hinzu, um sie hier direkt zu verfolgen.",
    emptyCta: "Zum Katalog",
    attachedToPrefix: "Verknüpft mit",
    btnTrackOrder: "Bestellung verfolgen",
    toastOrderRemoved: "Bestellung aus Ihrer lokalen Liste entfernt.",
    removeAriaPrefix: "Aus Liste entfernen:",
  },
  nb: {
    seoTitle: "Min kundekonto | Bois Premium",
    seoDesc: "Se dine registrerte bestillinger via informasjonskapsel eller innlogging.",
    headerTitle: "Kundekonto",
    closeAria: "Lukk og tilbake til butikken",
    heroTitle: "Opprett eller logg inn på konto",
    heroDesc:
      "Valgfritt: du kan handle fritt uten konto. Denne kontoen lagrer kun en enkel cookie i nettleseren for å finne og følge ordrene dine raskere.",
    tabAria: "Innloggingsmetode",
    tabCookie: "Rask konto (Cookie)",
    tabPassword: "Med passord",
    errShortName: "Vennligst skriv inn navn eller fornavn.",
    errFullName: "Vennligst skriv inn ditt fulle navn.",
    errEmail: "Vennligst oppgi en gyldig e-postadresse.",
    errPasswordLength: "Passordet må inneholde minst 6 tegn.",
    errAuthGeneric: "Kan ikke logge inn akkurat nå.",
    toastCookieActive: "Konto aktivert i nettleseren din (cookie).",
    toastSignupSuccess: "Kundekonto opprettet og logget inn!",
    signupEmailConfirm:
      "Konto opprettet! Sjekk innboksen din for bekreftelse. Din lokale cookie er allerede klar.",
    toastLoginSuccess: "Innlogging vellykket!",
    errOrderNumber: "Oppgi ordrenummeret ditt (f.eks. BP-20261204-A1B2C).",
    errAttachNotFound:
      "Ingen bestilling funnet med dette ordrenummeret og e-posten. Kontroller opplysningene.",
    errAttachGeneric: "Kan ikke kontrollere denne bestillingen akkurat nå.",
    toastOrderAttachedPrefix: "Bestilling koblet til kontoen din:",
    labelShortName: "Navn eller fornavn",
    hintCookie: "Lagres kun lokalt i nettleseren via cookie.",
    placeholderName: "F.eks. Ola Nordmann",
    labelEmail: "E-postadresse",
    hintEmail: "Brukes for å finne tidligere og kommende bestillinger.",
    placeholderEmail: "deg@eksempel.no",
    btnActivateCookie: "Aktiver min konto (Cookie)",
    supabaseLocalWarning:
      "Supabase Auth er ikke aktiv i lokal modus. Bruk fanen Rask konto (Cookie).",
    btnLoginTab: "Logg inn",
    btnSignupTab: "Opprett konto",
    labelFullName: "Fullt navn",
    labelPassword: "Passord",
    hintPassword: "Minst 6 tegn (kryptert av Supabase Auth).",
    hidePasswordAria: "Skjul passord",
    showPasswordAria: "Vis passord",
    btnCreateAccount: "Opprett min kundekonto",
    btnSignIn: "Logg inn",
    clerkTitle: "Sikker autentisering",
    clerkActive: "aktiv",
    clerkPending: "klar",
    clerkDesc:
      "Din nettleserkonto (cookie) og Supabase Auth gir deg alltid rask tilgang til dine BP-bestillinger.",
    defaultCustomerName: "Bois Premium Kunde",
    badgeSupabase: "Innlogget (Supabase + Cookie)",
    badgeCookie: "Innlogget (Cookie)",
    btnLogout: "Logg ut",
    toastLogout: "Du er logget ut (cookie fjernet).",
    attachTitle: "Koble en bestilling til min konto",
    attachDesc:
      "Skriv inn ordrenummeret fra kjøpet (starter med BP) og e-postadressen din for å følge den med ett klikk.",
    labelOrderNumber: "Ordrenummer",
    placeholderOrder: "F.eks. BP-20261204-A1B2C",
    labelUsedEmail: "Brukt e-postadresse",
    btnAttachOrder: "Koble denne bestillingen",
    myOrdersTitle: "Mine tilkoblede bestillinger",
    emptyTitle: "Ingen tilkoblede bestillinger ennå",
    emptyDesc:
      "Legg inn en bestilling i katalogen eller skriv inn BP-nummeret ditt ovenfor for å følge leveringen her.",
    emptyCta: "Se katalogen",
    attachedToPrefix: "Koblet til",
    btnTrackOrder: "Spor denne bestillingen",
    toastOrderRemoved: "Bestilling fjernet fra din lokale liste.",
    removeAriaPrefix: "Fjern fra liste:",
  },
};

export function AccountPage() {
  const { language } = useLanguage();
  const ui = ACCOUNT_UI[language];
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

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  const [orderToAttach, setOrderToAttach] = useState("");
  const [orderEmail, setOrderEmail] = useState("");
  const [isAttaching, setIsAttaching] = useState(false);
  const [attachError, setAttachError] = useState<string | null>(null);

  const handleCookieConnect = (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);

    if (fullName.trim().length < 2) {
      setAuthError(ui.errShortName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setAuthError(ui.errEmail);
      return;
    }

    connectWithCookie(fullName, email);
    showToast(ui.toastCookieActive);
  };

  const handleSupabaseAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);

    if (supabaseMode === "signup" && fullName.trim().length < 2) {
      setAuthError(ui.errFullName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setAuthError(ui.errEmail);
      return;
    }
    if (password.length < 6) {
      setAuthError(ui.errPasswordLength);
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
          setAuthInfo(ui.signupEmailConfirm);
        }
        showToast(ui.toastSignupSuccess);
      } else {
        await signInWithSupabase(email, password);
        showToast(ui.toastLoginSuccess);
      }
      setPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : ui.errAuthGeneric);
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
      setAttachError(ui.errOrderNumber);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setAttachError(ui.errEmail);
      return;
    }

    setIsAttaching(true);
    try {
      const found = await trackCustomerOrder(orderToAttach, targetEmail);
      if (!found) {
        setAttachError(ui.errAttachNotFound);
        return;
      }

      attachOrderToAccount(found.orderNumber, targetEmail, account.fullName);
      setOrderToAttach("");
      showToast(`${ui.toastOrderAttachedPrefix} ${found.orderNumber}`);
    } catch (err) {
      setAttachError(err instanceof Error ? err.message : ui.errAttachGeneric);
    } finally {
      setIsAttaching(false);
    }
  };

  return (
    <SiteLayout>
      <SeoHead
        title={ui.seoTitle}
        description={ui.seoDesc}
        canonicalPath="/compte"
        noIndex
      />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <Card className="overflow-hidden rounded-2xl border-border shadow-xl">
          <div className="flex items-center justify-between bg-wood px-6 py-4 text-wood-foreground">
            <div className="flex items-center gap-2.5">
              <User className="h-5 w-5 text-amber-200" aria-hidden="true" />
              <h1 className="font-serif text-lg font-bold tracking-tight sm:text-xl">
                {ui.headerTitle}
              </h1>
            </div>
            <Link
              to="/"
              aria-label={ui.closeAria}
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
                    {ui.heroTitle}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">{ui.heroDesc}</p>
                </div>

                <div
                  role="tablist"
                  aria-label={ui.tabAria}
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
                    {ui.tabCookie}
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
                    {ui.tabPassword}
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
                      label={ui.labelShortName}
                      required
                      hint={ui.hintCookie}
                    >
                      <Input
                        id="cookie-name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={ui.placeholderName}
                      />
                    </FormField>

                    <FormField
                      id="cookie-email"
                      label={ui.labelEmail}
                      required
                      hint={ui.hintEmail}
                    >
                      <Input
                        id="cookie-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={ui.placeholderEmail}
                      />
                    </FormField>

                    <Button type="submit" size="lg" className="w-full">
                      {ui.btnActivateCookie}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </form>
                ) : (
                  <div className="mt-6 space-y-4">
                    {!isSupabaseReady && (
                      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                        {ui.supabaseLocalWarning}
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
                        {ui.btnLoginTab}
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
                        {ui.btnSignupTab}
                      </button>
                    </div>

                    <form onSubmit={handleSupabaseAuth} noValidate className="space-y-4">
                      {supabaseMode === "signup" && (
                        <FormField id="sb-name" label={ui.labelFullName} required>
                          <Input
                            id="sb-name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder={ui.placeholderName}
                          />
                        </FormField>
                      )}

                      <FormField id="sb-email" label={ui.labelEmail} required>
                        <Input
                          id="sb-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder={ui.placeholderEmail}
                        />
                      </FormField>

                      <FormField
                        id="sb-password"
                        label={ui.labelPassword}
                        required
                        hint={ui.hintPassword}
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
                              showPassword ? ui.hidePasswordAria : ui.showPasswordAria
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
                        {supabaseMode === "signup" ? ui.btnCreateAccount : ui.btnSignIn}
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
                        {ui.clerkTitle} ({isClerkReady ? ui.clerkActive : ui.clerkPending})
                      </p>
                      <p className="mt-0.5">{ui.clerkDesc}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-serif text-xl font-bold text-foreground">
                          {account?.fullName || ui.defaultCustomerName}
                        </h2>
                        <Badge variant="success">
                          {account?.authProvider === "supabase"
                            ? ui.badgeSupabase
                            : ui.badgeCookie}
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
                      showToast(ui.toastLogout);
                    }}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    {ui.btnLogout}
                  </Button>
                </div>

                <div className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-foreground">
                    <PlusCircle className="h-5 w-5 text-primary" aria-hidden="true" />
                    {ui.attachTitle}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{ui.attachDesc}</p>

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
                      <FormField id="attach-number" label={ui.labelOrderNumber} required>
                        <div className="relative">
                          <Hash
                            className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-primary"
                            aria-hidden="true"
                          />
                          <Input
                            id="attach-number"
                            value={orderToAttach}
                            onChange={(e) => setOrderToAttach(e.target.value)}
                            placeholder={ui.placeholderOrder}
                            className="pl-9"
                          />
                        </div>
                      </FormField>

                      <FormField id="attach-email" label={ui.labelUsedEmail} required>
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
                            placeholder={ui.placeholderEmail}
                            className="pl-9"
                          />
                        </div>
                      </FormField>
                    </div>

                    <Button type="submit" isLoading={isAttaching}>
                      {ui.btnAttachOrder}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </form>
                </div>

                <div>
                  <h3 className="mb-3 font-serif text-lg font-bold text-foreground">
                    {ui.myOrdersTitle} ({account?.attachedOrderNumbers.length ?? 0})
                  </h3>

                  {!account || account.attachedOrderNumbers.length === 0 ? (
                    <EmptyState
                      icon={<Package className="h-6 w-6" aria-hidden="true" />}
                      title={ui.emptyTitle}
                      description={ui.emptyDesc}
                      action={
                        <Link
                          to="/"
                          className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground btn-glow"
                        >
                          {ui.emptyCta}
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
                                {ui.attachedToPrefix} {account.email}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/suivi-commande?order=${encodeURIComponent(num)}&email=${encodeURIComponent(account.email)}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground btn-glow"
                            >
                              {ui.btnTrackOrder}
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                detachOrderFromAccount(num);
                                showToast(ui.toastOrderRemoved);
                              }}
                              aria-label={`${ui.removeAriaPrefix} ${num}`}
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
