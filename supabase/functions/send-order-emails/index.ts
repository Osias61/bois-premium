// Supabase Edge Function pour l'envoi automatique des emails de commande (Resend + réception Zoho Mail)
// Gère :
// 1. Les emails automatiques à la création de commande (récap client + notification boutique)
// 2. L'envoi manuel des coordonnées bancaires depuis l'espace admin ("Envoyer lien de paiement")

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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
  total_cents: number;
  created_at: string;
}

interface BankPaymentDetails {
  accountHolder: string;
  iban: string;
  bic: string;
  bankName: string;
  paymentReference?: string;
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
  return `${(cents / 100).toFixed(2).replace(".", ",")} €`;
}

function buildItemsTableHtml(items: OrderItemRow[], totalCents: number): string {
  const rows = items
    .map(
      (item, idx) => `
      <tr style="background:${idx % 2 === 0 ? "#ffffff" : "#fcf9f5"};">
        <td style="padding:11px 14px;border-bottom:1px solid #ece3d8;color:#2b1e18;font-size:14px;font-weight:600;">
          ${escapeHtml(item.product_name)}
        </td>
        <td align="center" style="padding:11px 10px;border-bottom:1px solid #ece3d8;color:#5a4a41;font-size:14px;white-space:nowrap;">
          ${item.quantity}
        </td>
        <td align="right" style="padding:11px 14px;border-bottom:1px solid #ece3d8;color:#2b1e18;font-size:14px;font-weight:700;white-space:nowrap;">
          ${formatEur(item.subtotal_cents)}
        </td>
      </tr>`,
    )
    .join("");

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e5dacd;border-radius:12px;overflow:hidden;border-collapse:separate;margin:18px 0;">
      <thead>
        <tr style="background:#f5ede3;">
          <th align="left" style="padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#6e5648;border-bottom:1px solid #e5dacd;">
            Produit
          </th>
          <th align="center" style="padding:10px 10px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#6e5648;border-bottom:1px solid #e5dacd;">
            Qté
          </th>
          <th align="right" style="padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#6e5648;border-bottom:1px solid #e5dacd;">
            Montant
          </th>
        </tr>
      </thead>
      <tbody>
        ${rows}
        <tr style="background:#faf6f1;">
          <td colspan="2" style="padding:10px 14px;border-bottom:1px solid #ece3d8;font-size:13px;color:#5a4a41;">
            🚚 Livraison sur rendez-vous (France, Belgique, Allemagne, Norvège)
          </td>
          <td align="right" style="padding:10px 14px;border-bottom:1px solid #ece3d8;font-size:13px;font-weight:700;color:#15803d;white-space:nowrap;">
            Offerte (0,00 €)
          </td>
        </tr>
        <tr style="background:#2b1e18;">
          <td colspan="2" style="padding:13px 14px;font-size:14px;font-weight:700;color:#f6eae5;">
            Total TTC à régler
          </td>
          <td align="right" style="padding:13px 14px;font-size:17px;font-weight:800;color:#fcd34d;white-space:nowrap;">
            ${formatEur(totalCents)}
          </td>
        </tr>
      </tbody>
    </table>`;
}

function buildInfoTableHtml(
  title: string,
  rows: { label: string; value: string }[],
): string {
  const rowsHtml = rows
    .map(
      (r) => `
      <tr>
        <td style="padding:8px 14px;border-bottom:1px solid #efe7dc;font-size:12px;font-weight:700;color:#786458;width:36%;vertical-align:top;">
          ${escapeHtml(r.label)}
        </td>
        <td style="padding:8px 14px;border-bottom:1px solid #efe7dc;font-size:13px;font-weight:600;color:#2b1e18;vertical-align:top;">
          ${escapeHtml(r.value)}
        </td>
      </tr>`,
    )
    .join("");

  return `
    <div style="margin:18px 0;">
      <div style="font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:8px;">
        ${escapeHtml(title)}
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fcfaf7;border:1px solid #e5dacd;border-radius:12px;overflow:hidden;border-collapse:separate;">
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>`;
}

function wrapEmailShell(params: {
  subject: string;
  badge: string;
  headline: string;
  orderNumber?: string;
  contentHtml: string;
  ctaUrl: string;
  ctaLabel: string;
}): string {
  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(params.subject)}</title>
  </head>
  <body style="margin:0;padding:24px 12px;background-color:#f4ede5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e4d8ca;box-shadow:0 12px 30px rgba(43,30,24,0.08);">
      <tr>
        <td style="background:linear-gradient(135deg,#231916 0%,#3e291f 100%);padding:26px 28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td style="vertical-align:middle;">
                <table role="presentation" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="vertical-align:middle;padding-right:13px;">
                      <img src="https://www.bois-premium.com/logo-bois-premium.png" alt="Bois Premium" width="44" height="44" style="display:block;border-radius:11px;border:1px solid rgba(252,211,77,0.4);" />
                    </td>
                    <td style="vertical-align:middle;">
                      <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#fcd34d;margin-bottom:3px;">
                        ${escapeHtml(params.badge)}
                      </div>
                      <div style="font-size:22px;font-weight:700;color:#fff8f3;font-family:Georgia,'Times New Roman',serif;">
                        Bois Premium
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
              ${
                params.orderNumber
                  ? `<td align="right" style="vertical-align:middle;">
                      <span style="display:inline-block;background:rgba(255,255,255,0.12);border:1px solid rgba(252,211,77,0.35);border-radius:999px;padding:6px 12px;font-family:monospace;font-size:12px;font-weight:700;color:#fde68a;white-space:nowrap;">
                        ${escapeHtml(params.orderNumber)}
                      </span>
                    </td>`
                  : ""
              }
            </tr>
          </table>
          <div style="margin-top:16px;font-size:18px;font-weight:700;color:#fff8f3;line-height:1.35;">
            ${escapeHtml(params.headline)}
          </div>
        </td>
      </tr>

      <tr>
        <td style="padding:26px 28px;">
          ${params.contentHtml}
          <div style="margin-top:24px;text-align:center;">
            <a href="${params.ctaUrl}" style="display:inline-block;background:#b45309;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 26px;border-radius:999px;">
              ${escapeHtml(params.ctaLabel)}
            </a>
          </div>
        </td>
      </tr>

      <tr>
        <td style="background:#faf6f1;padding:18px 28px;border-top:1px solid #e5dacd;text-align:center;font-size:12px;line-height:1.6;color:#786458;">
          <strong style="color:#2b1e18;">Bois Premium</strong> — Bois de chauffage sec &amp; bois compressé haute densité<br />
          <a href="https://www.bois-premium.com" style="color:#9a4d12;text-decoration:none;font-weight:600;">www.bois-premium.com</a>
          &nbsp;•&nbsp;
          <a href="mailto:contact@bois-premium.com" style="color:#9a4d12;text-decoration:none;font-weight:600;">contact@bois-premium.com</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildCustomerRecapHtml(order: OrderRow, items: OrderItemRow[], subject: string): string {
  const deliveryRows = [
    { label: "Client", value: order.customer_name },
    { label: "Téléphone", value: order.customer_phone },
    {
      label: "Adresse",
      value: `${order.delivery_address}, ${order.delivery_postal_code} ${order.delivery_city}`,
    },
  ];
  if (order.delivery_notes?.trim()) {
    deliveryRows.push({ label: "Instructions", value: order.delivery_notes.trim() });
  }

  const contentHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#2c211c;">
      Bonjour <strong>${escapeHtml(order.customer_name)}</strong>,
    </p>
    <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#4e3e36;">
      Merci pour votre confiance ! Votre commande <strong>${escapeHtml(order.order_number)}</strong> a bien été transmise à notre équipe Bois Premium. Voici votre récapitulatif complet :
    </p>
    ${buildItemsTableHtml(items, order.total_cents)}
    ${buildInfoTableHtml("📍 Coordonnées de livraison", deliveryRows)}
    <div style="margin-top:18px;background:#faf5ef;border:1px solid #eadcc9;border-radius:12px;padding:16px 18px;">
      <div style="font-size:13px;font-weight:800;color:#2b1e18;margin-bottom:10px;">
        ✨ Et maintenant ?
      </div>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;line-height:1.55;color:#4e3e36;">
        <tr>
          <td style="padding:4px 0;">📩 <strong>1.</strong> Notre équipe vérifie votre commande et vous envoie les informations de paiement par mail.</td>
        </tr>
        <tr>
          <td style="padding:4px 0;">🪵 <strong>2.</strong> Dès réception du règlement, votre palette est préparée et filmée.</td>
        </tr>
        <tr>
          <td style="padding:4px 0;">🚚 <strong>3.</strong> Livraison offerte sous 48 h ouvrées.</td>
        </tr>
      </table>
    </div>`;

  const trackUrl = `https://www.bois-premium.com/suivi-commande?order=${encodeURIComponent(
    order.order_number,
  )}&email=${encodeURIComponent(order.customer_email)}`;

  return wrapEmailShell({
    subject,
    badge: "🎉 Confirmation de commande",
    headline: `Merci pour votre commande, ${order.customer_name} !`,
    orderNumber: order.order_number,
    contentHtml,
    ctaUrl: trackUrl,
    ctaLabel: "Suivre ma commande",
  });
}

