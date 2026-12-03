import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Flame, Lock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormField, Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";

export function AdminLoginPage() {
  const { isAdmin, isDemoMode, signIn, signInDemo } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Veuillez saisir votre email et votre mot de passe.");
      return;
    }

    setIsSubmitting(true);
    try {
      await signIn(email, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Connexion impossible. Vérifiez vos identifiants.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoAccess = () => {
    signInDemo();
    navigate("/admin", { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à la boutique
        </Link>

        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Flame className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Administration Bois Premium
              </h1>
              <p className="text-xs text-muted-foreground">
                Gestion du catalogue Excel et des commandes clients
              </p>
            </div>
          </div>

          {isDemoMode ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Mode aperçu local actif</p>
                    <p className="mt-1 text-xs leading-relaxed">
                      Les variables Supabase (<code>.env.local</code>) ne sont pas encore renseignées.
                      Vous pouvez tester l&apos;interface admin en local dès maintenant ou connecter
                      votre projet Supabase via <code>SUPABASE_SETUP.md</code>.
                    </p>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                onClick={handleDemoAccess}
                className="w-full"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Entrer dans l&apos;espace admin (Aperçu local)
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/40 bg-red-50 p-3 text-sm font-medium text-destructive"
                >
                  {error}
                </div>
              )}

              <FormField id="admin-email" label="Email administrateur" required>
                <Input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@bois-premium.fr"
                />
              </FormField>

              <FormField id="admin-password" label="Mot de passe" required>
                <div className="relative">
                  <Input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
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
                isLoading={isSubmitting}
                className="w-full"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Se connecter
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
