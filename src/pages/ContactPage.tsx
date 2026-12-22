import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Info,
  Mail,
  MapPin,
  Package,
  Phone,
  Send,
  Truck,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { SeoHead } from "@/components/seo/SeoHead";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, Skeleton } from "@/components/ui/Card";
import { FormField, Input, Textarea } from "@/components/ui/Input";
import { useCookieConsent } from "@/context/CookieConsentContext";
import { useCustomerAccount } from "@/context/CustomerAccountContext";
import { useLanguage } from "@/context/LanguageContext";
import { useToast } from "@/context/ToastContext";
import { trackMetaContact } from "@/lib/metaPixel";
import {
  fetchPublicContactInfo,
  INITIAL_CONTACT_INFO_ITEMS,
  sendContactMessage,
} from "@/services/shopService";
import type { ContactIconType, ContactInfoItem } from "@/types";

interface ContactFormValues {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  orderNumber: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactFormValues, string>>;

const CONTACT_ICON_MAP: Record<ContactIconType, typeof Phone> = {
  phone: Phone,
  email: Mail,
  address: MapPin,
  delivery: Truck,
  hours: Clock,
  other: Info,
};

const CONTACT_EMOJI_MAP: Record<ContactIconType, string> = {
  phone: "📞💬",
  email: "✉️",
  address: "📍",
  delivery: "🚚",
  hours: "🕒",
  other: "ℹ️",
};

export function ContactPage() {
  const { account } = useCustomerAccount();
  const { isMarketingAllowed } = useCookieConsent();
  const { language, t } = useLanguage();
  const { showToast } = useToast();

  const [contactItems, setContactItems] = useState<ContactInfoItem[]>(
    INITIAL_CONTACT_INFO_ITEMS,
  );
  const [loadingInfo, setLoadingInfo] = useState(true);

  const [values, setValues] = useState<ContactFormValues>({
    fullName: account?.fullName ?? "",
    email: account?.email ?? "",
    phone: "",
    subject: "advice",
    orderNumber: "",
    message: "",
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchPublicContactInfo()
      .then((data) => {
        if (mounted && data.length > 0) {
          setContactItems(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingInfo(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (values.fullName.trim().length < 2) {
      next.fullName = t.contact.errName;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      next.email = t.contact.errEmail;
    }
    if (values.message.trim().length < 10) {
      next.message = t.contact.errMessage;
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await sendContactMessage({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: values.subject,
        orderNumber: values.orderNumber.trim(),
        message: values.message.trim(),
      });
      setIsSent(true);
      trackMetaContact(isMarketingAllowed);
      showToast(t.contact.toastSuccess);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : language === "de"
            ? "Ihre Nachricht konnte leider nicht gesendet werden. Prüfen Sie bitte Ihre Verbindung."
            : language === "nb"
              ? "Kunne ikke sende meldingen din. Kontroller tilkoblingen din og prøv igjen."
              : "Nous n’avons pas pu envoyer votre message. Vérifiez votre connexion puis réessayez.";
      setSubmitError(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setValues((prev) => ({
      ...prev,
      orderNumber: "",
      message: "",
    }));
    setIsSent(false);
  };

  return (
    <SiteLayout>
      <SeoHead
        title={`${t.contact.seoTitle} — Bois Premium`}
        description={t.contact.seoDescription}
        canonicalPath="/contact"
      />

      <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 sm:px-6 sm:pt-28 sm:pb-14">
        <div className="max-w-3xl">
          <Badge variant="secondary">{t.contact.eyebrow}</Badge>
          <h1 className="mt-3 font-serif text-3xl font-extrabold tracking-tight text-wood sm:text-4xl">
            {t.contact.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t.contact.subtitle}
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Coordonnées dynamiques éditables depuis l'espace admin */}
          <div className="space-y-4 lg:col-span-5">
            <Card className="p-5 sm:p-6">
              <h2 className="font-serif text-xl font-bold text-wood">
                {t.contact.infoTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t.contact.infoSubtitle}
              </p>

              {loadingInfo && contactItems.length === 0 ? (
                <div className="mt-5 space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : (
                <div className="mt-5 space-y-4 text-sm">
                  {contactItems.map((item) => {
                    const Icon = CONTACT_ICON_MAP[item.iconType] ?? Info;
                    const badgeStyle =
                      item.iconType === "delivery"
                        ? "bg-accent/15 text-accent"
                        : item.iconType === "hours"
                          ? "bg-secondary text-wood"
                          : "bg-primary/10 text-primary";

                    return (
                      <div key={item.id} className="flex items-start gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${badgeStyle}`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-foreground">
                            <span className="mr-1.5" aria-hidden="true">
                              {CONTACT_EMOJI_MAP[item.iconType] ?? "ℹ️"}
                            </span>
                            {item.title}
                          </p>
                          {item.href ? (
                            <a
                              href={item.href}
                              target={item.href.startsWith("http") ? "_blank" : undefined}
                              rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                              className="font-mono font-semibold text-primary hover:underline break-all"
                            >
                              {item.value}
                            </a>
                          ) : (
                            <p className="text-muted-foreground">{item.value}</p>
                          )}
                          {item.subtitle && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card className="bg-secondary/50 p-5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-wood">
                {t.contact.quickLinksTitle}
              </h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                <Link
                  to="/suivi-commande"
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  <Package className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {t.contact.quickTrack}
                </Link>
                <Link
                  to="/faq"
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  <HelpCircle className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {t.contact.quickFaq}
                </Link>
              </div>
            </Card>
          </div>

          {/* Formulaire de contact (envoi direct vers contact@bois-premium.com) */}
          <div className="lg:col-span-7">
            <Card className="p-5 sm:p-8">
              <h2 className="font-serif text-xl font-bold text-wood sm:text-2xl">
                {t.contact.formTitle}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t.contact.formSubtitle}
              </p>

              {isSent ? (
                <div className="mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-6 text-center">
                  <CheckCircle2
                    className="mx-auto h-10 w-10 text-accent"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 font-serif text-xl font-bold text-foreground">
                    {t.contact.sentTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {t.contact.sentDesc}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    className="mt-5"
                  >
                    {t.contact.sendAnother}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-destructive/40 bg-red-50 p-3 text-sm font-medium text-destructive"
                    >
                      {submitError}
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      id="contact-name"
                      label={t.contact.fieldName}
                      required
                      error={errors.fullName}
                    >
                      <Input
                        id="contact-name"
                        value={values.fullName}
                        onChange={(e) => handleChange("fullName", e.target.value)}
                        placeholder={t.contact.placeholderName}
                      />
                    </FormField>

                    <FormField
                      id="contact-email"
                      label={t.contact.fieldEmail}
                      required
                      error={errors.email}
                    >
                      <Input
                        id="contact-email"
                        type="email"
                        value={values.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        placeholder="nom@exemple.fr"
                      />
                    </FormField>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField id="contact-phone" label={t.contact.fieldPhone}>
                      <Input
                        id="contact-phone"
                        type="tel"
                        value={values.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        placeholder="+33 6 12 34 56 78"
                      />
                    </FormField>

                    <FormField id="contact-order" label={t.contact.fieldOrderNumber}>
                      <Input
                        id="contact-order"
                        value={values.orderNumber}
                        onChange={(e) => handleChange("orderNumber", e.target.value)}
                        placeholder="BP-20261209-XXXXX"
                      />
                    </FormField>
                  </div>

                  <FormField id="contact-subject" label={t.contact.fieldSubject} required>
                    <select
                      id="contact-subject"
                      value={values.subject}
                      onChange={(e) => handleChange("subject", e.target.value)}
                      className="flex h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="advice">{t.contact.subjectAdvice}</option>
                      <option value="order">{t.contact.subjectOrder}</option>
                      <option value="quote">{t.contact.subjectQuote}</option>
                      <option value="delivery">{t.contact.subjectDelivery}</option>
                      <option value="other">{t.contact.subjectOther}</option>
                    </select>
                  </FormField>

                  <FormField
                    id="contact-message"
                    label={t.contact.fieldMessage}
                    required
                    error={errors.message}
                  >
                    <Textarea
                      id="contact-message"
                      rows={5}
                      value={values.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      placeholder={t.contact.placeholderMessage}
                    />
                  </FormField>

                  <Button
                    type="submit"
                    size="lg"
                    isLoading={isSubmitting}
                    className="w-full sm:w-auto"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {t.contact.submitBtn}
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