function buildAdminNotificationHtml(order: OrderRow, items: OrderItemRow[], subject: string): string {
  const clientRows = [
    { label: "Client", value: order.customer_name },
    { label: "Email client", value: order.customer_email },
    { label: "Téléphone", value: order.customer_phone },
    {
      label: "Adresse livraison",
      value: `${order.delivery_address}, ${order.delivery_postal_code} ${order.delivery_city}`,
    },
    {
      label: "Notes livraison",
      value: order.delivery_notes?.trim() || "Aucune",
    },
  ];

  const contentHtml = `
    <div style="background:#fef3c7;border:1px solid #f59e0b;border-radius:12px;padding:13px 16px;margin-bottom:16px;font-size:13px;line-height:1.5;color:#78350f;">
      <strong>Action requise :</strong> vérifiez cette commande et envoyez les informations de paiement au client (<strong>${escapeHtml(order.customer_email)}</strong>) depuis votre espace administrateur.
    </div>
    ${buildInfoTableHtml("👤 Informations client & livraison", clientRows)}
    ${buildItemsTableHtml(items, order.total_cents)}`;

  return wrapEmailShell({
    subject,
    badge: "🔔 Nouvelle commande boutique",
    headline: `Commande ${order.order_number} — ${formatEur(order.total_cents)}`,
    orderNumber: order.order_number,
    contentHtml,
    ctaUrl: "https://www.bois-premium.com/admin/commandes",
    ctaLabel: "Ouvrir l'espace administrateur",
  });
}

