// Supabase Edge Function pour l'envoi automatique des emails de commande (Resend + réception Zoho Mail)
// Gère :
// 1. Les emails automatiques à la création de commande (récap client dans la langue du client + notification boutique)
// 2. L'envoi manuel des coordonnées bancaires depuis l'espace admin ("Envoyer lien de paiement") selon le template choisi (FR / DE / NB)
// 3. Les messages envoyés depuis la page Contact

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type EmailLang = "fr" | "de" | "nb";

interface OrderItemRow {
  product_name: string;
  quantity: number;
  unit_price_cents: number;
  subtotal_cents: number;
}

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  delivery_postal_code: string;
  delivery_city: string;
  delivery_notes: string | null;
  shipping_cents?: number | null;
  delivery_country_code?: string | null;
  preferred_language?: string | null;
  total_cents: number;
  created_at: string;
}

interface BankCustomField {
  id?: string;
  label: string;
  value: string;
}

interface BankPaymentDetails {
  accountHolder: string;
  iban: string;
  bic: string;
  bankName?: string;
  bankAddress?: string;
  paymentReference?: string;
  customFields?: BankCustomField[];
}

interface EmailCopy {
  htmlLang: string;
  itemsSectionTitle: string;
  colProduct: string;
  colQty: string;
  colPrice: string;
  shippingLabel: string;
  shippingFree: string;
  totalTtcLabel: string;
  recapBadge: string;
  recapSubject: (orderNumber: string) => string;
  recapHeadline: (name: string) => string;
  recapIntro: (name: string, orderNumber: string) => string;
  deliverySectionTitle: string;
  labelClient: string;
  labelPhone: string;
  labelAddress: string;
  labelNote: string;
  nextTitle: string;
  nextStep1: string;
  nextStep2: string;
  nextStep3Free: string;
  nextStep3Paid: (shippingHtml: string) => string;
  ctaTrackOrder: string;
  trackUrl: (orderNumber: string, email: string) => string;
  paymentBadge: string;
  paymentSubject: (orderNumber: string) => string;
  paymentHeadline: (amountHtml: string) => string;
  paymentIntro: (name: string, orderNumber: string) => string;
  bankSectionTitle: string;
  labelAccountHolder: string;
  labelBankName: string;
  labelBankAddress: string;
  labelIban: string;
  labelBic: string;
  labelExactAmount: string;
  labelReference: string;
  paymentInfoBannerFree: (ref: string) => string;
  paymentInfoBannerPaid: (ref: string) => string;
  paymentProofNoteHtml: string;
  paymentProofNoteText: string;
  paymentTextGreeting: (name: string) => string;
  paymentTextVerified: (orderNumber: string, totalText: string) => string;
  paymentTextBankIntro: string;
  paymentTextHolder: string;
  paymentTextBank: string;
  paymentTextBankAddress: string;
  paymentTextAmount: string;
  paymentTextReference: string;
  paymentTextFooterFree: string;
  paymentTextFooterPaid: string;
  paymentTextSignature: string;
}

