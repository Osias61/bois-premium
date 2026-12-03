// Supabase Edge Function (prête pour le branchement Resend en production)
// Déploiement futur : `supabase functions deploy send-order-emails`
// Secrets à configurer côté Supabase : RESEND_API_KEY, ADMIN_NOTIFICATION_EMAIL

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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
    const adminEmail = Deno.env.get("ADMIN_NOTIFICATION_EMAIL") ?? "commandes@bois-premium.fr";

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

    for (const log of logs) {
      const recipient =
        log.email_type === "admin_notification" ? adminEmail : log.recipient_email;

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Bois Premium <commandes@bois-premium.fr>",
          to: [recipient],
          subject: log.subject,
          text: log.body_text,
        }),
      });

      await supabase
        .from("email_logs")
        .update({ status: res.ok ? "sent" : "failed" })
        .eq("id", log.id);
    }

    return new Response(JSON.stringify({ mode: "sent", count: logs.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Erreur serveur" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