function buildPaymentInstructionsHtml(
  order: OrderRow,
  items: OrderItemRow[],
  bank: BankPaymentDetails,
  subject: string,
): { html: string; text: string } {
  const reference = bank.paymentReference?.trim() || order.order_number;

  const bankRows = [
    { label: "Titulaire du compte", value: bank.accountHolder.trim() },
    { label: "Nom de la banque", value: bank.bankName.trim() },
    { label: "IBAN", value: bank.iban.trim() },
    { label: "BIC / SWIFT", value: bank.bic.trim() },
    { label: "Montant à régler", value: formatEur(order.total_cents) },
    { label: "Référence / Motif", value: reference },
  ];

  const contentHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#2c211c;">
      Bonjour <strong>${escapeHtml(order.customer_name)}</strong>,
    </p>
    <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#4e3e36;">
      Votre commande <strong>${escapeHtml(order.order_number)}</strong> a bien été vérifiée par notre équipe. Vous trouverez ci-dessous nos coordonnées bancaires pour effectuer le règlement par virement :
    </p>
    ${buildInfoTableHtml("💳 Coordonnées bancaires pour le paiement", bankRows)}
    <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:12px 16px;margin:14px 0;font-size:13px;line-height:1.55;color:#065f46;">
      ℹ️ Merci d'indiquer la référence <strong>${escapeHtml(reference)}</strong> dans le libellé de votre virement afin d'accélérer la préparation de votre palette.
    </div>
    ${buildItemsTableHtml(items, order.total_cents)}
    <p style="margin:14px 0 0 0;font-size:13px;line-height:1.6;color:#5a4a41;">
      Dès réception du virement, votre palette sera préparée, filmée et livrée gratuitement sous 48 h ouvrées à l'adresse : <strong>${escapeHtml(order.delivery_address)}, ${escapeHtml(order.delivery_postal_code)} ${escapeHtml(order.delivery_city)}</strong>.
    </p>`;

  const trackUrl = `https://www.bois-premium.com/suivi-commande?order=${encodeURIComponent(
    order.order_number,
  )}&email=${encodeURIComponent(order.customer_email)}`;

  const html = wrapEmailShell({
    subject,
    badge: "💳 Informations de paiement",
    headline: `Règlement de votre commande ${order.order_number}`,
    orderNumber: order.order_number,
    contentHtml,
    ctaUrl: trackUrl,
    ctaLabel: "Suivre ma commande",
  });

  const text = [
    `Bonjour ${order.customer_name},`,
    "",
    `Votre commande ${order.order_number} (${formatEur(order.total_cents)}) a bien été vérifiée par notre équipe Bois Premium.`,
    "Voici les coordonnées bancaires pour effectuer le règlement par virement :",
    "",
    `- Titulaire du compte : ${bank.accountHolder.trim()}`,
    `- Banque : ${bank.bankName.trim()}`,
    `- IBAN : ${bank.iban.trim()}`,
    `- BIC / SWIFT : ${bank.bic.trim()}`,
    `- Montant exact : ${formatEur(order.total_cents)}`,
    `- Référence à indiquer : ${reference}`,
    "",
    "Dès réception du règlement, votre palette est préparée et filmée (livraison offerte sous 48 h ouvrées).",
    "",
    "L'équipe Bois Premium — contact@bois-premium.com",
  ].join("\n");

  return { html, text };
}

function buildFallbackHtml(subject: string, bodyText: string, isAdminNotification: boolean): string {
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
    subject,
    badge: isAdminNotification ? "🔔 Nouvelle commande boutique" : "🎉 Confirmation de commande",
    headline: subject,
    contentHtml: paragraphs,
    ctaUrl: isAdminNotification
      ? "https://www.bois-premium.com/admin/commandes"
      : "https://www.bois-premium.com/suivi-commande",
    ctaLabel: isAdminNotification ? "Ouvrir l'espace administrateur" : "Suivre ma commande",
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

    if (!orderId) {
      return new Response(JSON.stringify({ error: "orderId requis" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const resendApiKey = Deno.env.get("RESEND_API_KEY") ?? "";
    const adminEmail =
      Deno.env.get("ADMIN_NOTIFICATION_EMAIL") ?? "contact@bois-premium.com";
    const fromEmail =
      Deno.env.get("FROM_EMAIL") ?? "Bois Premium <contact@bois-premium.com>";

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Charge la commande et ses lignes pour construire un tableau HTML complet
    const [{ data: orderData }, { data: itemsData }] = await Promise.all([
      supabase.from("orders").select("*").eq("id", orderId).maybeSingle(),
      supabase.from("order_items").select("*").eq("order_id", orderId),
    ]);

    const order = orderData as OrderRow | null;
    const items = (itemsData ?? []) as OrderItemRow[];

    // Cas 2 : Envoi manuel des coordonnées bancaires depuis l'espace administrateur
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
        !bank?.bic?.trim() ||
        !bank?.bankName?.trim()
      ) {
        return new Response(
          JSON.stringify({
            error: "Veuillez renseigner le titulaire, l'IBAN, le BIC/SWIFT et la banque.",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      const subject = `Informations de paiement — Commande ${order.order_number} (Bois Premium)`;
      const { html, text } = buildPaymentInstructionsHtml(order, items, bank, subject);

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
          sentAt,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Cas 1 : Emails automatiques générés à la validation de la commande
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
        JSON.stringify({ mode: "simulated", count: logs.length, adminEmail }),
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

      const html = order
        ? isAdminNotification
          ? buildAdminNotificationHtml(order, items, log.subject)
          : buildCustomerRecapHtml(order, items, log.subject)
        : buildFallbackHtml(log.subject, log.body_text, isAdminNotification);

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
          subject: log.subject,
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
          status: res.ok ? "sent" : "failed",
        })
        .eq("id", log.id);
    }

    return new Response(
      JSON.stringify({
        mode: errors.length === 0 ? "sent" : sentCount > 0 ? "partial" : "failed",
        count: sentCount,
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