const EMAIL_COPY: Record<EmailLang, EmailCopy> = {
  fr: {
    htmlLang: "fr",
    itemsSectionTitle: "🪵 Articles commandés",
    colProduct: "Produit",
    colQty: "Quantité",
    colPrice: "Prix",
    shippingLabel: "🚚 Livraison",
    shippingFree: 'Offerte (<span style="white-space:nowrap;">0,00&nbsp;CHF</span>)',
    totalTtcLabel: "Total TTC",
    recapBadge: "🎉 Confirmation de commande",
    recapSubject: (num) => `Confirmation de votre commande ${num} — Bois Premium`,
    recapHeadline: (name) => `Merci ${escapeHtml(name)} !`,
    recapIntro: (name, num) =>
      `Bonjour <strong>${escapeHtml(name)}</strong>, votre commande <strong>${escapeHtml(num)}</strong> est bien enregistrée.`,
    deliverySectionTitle: "📍 Livraison",
    labelClient: "Client",
    labelPhone: "Téléphone",
    labelAddress: "Adresse",
    labelNote: "Note",
    nextTitle: "✨ Et maintenant ?",
    nextStep1: "Vous recevrez les informations de paiement par mail.",
    nextStep2: "Dès réception du règlement, votre palette est préparée.",
    nextStep3Free: "Livraison offerte sous 3 à 5 jours ouvrés.",
    nextStep3Paid: (shipHtml) =>
      `Livraison sous 3 à 5 jours ouvrés (frais de port : ${shipHtml}).`,
    ctaTrackOrder: "Suivre ma commande",
    trackUrl: (num, email) =>
      `https://www.bois-premium.com/suivi-commande?order=${encodeURIComponent(num)}&email=${encodeURIComponent(email)}`,
    paymentBadge: "💳 Informations de paiement",
    paymentSubject: (num) => `Informations de paiement — Commande ${num} (Bois Premium)`,
    paymentHeadline: (amountHtml) => `Règlement — ${amountHtml}`,
    paymentIntro: (name, num) =>
      `Bonjour <strong>${escapeHtml(name)}</strong>, voici les coordonnées bancaires pour régler votre commande <strong>${escapeHtml(num)}</strong> :`,
    bankSectionTitle: "💳 Coordonnées bancaires",
    labelAccountHolder: "Titulaire du compte",
    labelBankName: "Nom de la banque",
    labelBankAddress: "Adresse de la banque",
    labelIban: "IBAN",
    labelBic: "BIC / SWIFT",
    labelExactAmount: "Montant exact à régler",
    labelReference: "Référence à indiquer",
    paymentInfoBannerFree: (ref) =>
      `ℹ️ Indiquez la référence <strong>${escapeHtml(ref)}</strong> lors du virement. Livraison offerte sous 3 à 5 jours ouvrés dès réception.`,
    paymentInfoBannerPaid: (ref) =>
      `ℹ️ Indiquez la référence <strong>${escapeHtml(ref)}</strong> lors du virement. Livraison sous 3 à 5 jours ouvrés dès réception.`,
    paymentProofNoteHtml:
      '<strong>NB :</strong> Après avoir effectué le virement, veuillez envoyer la capture d&#39;écran ou la confirmation de la transaction par e-mail à <a href="mailto:contact@bois-premium.com" style="color:#9a4d12;font-weight:700;text-decoration:none;">contact@bois-premium.com</a> afin que nous puissions valider votre paiement rapidement.',
    paymentProofNoteText:
      "NB : Après avoir effectué le virement, veuillez envoyer la capture d'écran ou la confirmation de la transaction par e-mail à contact@bois-premium.com afin que nous puissions valider votre paiement rapidement.",
    paymentTextGreeting: (name) => `Bonjour ${name},`,
    paymentTextVerified: (num, total) =>
      `Votre commande ${num} (${total}) a bien été vérifiée par notre équipe Bois Premium.`,
    paymentTextBankIntro:
      "Voici les coordonnées bancaires pour effectuer le règlement par virement :",
    paymentTextHolder: "Titulaire du compte",
    paymentTextBank: "Banque",
    paymentTextBankAddress: "Adresse de la banque",
    paymentTextAmount: "Montant exact",
    paymentTextReference: "Référence à indiquer",
    paymentTextFooterFree:
      "Dès réception du règlement, votre palette est préparée et filmée (livraison offerte sous 3 à 5 jours ouvrés).",
    paymentTextFooterPaid:
      "Dès réception du règlement, votre palette est préparée et filmée (livraison sous 3 à 5 jours ouvrés).",
    paymentTextSignature: "L'équipe Bois Premium — contact@bois-premium.com",
  },
  de: {
    htmlLang: "de",
    itemsSectionTitle: "🪵 Bestellte Artikel",
    colProduct: "Produkt",
    colQty: "Menge",
    colPrice: "Preis",
    shippingLabel: "🚚 Lieferung",
    shippingFree: 'Kostenlos (<span style="white-space:nowrap;">0,00&nbsp;CHF</span>)',
    totalTtcLabel: "Gesamtbetrag inkl. MwSt.",
    recapBadge: "🎉 Bestellbestätigung",
    recapSubject: (num) => `Bestellbestätigung ${num} — Bois Premium`,
    recapHeadline: (name) => `Vielen Dank, ${escapeHtml(name)}!`,
    recapIntro: (name, num) =>
      `Hallo <strong>${escapeHtml(name)}</strong>, Ihre Bestellung <strong>${escapeHtml(num)}</strong> wurde erfolgreich erfasst.`,
    deliverySectionTitle: "📍 Lieferadresse",
    labelClient: "Kunde",
    labelPhone: "Telefon",
    labelAddress: "Adresse",
    labelNote: "Hinweis",
    nextTitle: "✨ Wie geht es weiter?",
    nextStep1: "Sie erhalten die Zahlungsinformationen in Kürze per E-Mail.",
    nextStep2: "Nach Zahlungseingang wird Ihre Palette sorgfältig verpackt.",
    nextStep3Free: "Kostenlose Lieferung in 3–5 Werktagen.",
    nextStep3Paid: (shipHtml) => `Lieferung in 3–5 Werktagen (Versandkosten: ${shipHtml}).`,
    ctaTrackOrder: "Bestellung verfolgen",
    trackUrl: (num, email) =>
      `https://www.bois-premium.com/de/suivi-commande?order=${encodeURIComponent(num)}&email=${encodeURIComponent(email)}`,
    paymentBadge: "💳 Zahlungsinformationen",
    paymentSubject: (num) => `Zahlungsinformationen — Bestellung ${num} (Bois Premium)`,
    paymentHeadline: (amountHtml) => `Überweisung — ${amountHtml}`,
    paymentIntro: (name, num) =>
      `Hallo <strong>${escapeHtml(name)}</strong>, hier sind unsere Bankdaten zur Begleichung Ihrer Bestellung <strong>${escapeHtml(num)}</strong>:`,
    bankSectionTitle: "💳 Bankverbindung",
    labelAccountHolder: "Kontoinhaber",
    labelBankName: "Name der Bank",
    labelBankAddress: "Adresse der Bank",
    labelIban: "IBAN",
    labelBic: "BIC / SWIFT",
    labelExactAmount: "Exakter Zahlungsbetrag",
    labelReference: "Verwendungszweck",
    paymentInfoBannerFree: (ref) =>
      `ℹ️ Bitte geben Sie bei der Überweisung den Verwendungszweck <strong>${escapeHtml(ref)}</strong> an. Kostenlose Lieferung in 3–5 Werktagen nach Zahlungseingang.`,
    paymentInfoBannerPaid: (ref) =>
      `ℹ️ Bitte geben Sie bei der Überweisung den Verwendungszweck <strong>${escapeHtml(ref)}</strong> an. Lieferung in 3–5 Werktagen nach Zahlungseingang.`,
    paymentProofNoteHtml:
      '<strong>NB:</strong> Bitte senden Sie uns nach der Überweisung einen Screenshot oder die Zahlungsbestätigung per E-Mail an <a href="mailto:contact@bois-premium.com" style="color:#9a4d12;font-weight:700;text-decoration:none;">contact@bois-premium.com</a>, damit wir Ihren Zahlungseingang schnell bestätigen können.',
    paymentProofNoteText:
      "NB: Bitte senden Sie uns nach der Überweisung einen Screenshot oder die Zahlungsbestätigung per E-Mail an contact@bois-premium.com, damit wir Ihren Zahlungseingang schnell bestätigen können.",
    paymentTextGreeting: (name) => `Hallo ${name},`,
    paymentTextVerified: (num, total) =>
      `Ihre Bestellung ${num} (${total}) wurde von unserem Bois Premium Team geprüft.`,
    paymentTextBankIntro:
      "Hier sind unsere Bankdaten für Ihre Überweisung:",
    paymentTextHolder: "Kontoinhaber",
    paymentTextBank: "Bank",
    paymentTextBankAddress: "Adresse der Bank",
    paymentTextAmount: "Exakter Betrag",
    paymentTextReference: "Verwendungszweck",
    paymentTextFooterFree:
      "Nach Zahlungseingang wird Ihre Palette vorbereitet und foliert (kostenlose Lieferung in 3–5 Werktagen).",
    paymentTextFooterPaid:
      "Nach Zahlungseingang wird Ihre Palette vorbereitet und foliert (Lieferung in 3–5 Werktagen).",
    paymentTextSignature: "Ihr Bois Premium Team — contact@bois-premium.com",
  },
  nb: {
    htmlLang: "nb",
    itemsSectionTitle: "🪵 Bestilte varer",
    colProduct: "Produkt",
    colQty: "Antall",
    colPrice: "Pris",
    shippingLabel: "🚚 Levering",
    shippingFree: 'Gratis (<span style="white-space:nowrap;">0,00&nbsp;CHF</span>)',
    totalTtcLabel: "Totalt inkl. mva",
    recapBadge: "🎉 Ordrebekreftelse",
    recapSubject: (num) => `Ordrebekreftelse ${num} — Bois Premium`,
    recapHeadline: (name) => `Takk, ${escapeHtml(name)}!`,
    recapIntro: (name, num) =>
      `Hei <strong>${escapeHtml(name)}</strong>, bestillingen din <strong>${escapeHtml(num)}</strong> er registrert.`,
    deliverySectionTitle: "📍 Levering",
    labelClient: "Kunde",
    labelPhone: "Telefon",
    labelAddress: "Adresse",
    labelNote: "Kommentar",
    nextTitle: "✨ Hva skjer nå?",
    nextStep1: "Du mottar betalingsinformasjonen på e-post innen kort tid.",
    nextStep2: "Så snart betalingen er registrert, pakkes pallen din.",
    nextStep3Free: "Gratis levering på 3–5 virkedager.",
    nextStep3Paid: (shipHtml) => `Levering på 3–5 virkedager (frakt: ${shipHtml}).`,
    ctaTrackOrder: "Spor bestillingen",
    trackUrl: (num, email) =>
      `https://www.bois-premium.com/nb/suivi-commande?order=${encodeURIComponent(num)}&email=${encodeURIComponent(email)}`,
    paymentBadge: "💳 Betalingsinformasjon",
    paymentSubject: (num) => `Betalingsinformasjon — Bestilling ${num} (Bois Premium)`,
    paymentHeadline: (amountHtml) => `Betaling — ${amountHtml}`,
    paymentIntro: (name, num) =>
      `Hei <strong>${escapeHtml(name)}</strong>, her er bankopplysningene for å betale bestillingen din <strong>${escapeHtml(num)}</strong>:`,
    bankSectionTitle: "💳 Bankopplysninger",
    labelAccountHolder: "Kontoinnehaver",
    labelBankName: "Banknavn",
    labelBankAddress: "Bankadresse",
    labelIban: "IBAN",
    labelBic: "BIC / SWIFT",
    labelExactAmount: "Nøyaktig beløp å betale",
    labelReference: "Betalingsreferanse",
    paymentInfoBannerFree: (ref) =>
      `ℹ️ Oppgi referansen <strong>${escapeHtml(ref)}</strong> ved bankoverføring. Gratis levering på 3–5 virkedager etter mottatt betaling.`,
    paymentInfoBannerPaid: (ref) =>
      `ℹ️ Oppgi referansen <strong>${escapeHtml(ref)}</strong> ved bankoverføring. Levering på 3–5 virkedager etter mottatt betaling.`,
    paymentProofNoteHtml:
      '<strong>NB:</strong> Etter at overføringen er gjennomført, vennligst send skjermbilde eller bekreftelse på transaksjonen på e-post til <a href="mailto:contact@bois-premium.com" style="color:#9a4d12;font-weight:700;text-decoration:none;">contact@bois-premium.com</a> slik at vi raskt kan bekrefte betalingen din.',
    paymentProofNoteText:
      "NB: Etter at overføringen er gjennomført, vennligst send skjermbilde eller bekreftelse på transaksjonen på e-post til contact@bois-premium.com slik at vi raskt kan bekrefte betalingen din.",
    paymentTextGreeting: (name) => `Hei ${name},`,
    paymentTextVerified: (num, total) =>
      `Bestillingen din ${num} (${total}) er kontrollert av vårt Bois Premium-team.`,
    paymentTextBankIntro:
      "Her er bankopplysningene for å gjennomføre overføringen:",
    paymentTextHolder: "Kontoinnehaver",
    paymentTextBank: "Bank",
    paymentTextBankAddress: "Bankadresse",
    paymentTextAmount: "Nøyaktig beløp",
    paymentTextReference: "Referanse",
    paymentTextFooterFree:
      "Så snart betalingen er mottatt, pakkes pallen og sendes (gratis levering på 3–5 virkedager).",
    paymentTextFooterPaid:
      "Så snart betalingen er mottatt, pakkes pallen og sendes (levering på 3–5 virkedager).",
    paymentTextSignature: "Bois Premium-teamet — contact@bois-premium.com",
  },
};

