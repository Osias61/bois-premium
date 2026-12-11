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
  return `${(cents / 100).toFixed(2).replace(".", ",")}\u00A0€`;
}

function formatEurHtml(cents: number): string {
  return `<span style="white-space:nowrap;">${(cents / 100).toFixed(2).replace(".", ",")}&nbsp;€</span>`;
}

function buildItemsTableHtml(items: OrderItemRow[], totalCents: number): string {
  const itemCards = items
    .map(
      (item, idx) => `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:${idx % 2 === 0 ? "#ffffff" : "#fcfaf7"};border:1px solid #e5dacd;border-radius:12px;overflow:hidden;border-collapse:separate;margin-bottom:12px;">
        <tbody>
          <tr>
            <td align="left" style="padding:12px 16px;border-bottom:1px solid #efe7dc;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
                Produit
              </div>
              <div style="font-size:16px;font-weight:700;color:#2b1e18;line-height:1.4;word-break:break-word;">
                ${escapeHtml(item.product_name)}
              </div>
            </td>
          </tr>
          <tr>
            <td align="left" style="padding:12px 16px;border-bottom:1px solid #efe7dc;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
                Quantité
              </div>
              <div style="font-size:16px;font-weight:700;color:#2b1e18;line-height:1.4;">
                ${item.quantity}
              </div>
            </td>
          </tr>
          <tr>
            <td align="left" style="padding:12px 16px;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
                Prix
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

  return `
    <div style="margin:18px 0;">
      <div style="font-size:13px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#8a4f1b;margin-bottom:8px;text-align:left;">
        🪵 Articles commandés
      </div>
      ${itemCards}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#faf6f1;border:1px solid #e5dacd;border-radius:12px;overflow:hidden;border-collapse:separate;">
        <tbody>
          <tr>
            <td align="left" style="padding:12px 16px;border-bottom:1px solid #e5dacd;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a4f1b;margin-bottom:4px;">
                🚚 Livraison
              </div>
              <div style="font-size:15px;font-weight:800;color:#15803d;">
                Offerte (<span style="white-space:nowrap;">0,00&nbsp;€</span>)
              </div>
            </td>
          </tr>
          <tr style="background:#f5ede3;">
            <td align="left" style="padding:14px 16px;">
              <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#6e5648;margin-bottom:4px;">
                Total TTC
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
  subject: string;
  badge: string;
  headlineHtml: string;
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
                <div style="margin-top:14px;font-size:20px;font-weight:800;color:#2b1e18;line-height:1.35;">
                  ${params.headlineHtml}
                </div>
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
    deliveryRows.push({ label: "Note", value: order.delivery_notes.trim() });
  }

  const contentHtml = `
    <p style="margin:0 0 12px 0;font-size:16px;line-height:1.55;color:#2c211c;">
      Bonjour <strong>${escapeHtml(order.customer_name)}</strong>, votre commande <strong>${escapeHtml(order.order_number)}</strong> est bien enregistrée.
    </p>
    ${buildItemsTableHtml(items, order.total_cents)}
    ${buildInfoTableHtml("📍 Livraison", deliveryRows)}
    <div style="margin-top:18px;background:#faf5ef;border:1px solid #eadcc9;border-radius:12px;padding:16px 18px;">
      <div style="font-size:15px;font-weight:800;color:#2b1e18;margin-bottom:8px;">
        ✨ Et maintenant ?
      </div>
      <div style="font-size:14px;line-height:1.7;color:#4e3e36;">
        📩 <strong>1.</strong> Vous recevrez les informations de paiement par mail.<br />
        🪵 <strong>2.</strong> Dès réception du règlement, votre palette est préparée.<br />
        🚚 <strong>3.</strong> Livraison offerte sous 3 à 5 jours ouvrés.
      </div>
    </div>`;

  const trackUrl = `https://www.bois-premium.com/suivi-commande?order=${encodeURIComponent(
    order.order_number,
  )}&email=${encodeURIComponent(order.customer_email)}`;

  return wrapEmailShell({
    subject,
    badge: "🎉 Confirmation de commande",
    headlineHtml: `Merci ${escapeHtml(order.customer_name)} !`,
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
      <strong>À faire :</strong> envoyez les informations de paiement à <strong>${escapeHtml(order.customer_email)}</strong> depuis l'admin.
    </div>
    ${buildInfoTableHtml("👤 Client & Livraison", clientRows)}
    ${buildItemsTableHtml(items, order.total_cents)}`;

  return wrapEmailShell({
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
  subject: string,
): { html: string; text: string } {
  const reference = bank.paymentReference?.trim() || order.order_number;

  const bankRows = [
    { label: "Titulaire du compte", valueHtml: escapeHtml(bank.accountHolder.trim()) },
    { label: "Nom de la banque", valueHtml: escapeHtml(bank.bankName.trim()) },
    {
      label: "IBAN",
      valueHtml: `<span style="font-family:monospace;">${escapeHtml(bank.iban.trim())}</span>`,
    },
    {
      label: "BIC / SWIFT",
      valueHtml: `<span style="font-family:monospace;">${escapeHtml(bank.bic.trim())}</span>`,
    },
    {
      label: "Montant exact à régler",
      valueHtml: `<span style="color:#9a4d12;font-size:18px;font-weight:800;">${formatEurHtml(order.total_cents)}</span>`,
    },
    {
      label: "Référence à indiquer",
      valueHtml: `<span style="font-family:monospace;">${escapeHtml(reference)}</span>`,
    },
  ];

  const contentHtml = `
    <p style="margin:0 0 12px 0;font-size:16px;line-height:1.55;color:#2c211c;">
      Bonjour <strong>${escapeHtml(order.customer_name)}</strong>, voici les coordonnées bancaires pour régler votre commande <strong>${escapeHtml(order.order_number)}</strong> :
    </p>
    ${buildStackedBankTableHtml("💳 Coordonnées bancaires", bankRows)}
    <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:13px 16px;margin:14px 0;font-size:14px;line-height:1.55;color:#065f46;">
      ℹ️ Indiquez la référence <strong>${escapeHtml(reference)}</strong> lors du virement. Livraison offerte sous 3 à 5 jours ouvrés dès réception.
    </div>
    ${buildItemsTableHtml(items, order.total_cents)}`;

  const trackUrl = `https://www.bois-premium.com/suivi-commande?order=${encodeURIComponent(
    order.order_number,
  )}&email=${encodeURIComponent(order.customer_email)}`;

  const html = wrapEmailShell({
    subject,
    badge: "💳 Informations de paiement",
    headlineHtml: `Règlement — ${formatEurHtml(order.total_cents)}`,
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
    "Dès réception du règlement, votre palette est préparée et filmée (livraison offerte sous 3 à 5 jours ouvrés).",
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
    headlineHtml: escapeHtml(subject),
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

      if (fullName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail) || message.length < 10) {
        return new Response(
          JSON.stringify({
            error: "Veuillez renseigner votre nom, un email valide et un message (min. 10 caractères).",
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

    if (!orderId) {
      return new Response(JSON.stringify({ error: "orderId requis" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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
