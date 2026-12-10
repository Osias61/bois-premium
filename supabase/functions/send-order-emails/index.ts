// Supabase Edge Function pour l'envoi automatique des emails de commande (Resend + réception Zoho Mail)
// Déploiement : `supabase functions deploy send-order-emails`
// Secrets côté Supabase : RESEND_API_KEY, ADMIN_NOTIFICATION_EMAIL, FROM_EMAIL (optionnel)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderOrderEmailHtml(
  subject: string,
  bodyText: string,
  isAdminNotification: boolean,
): string {
  const safeSubject = escapeHtml(subject);
  const paragraphs = bodyText
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block
        .split("\n")
        .map((line) => escapeHtml(line))
        .join("<br />");
      return `<p style="margin:0 0 14px 0;color:#2c211c;font-size:15px;line-height:1.6;">${lines}</p>`;
    })
    .join("");

  const badgeLabel = isAdminNotification
    ? "Nouvelle commande reçue"
    : "Récapitulatif de commande";

  const ctaUrl = isAdminNotification
    ? "https://www.bois-premium.com/admin"
    : "https://www.bois-premium.com/suivi-commande";
  const ctaLabel = isAdminNotification
    ? "Ouvrir l'espace administrateur"
    : "Suivre ma commande";

  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeSubject}</title>
  </head>
  <body style="margin:0;padding:24px 12px;background-color:#f6f1eb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7ddd2;">
      <tr>
        <td style="background:#2b1e18;padding:22px 28px;text-align:left;">
          <table role="presentation" cellspacing="0" cellpadding="0">
            <tr>
              <td style="vertical-align:middle;padding-right:12px;">
                <img src="https://www.bois-premium.com/logo-bois-premium.png" alt="Bois Premium" width="40" height="40" style="display:block;border-radius:10px;border:1px solid rgba(243,198,119,0.35);" />
              </td>
              <td style="vertical-align:middle;">
                <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#f3c677;margin-bottom:3px;">
                  ${badgeLabel}
                </div>
                <div style="font-size:21px;font-weight:700;color:#fff8f3;font-family:Georgia,serif;">
                  Bois Premium
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          ${paragraphs}
          <div style="margin-top:24px;">
            <a href="${ctaUrl}" style="display:inline-block;background:#b45309;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:999px;">
              ${ctaLabel}
            </a>
          </div>
        </td>
      </tr>
      <tr>
        <td style="background:#faf6f1;padding:16px 28px;border-top:1px solid #e7ddd2;font-size:12px;color:#78685f;">
          Bois Premium — <a href="https://www.bois-premium.com" style="color:#9a4d12;text-decoration:none;">www.bois-premium.com</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { orderId } = await req.json();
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

    // Tant que RESEND_API_KEY n'est pas configurée, on conserve le mode simulé proprement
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
          html: renderOrderEmailHtml(log.subject, log.body_text, isAdminNotification),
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