function normalizeLang(value: unknown): EmailLang | null {
  if (typeof value !== "string") return null;
  const clean = value.trim().toLowerCase();
  if (clean === "de") return "de";
  if (clean === "nb" || clean === "no" || clean === "nn") return "nb";
  if (clean === "fr") return "fr";
  return null;
}

function resolveOrderLang(order: OrderRow | null, payloadLang?: unknown): EmailLang {
  const fromPayload = normalizeLang(payloadLang);
  if (fromPayload) return fromPayload;
  const fromOrder = normalizeLang(order?.preferred_language);
  if (fromOrder) return fromOrder;
  const country = (order?.delivery_country_code ?? "").trim().toUpperCase();
  if (country === "DE" || country === "AT") return "de";
  if (country === "NO") return "nb";
  return "fr";
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatEur(cents: number): string {
  return `${(cents / 100).toFixed(2).replace(".", ",")}\u00A0CHF`;
}

function formatEurHtml(cents: number): string {
  return `<span style="white-space:nowrap;">${(cents / 100).toFixed(2).replace(".", ",")}&nbsp;CHF</span>`;
}

function buildItemsTableHtml(
  items: OrderItemRow[],
  shippingCents: number,
  totalCents: number,
  copy: EmailCopy,
): string {
  const itemCards = items
    .map(
      (item, idx) => `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:${idx % 2 === 0 ? "#ffffff" : "#fcfaf7"};border:1px solid #e5dacd;border-radius:12px;overflow:hidden;border-collapse:separate;margin-bottom:12px;">
        <tbody>
          <tr>
            <td align="left" style="padding:12px 16px;border-bottom:1px solid #efe7dc;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
                ${escapeHtml(copy.colProduct)}
              </div>
              <div style="font-size:16px;font-weight:700;color:#2b1e18;line-height:1.4;word-break:break-word;">
                ${escapeHtml(item.product_name)}
              </div>
            </td>
          </tr>
          <tr>
            <td align="left" style="padding:12px 16px;border-bottom:1px solid #efe7dc;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
                ${escapeHtml(copy.colQty)}
              </div>
              <div style="font-size:16px;font-weight:700;color:#2b1e18;line-height:1.4;">
                ${item.quantity}
              </div>
            </td>
          </tr>
          <tr>
            <td align="left" style="padding:12px 16px;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
                ${escapeHtml(copy.colPrice)}
              </div>
              <div style="font-size:17px;font-weight:800;color:#2b1e18;line-height:1.4;white-space:nowrap;">
                ${formatEurHtml(item.subtotal_cents)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>`,
    )
    .join("");

  const shippingValueHtml =
    shippingCents > 0
      ? `<span style="color:#2b1e18;font-weight:800;">${formatEurHtml(shippingCents)}</span>`
      : copy.shippingFree;

  return `
    <div style="margin:18px 0;">
      <div style="font-size:13px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#8a4f1b;margin-bottom:8px;text-align:left;">
        ${escapeHtml(copy.itemsSectionTitle)}
      </div>
      ${itemCards}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#faf6f1;border:1px solid #e5dacd;border-radius:12px;overflow:hidden;border-collapse:separate;">
        <tbody>
          <tr>
            <td align="left" style="padding:12px 16px;border-bottom:1px solid #e5dacd;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
                ${escapeHtml(copy.shippingLabel)}
              </div>
              <div style="font-size:15px;font-weight:800;color:${shippingCents > 0 ? "#2b1e18" : "#15803d"};">
                ${shippingValueHtml}
              </div>
            </td>
          </tr>
          <tr style="background:#f5ede3;">
            <td align="left" style="padding:14px 16px;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#6e5648;margin-bottom:4px;">
                ${escapeHtml(copy.totalTtcLabel)}
              </div>
              <div style="font-size:21px;font-weight:800;color:#9a4d12;white-space:nowrap;">
                ${formatEurHtml(totalCents)}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>`;
}

function buildInfoTableHtml(
  title: string,
  rows: { label: string; value: string }[],
): string {
  const rowsHtml = rows
    .map(
      (r) => `
      <tr>
        <td align="left" style="padding:10px 14px;border-bottom:1px solid #efe7dc;font-size:13px;font-weight:700;color:#786458;width:36%;vertical-align:top;">
          ${escapeHtml(r.label)}
        </td>
        <td align="left" style="padding:10px 14px;border-bottom:1px solid #efe7dc;font-size:15px;font-weight:700;color:#2b1e18;vertical-align:top;word-break:break-word;">
          ${escapeHtml(r.value)}
        </td>
      </tr>`,
    )
    .join("");

  return `
    <div style="margin:18px 0;">
      <div style="font-size:13px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#8a4f1b;margin-bottom:8px;text-align:left;">
        ${escapeHtml(title)}
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#fcfaf7;border:1px solid #e5dacd;border-radius:12px;overflow:hidden;border-collapse:separate;">
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>`;
}

function buildStackedBankTableHtml(
  title: string,
  rows: { label: string; valueHtml: string }[],
): string {
  const rowsHtml = rows
    .map(
      (r, idx) => `
      <tr style="background:${idx % 2 === 0 ? "#ffffff" : "#fcfaf7"};">
        <td align="left" style="padding:12px 16px;${idx < rows.length - 1 ? "border-bottom:1px solid #efe7dc;" : ""}">
          <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
            ${escapeHtml(r.label)}
          </div>
          <div style="font-size:16px;font-weight:700;color:#2b1e18;line-height:1.4;word-break:break-word;">
            ${r.valueHtml}
          </div>
        </td>
      </tr>`,
    )
    .join("");

  return `
    <div style="margin:18px 0;">
      <div style="font-size:13px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#8a4f1b;margin-bottom:8px;text-align:left;">
        ${escapeHtml(title)}
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#ffffff;border:1px solid #e5dacd;border-radius:12px;overflow:hidden;border-collapse:separate;">
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>`;
}

function wrapEmailShell(params: {
  htmlLang?: string;
  subject: string;
  badge: string;
  headlineHtml: string;
  orderNumber?: string;
  contentHtml: string;
  ctaUrl: string;
  ctaLabel: string;
}): string {
  return `<!DOCTYPE html>
<html lang="${params.htmlLang ?? "fr"}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light only" />
    <meta name="supported-color-schemes" content="light only" />
    <title>${escapeHtml(params.subject)}</title>
    <style>
      :root { color-scheme: light only; supported-color-schemes: light only; }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:#f4ede5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#f4ede5;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e4d8ca;">
            <tr>
              <td align="center" style="background-color:#faf6f1;padding:28px 24px;text-align:center;border-bottom:2px solid #e5dacd;">
                <img src="https://www.bois-premium.com/logo-bois-premium.png" alt="Bois Premium" width="54" height="54" style="display:block;margin:0 auto 12px auto;border-radius:12px;border:1px solid #d9c7b4;" />
                <div style="font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#9a4d12;margin-bottom:4px;">
                  ${escapeHtml(params.badge)}
                </div>
                <div style="font-size:25px;font-weight:700;color:#2b1e18;font-family:Georgia,'Times New Roman',serif;">
                  Bois Premium
                </div>
                ${
                  params.orderNumber
                    ? `<div style="margin-top:12px;">
                        <span style="display:inline-block;background:#f5ede3;border:1px solid #d9c7b4;border-radius:999px;padding:6px 14px;font-family:monospace;font-size:13px;font-weight:800;color:#2b1e18;">
                          ${escapeHtml(params.orderNumber)}
                        </span>
                      </div>`
                    : ""
                }
                ${
                  params.headlineHtml
                    ? `<div style="margin-top:14px;font-size:20px;font-weight:800;color:#2b1e18;line-height:1.35;">
                        ${params.headlineHtml}
                      </div>`
                    : ""
                }
              </td>
            </tr>

            <tr>
              <td align="left" style="padding:26px 24px;text-align:left;background-color:#ffffff;">
                ${params.contentHtml}
                <div style="margin-top:24px;text-align:center;">
                  <a href="${params.ctaUrl}" style="display:inline-block;background:#b45309;color:#ffffff;text-decoration:none;font-weight:800;font-size:15px;padding:14px 28px;border-radius:999px;">
                    ${escapeHtml(params.ctaLabel)}
                  </a>
                </div>
              </td>
            </tr>

            <tr>
              <td align="center" style="background:#faf6f1;padding:18px 24px;border-top:1px solid #e5dacd;text-align:center;font-size:13px;line-height:1.6;color:#5a4a41;">
                <strong style="color:#2b1e18;">Bois Premium</strong><br />
                <a href="https://www.bois-premium.com" style="color:#9a4d12;text-decoration:none;font-weight:700;">www.bois-premium.com</a>
                &nbsp;•&nbsp;
                <a href="mailto:contact@bois-premium.com" style="color:#9a4d12;text-decoration:none;font-weight:700;">contact@bois-premium.com</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildCustomerRecapHtml(
  order: OrderRow,
  items: OrderItemRow[],
  lang: EmailLang,
): { html: string; subject: string } {
  const copy = EMAIL_COPY[lang];
  const shippingCents = Number(order.shipping_cents ?? 0);
  const subject = copy.recapSubject(order.order_number);

  const deliveryRows = [
    { label: copy.labelClient, value: order.customer_name },
    { label: copy.labelPhone, value: order.customer_phone },
    {
      label: copy.labelAddress,
      value: `${order.delivery_address}, ${order.delivery_postal_code} ${order.delivery_city}`,
    },
  ];
  if (order.delivery_notes?.trim()) {
    deliveryRows.push({ label: copy.labelNote, value: order.delivery_notes.trim() });
  }

  const step3Line =
    shippingCents > 0
      ? copy.nextStep3Paid(formatEurHtml(shippingCents))
      : copy.nextStep3Free;

  const contentHtml = `
    <p style="margin:0 0 12px 0;font-size:16px;line-height:1.55;color:#2c211c;">
      ${copy.recapIntro(order.customer_name, order.order_number)}
    </p>
    ${buildItemsTableHtml(items, shippingCents, order.total_cents, copy)}
    ${buildInfoTableHtml(copy.deliverySectionTitle, deliveryRows)}
    <div style="margin-top:18px;background:#faf5ef;border:1px solid #eadcc9;border-radius:12px;padding:16px 18px;">
      <div style="font-size:15px;font-weight:800;color:#2b1e18;margin-bottom:8px;">
        ${escapeHtml(copy.nextTitle)}
      </div>
      <div style="font-size:14px;line-height:1.7;color:#4e3e36;">
        📩 <strong>1.</strong> ${escapeHtml(copy.nextStep1)}<br />
        🪵 <strong>2.</strong> ${escapeHtml(copy.nextStep2)}<br />
        🚚 <strong>3.</strong> ${step3Line}
      </div>
    </div>`;

  const html = wrapEmailShell({
    htmlLang: copy.htmlLang,
    subject,
    badge: copy.recapBadge,
    headlineHtml: copy.recapHeadline(order.customer_name),
    orderNumber: order.order_number,
    contentHtml,
    ctaUrl: copy.trackUrl(order.order_number, order.customer_email),
    ctaLabel: copy.ctaTrackOrder,
  });

  return { html, subject };
}

function buildAdminNotificationHtml(
  order: OrderRow,
  items: OrderItemRow[],
  subject: string,
  customerLang: EmailLang,
): string {
  const shippingCents = Number(order.shipping_cents ?? 0);
  const langLabel =
    customerLang === "de"
      ? "🇩🇪 Allemand (DE)"
      : customerLang === "nb"
        ? "🇳🇴 Norvégien (NO)"
        : "🇫🇷 Français (FR)";

  const clientRows = [
    { label: "Langue client", value: langLabel },
    { label: "Pays code", value: (order.delivery_country_code ?? "CH").toUpperCase() },
    { label: "Client", value: order.customer_name },
    { label: "Email client", value: order.customer_email },
    { label: "Téléphone", value: order.customer_phone },
    {
      label: "Adresse",
      value: `${order.delivery_address}, ${order.delivery_postal_code} ${order.delivery_city}`,
    },
    {
      label: "Note client",
      value: order.delivery_notes?.trim() || "Aucune",
    },
  ];

  const contentHtml = `
    <div style="background:#fef3c7;border:1px solid #f59e0b;border-radius:12px;padding:14px 16px;margin-bottom:16px;font-size:15px;line-height:1.5;color:#78350f;">
      <strong>À faire :</strong> envoyez les informations de paiement à <strong>${escapeHtml(order.customer_email)}</strong> depuis l'admin (template recommandé : <strong>${langLabel}</strong>).
    </div>
    ${buildInfoTableHtml("👤 Client & Livraison", clientRows)}
    ${buildItemsTableHtml(items, shippingCents, order.total_cents, EMAIL_COPY.fr)}`;

  return wrapEmailShell({
    htmlLang: "fr",
    subject,
    badge: "🔔 Nouvelle commande",
    headlineHtml: `${escapeHtml(order.customer_name)} — ${formatEurHtml(order.total_cents)}`,
    orderNumber: order.order_number,
    contentHtml,
    ctaUrl: "https://www.bois-premium.com/admin/commandes",
    ctaLabel: "Envoyer le lien de paiement",
  });
}

function buildPaymentInstructionsHtml(
  order: OrderRow,
  items: OrderItemRow[],
  bank: BankPaymentDetails,
  lang: EmailLang,
): { html: string; text: string; subject: string } {
  const copy = EMAIL_COPY[lang];
  const shippingCents = Number(order.shipping_cents ?? 0);
  const trimmedRef = bank.paymentReference?.trim() ?? "";
  const bannerReference = trimmedRef || order.order_number;
  const subject = copy.paymentSubject(order.order_number);

  const bankRows: Array<{ label: string; valueHtml: string }> = [];
  const textBankLines: string[] = [];

  if (bank.accountHolder?.trim()) {
    const val = bank.accountHolder.trim();
    bankRows.push({ label: copy.labelAccountHolder, valueHtml: escapeHtml(val) });
    textBankLines.push(`- ${copy.paymentTextHolder} : ${val}`);
  }
  if (bank.iban?.trim()) {
    const val = bank.iban.trim();
    bankRows.push({
      label: copy.labelIban,
      valueHtml: `<span style="font-family:monospace;">${escapeHtml(val)}</span>`,
    });
    textBankLines.push(`- IBAN : ${val}`);
  }
  if (bank.bic?.trim()) {
    const val = bank.bic.trim();
    bankRows.push({
      label: copy.labelBic,
      valueHtml: `<span style="font-family:monospace;">${escapeHtml(val)}</span>`,
    });
    textBankLines.push(`- BIC / SWIFT : ${val}`);
  }
  if (bank.bankName?.trim()) {
    const val = bank.bankName.trim();
    bankRows.push({ label: copy.labelBankName, valueHtml: escapeHtml(val) });
    textBankLines.push(`- ${copy.paymentTextBank} : ${val}`);
  }
  if (bank.bankAddress?.trim()) {
    const val = bank.bankAddress.trim();
    bankRows.push({ label: copy.labelBankAddress, valueHtml: escapeHtml(val) });
    textBankLines.push(`- ${copy.paymentTextBankAddress} : ${val}`);
  }

  bankRows.push({
    label: copy.labelExactAmount,
    valueHtml: `<span style="color:#9a4d12;font-size:18px;font-weight:800;">${formatEurHtml(order.total_cents)}</span>`,
  });
  textBankLines.push(`- ${copy.paymentTextAmount} : ${formatEur(order.total_cents)}`);

  if (trimmedRef) {
    bankRows.push({
      label: copy.labelReference,
      valueHtml: `<span style="font-family:monospace;">${escapeHtml(trimmedRef)}</span>`,
    });
    textBankLines.push(`- ${copy.paymentTextReference} : ${trimmedRef}`);
  }

  if (Array.isArray(bank.customFields)) {
    for (const field of bank.customFields) {
      const label = String(field?.label ?? "").trim();
      const value = String(field?.value ?? "").trim();
      if (!label || !value) continue;
      bankRows.push({
        label,
        valueHtml: escapeHtml(value),
      });
      textBankLines.push(`- ${label} : ${value}`);
    }
  }

  const bannerHtml =
    shippingCents > 0
      ? copy.paymentInfoBannerPaid(bannerReference)
      : copy.paymentInfoBannerFree(bannerReference);

  const contentHtml = `
    <p style="margin:0 0 12px 0;font-size:16px;line-height:1.55;color:#2c211c;">
      ${copy.paymentIntro(order.customer_name, order.order_number)}
    </p>
    <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:13px 16px;margin:0 0 14px 0;font-size:14px;line-height:1.55;color:#78350f;">
      ${copy.paymentProofNoteHtml}
    </div>
    ${buildStackedBankTableHtml(copy.bankSectionTitle, bankRows)}
    <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:13px 16px;margin:14px 0;font-size:14px;line-height:1.55;color:#065f46;">
      ${bannerHtml}
    </div>
    ${buildItemsTableHtml(items, shippingCents, order.total_cents, copy)}`;

  const html = wrapEmailShell({
    htmlLang: copy.htmlLang,
    subject,
    badge: copy.paymentBadge,
    headlineHtml: copy.paymentHeadline(formatEurHtml(order.total_cents)),
    orderNumber: order.order_number,
    contentHtml,
    ctaUrl: copy.trackUrl(order.order_number, order.customer_email),
    ctaLabel: copy.ctaTrackOrder,
  });

  const text = [
    copy.paymentTextGreeting(order.customer_name),
    "",
    copy.paymentTextVerified(order.order_number, formatEur(order.total_cents)),
    "",
    copy.paymentProofNoteText,
    "",
    copy.paymentTextBankIntro,
    "",
    ...textBankLines,
    "",
    shippingCents > 0 ? copy.paymentTextFooterPaid : copy.paymentTextFooterFree,
    "",
    copy.paymentTextSignature,
  ].join("\n");

  return { html, text, subject };
}

function buildCustomClientEmailHtml(params: {
  orderNumber?: string;
  subject: string;
  message: string;
  lang: EmailLang;
  replyEmail: string;
}): { html: string; text: string } {
  const orderRef = (params.orderNumber ?? "").trim();
  const messageHtml = escapeHtml(params.message.trim()).replaceAll("\n", "<br />");

  const localized = {
    fr: {
      badge: "✉️ Message Bois Premium",
      replyBanner:
        "💬 Vous pouvez répondre directement à cet e-mail pour échanger avec notre équipe Bois Premium.",
      ctaLabel: "Répondre par e-mail",
      signature: "Cordialement,\nL'équipe Bois Premium\nwww.bois-premium.com",
    },
    de: {
      badge: "✉️ Nachricht von Bois Premium",
      replyBanner:
        "💬 Sie können direkt auf diese E-Mail antworten, um mit unserem Bois Premium-Team zu sprechen.",
      ctaLabel: "Per E-Mail antworten",
      signature: "Mit freundlichen Grüßen,\nIhr Bois Premium-Team\nwww.bois-premium.com",
    },
    nb: {
      badge: "✉️ Melding fra Bois Premium",
      replyBanner:
        "💬 Du kan svare direkte på denne e-posten for å komme i kontakt med vårt Bois Premium-team.",
      ctaLabel: "Svar på e-post",
      signature: "Med vennlig hilsen,\nBois Premium-teamet\nwww.bois-premium.com",
    },
  }[params.lang];

  const contentHtml = `
    <div style="background:#faf6f1;border:1px solid #e5dacd;border-radius:12px;padding:18px 20px;margin:0 0 16px 0;font-size:15px;line-height:1.65;color:#2b1e18;">
      ${messageHtml}
    </div>
    <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:13px 16px;margin:0;font-size:14px;line-height:1.55;color:#065f46;">
      ${localized.replyBanner}
    </div>`;

  const html = wrapEmailShell({
    htmlLang: params.lang,
    subject: params.subject,
    badge: localized.badge,
    headlineHtml: "",
    orderNumber: orderRef || undefined,
    contentHtml,
    ctaUrl: `mailto:${encodeURIComponent(params.replyEmail)}?subject=${encodeURIComponent(`Re: ${params.subject}`)}`,
    ctaLabel: localized.ctaLabel,
  });

  const text = [
    orderRef ? `[${orderRef}]` : "",
    orderRef ? "" : null,
    params.message.trim(),
    "",
    localized.replyBanner.replace("💬 ", ""),
    "",
    localized.signature,
  ]
    .filter((line): line is string => line !== null)
    .join("\n")
    .trim();

  return { html, text };
}

function buildFallbackHtml(
  subject: string,
  bodyText: string,
  isAdminNotification: boolean,
  lang: EmailLang,
): string {
  const copy = EMAIL_COPY[lang];
  const paragraphs = bodyText
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block
        .split("\n")
        .map((line) => escapeHtml(line))
        .join("<br />");
      return `<p style="margin:0 0 14px 0;color:#2c211c;font-size:14px;line-height:1.6;">${lines}</p>`;
    })
    .join("");

  return wrapEmailShell({
    htmlLang: isAdminNotification ? "fr" : copy.htmlLang,
    subject,
    badge: isAdminNotification ? "🔔 Nouvelle commande boutique" : copy.recapBadge,
    headlineHtml: escapeHtml(subject),
    contentHtml: paragraphs,
    ctaUrl: isAdminNotification
      ? "https://www.bois-premium.com/admin/commandes"
      : copy.trackUrl("", ""),
    ctaLabel: isAdminNotification ? "Ouvrir l'espace administrateur" : copy.ctaTrackOrder,
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const orderId = payload?.orderId as string | undefined;
    const actionType = (payload?.type as string | undefined) ?? "order_created";

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const resendApiKey = Deno.env.get("RESEND_API_KEY") ?? "";
    const adminEmail =
      Deno.env.get("ADMIN_NOTIFICATION_EMAIL") ?? "contact@bois-premium.com";
    const fromEmail =
      Deno.env.get("FROM_EMAIL") ?? "Bois Premium <contact@bois-premium.com>";

    // Cas 3 : Message envoyé depuis la page Contact vers contact@bois-premium.com
    if (actionType === "contact_message") {
      const fullName = String(payload?.fullName ?? "").trim();
      const senderEmail = String(payload?.email ?? "").trim();
      const phone = String(payload?.phone ?? "").trim();
      const subjectKey = String(payload?.subject ?? "").trim();
      const orderNumber = String(payload?.orderNumber ?? "").trim();
      const message = String(payload?.message ?? "").trim();

      if (
        fullName.length < 2 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail) ||
        message.length < 10
      ) {
        return new Response(
          JSON.stringify({
            error:
              "Veuillez renseigner votre nom, un email valide et un message (min. 10 caractères).",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      if (!resendApiKey) {
        return new Response(JSON.stringify({ error: "RESEND_API_KEY manquante" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const emailSubject = `[Contact Bois Premium] ${fullName}${orderNumber ? ` (${orderNumber})` : ""}`;
      const rows = [
        { label: "Nom", valueHtml: escapeHtml(fullName) },
        { label: "Email", valueHtml: escapeHtml(senderEmail) },
        { label: "Téléphone", valueHtml: escapeHtml(phone || "Non renseigné") },
        { label: "Sujet", valueHtml: escapeHtml(subjectKey || "Demande client") },
      ];
      if (orderNumber) {
        rows.push({ label: "Commande", valueHtml: escapeHtml(orderNumber) });
      }
      rows.push({
        label: "Message",
        valueHtml: escapeHtml(message).replaceAll("\n", "<br />"),
      });

      const html = wrapEmailShell({
        htmlLang: "fr",
        subject: emailSubject,
        badge: "📩 Message Page Contact",
        headlineHtml: `Nouveau message de ${escapeHtml(fullName)}`,
        orderNumber: orderNumber || undefined,
        contentHtml: buildStackedBankTableHtml("💬 Détails du message", rows),
        ctaUrl: `mailto:${encodeURIComponent(senderEmail)}?subject=${encodeURIComponent(`Re: ${emailSubject}`)}`,
        ctaLabel: "Répondre au client",
      });

      const text = [
        `Nouveau message depuis www.bois-premium.com/contact`,
        `Nom : ${fullName}`,
        `Email : ${senderEmail}`,
        `Téléphone : ${phone || "Non renseigné"}`,
        `Sujet : ${subjectKey || "Demande client"}`,
        orderNumber ? `Commande : ${orderNumber}` : "",
        "",
        "Message :",
        message,
      ]
        .filter(Boolean)
        .join("\n");

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [adminEmail],
          reply_to: senderEmail,
          subject: emailSubject,
          text,
          html,
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => `HTTP ${res.status}`);
        return new Response(
          JSON.stringify({ error: errText || "Échec de l'envoi du message" }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      return new Response(JSON.stringify({ mode: "sent" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Cas 4 : Envoi manuel d'un e-mail personnalisé au client depuis l'admin (FR / DE / NB)
    if (actionType === "custom_client_email") {
      const authHeader = req.headers.get("Authorization") ?? "";
      const jwt = authHeader.replace(/^Bearer\s+/i, "").trim();
      if (!jwt) {
        return new Response(JSON.stringify({ error: "Authentification admin requise" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const supabase = createClient(supabaseUrl, serviceRoleKey);
      const { data: userData, error: userErr } = await supabase.auth.getUser(jwt);
      if (userErr || !userData?.user) {
        return new Response(JSON.stringify({ error: "Session invalide" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userData.user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (!roleRow) {
        return new Response(JSON.stringify({ error: "Accès réservé aux administrateurs" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const recipientEmail = String(payload?.recipientEmail ?? "").trim();
      const customerName = String(payload?.customerName ?? "").trim();
      const orderNumber = String(payload?.orderNumber ?? "").trim();
      const customSubject = String(payload?.subject ?? "").trim();
      const customMessage = String(payload?.message ?? "").trim();
      const templateLang = resolveOrderLang(null, payload?.language);

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
        return new Response(
          JSON.stringify({ error: "Veuillez saisir une adresse e-mail client valide." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      if (customSubject.length < 2 || customMessage.length < 2) {
        return new Response(
          JSON.stringify({ error: "Veuillez renseigner l'objet et le message de l'e-mail." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      if (!resendApiKey) {
        return new Response(JSON.stringify({ error: "RESEND_API_KEY manquante" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { html, text } = buildCustomClientEmailHtml({
        orderNumber,
        subject: customSubject,
        message: customMessage,
        lang: templateLang,
        replyEmail: adminEmail,
      });

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipientEmail],
          reply_to: adminEmail,
          subject: customSubject,
          text,
          html,
        }),
      });

      const errText = res.ok ? null : await res.text().catch(() => `HTTP ${res.status}`);

      if (orderId) {
        await supabase.from("email_logs").insert({
          order_id: orderId,
          recipient_email: recipientEmail,
          email_type: "customer_recap",
          subject: customSubject,
          body_text: text,
          status: res.ok ? "sent" : "failed",
        });
      }

      if (!res.ok) {
        return new Response(
          JSON.stringify({ error: errText || "Échec de l'envoi Resend" }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({
          mode: "sent",
          recipient: recipientEmail,
          language: templateLang,
          sentAt: new Date().toISOString(),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (!orderId) {
      return new Response(JSON.stringify({ error: "orderId requis" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const [{ data: orderData }, { data: itemsData }] = await Promise.all([
      supabase.from("orders").select("*").eq("id", orderId).maybeSingle(),
      supabase.from("order_items").select("*").eq("order_id", orderId),
    ]);

    const order = orderData as OrderRow | null;
    const items = (itemsData ?? []) as OrderItemRow[];

    // Cas 2 : Envoi manuel des coordonnées bancaires depuis l'espace administrateur (FR / DE / NB)
    if (actionType === "payment_instructions") {
      const authHeader = req.headers.get("Authorization") ?? "";
      const jwt = authHeader.replace(/^Bearer\s+/i, "").trim();
      if (!jwt) {
        return new Response(JSON.stringify({ error: "Authentification admin requise" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: userData, error: userErr } = await supabase.auth.getUser(jwt);
      if (userErr || !userData?.user) {
        return new Response(JSON.stringify({ error: "Session invalide" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: roleRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userData.user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (!roleRow) {
        return new Response(JSON.stringify({ error: "Accès réservé aux administrateurs" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!order) {
        return new Response(JSON.stringify({ error: "Commande introuvable" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const bank = payload?.bankDetails as BankPaymentDetails | undefined;
      if (
        !bank?.accountHolder?.trim() ||
        !bank?.iban?.trim() ||
        !bank?.bic?.trim()
      ) {
        return new Response(
          JSON.stringify({
            error: "Veuillez renseigner le titulaire, l'IBAN et le BIC/SWIFT.",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      const templateLang = resolveOrderLang(order, payload?.language);
      const { html, text, subject } = buildPaymentInstructionsHtml(
        order,
        items,
        bank,
        templateLang,
      );

      if (!resendApiKey) {
        return new Response(JSON.stringify({ error: "RESEND_API_KEY manquante" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [order.customer_email],
          reply_to: adminEmail,
          subject,
          text,
          html,
        }),
      });

      const errText = res.ok ? null : await res.text().catch(() => `HTTP ${res.status}`);

      await supabase.from("email_logs").insert({
        order_id: order.id,
        recipient_email: order.customer_email,
        email_type: "customer_recap",
        subject,
        body_text: text,
        status: res.ok ? "sent" : "failed",
      });

      if (!res.ok) {
        return new Response(
          JSON.stringify({ error: errText || "Échec de l'envoi Resend" }),
          { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      const sentAt = new Date().toISOString();
      await supabase
        .from("orders")
        .update({ stripe_link_sent_at: sentAt })
        .eq("id", order.id);

      return new Response(
        JSON.stringify({
          mode: "sent",
          recipient: order.customer_email,
          language: templateLang,
          sentAt,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Cas 1 : Emails automatiques générés à la validation de la commande
    const customerLang = resolveOrderLang(order, payload?.language);

    const { data: logs, error } = await supabase
      .from("email_logs")
      .select("*")
      .eq("order_id", orderId);

    if (error || !logs) {
      return new Response(JSON.stringify({ error: "Emails introuvables" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!resendApiKey) {
      return new Response(
        JSON.stringify({
          mode: "simulated",
          count: logs.length,
          language: customerLang,
          adminEmail,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let sentCount = 0;
    const errors: string[] = [];

    for (const log of logs) {
      if (log.status === "sent") {
        sentCount += 1;
        continue;
      }

      const isAdminNotification = log.email_type === "admin_notification";
      const recipient = isAdminNotification ? adminEmail : log.recipient_email;

      let finalSubject = log.subject;
      let html: string;
      if (order) {
        if (isAdminNotification) {
          html = buildAdminNotificationHtml(order, items, log.subject, customerLang);
        } else {
          const recap = buildCustomerRecapHtml(order, items, customerLang);
          html = recap.html;
          finalSubject = recap.subject;
        }
      } else {
        html = buildFallbackHtml(log.subject, log.body_text, isAdminNotification, customerLang);
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          reply_to: adminEmail,
          subject: finalSubject,
          text: log.body_text,
          html,
        }),
      });

      if (res.ok) {
        sentCount += 1;
      } else {
        const errBody = await res.text().catch(() => `HTTP ${res.status}`);
        errors.push(`${log.email_type}: ${errBody}`);
      }

      await supabase
        .from("email_logs")
        .update({
          recipient_email: recipient,
          subject: finalSubject,
          status: res.ok ? "sent" : "failed",
        })
        .eq("id", log.id);
    }

    return new Response(
      JSON.stringify({
        mode: errors.length === 0 ? "sent" : sentCount > 0 ? "partial" : "failed",
        count: sentCount,
        language: customerLang,
        adminEmail,
        errors,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Erreur serveur" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
