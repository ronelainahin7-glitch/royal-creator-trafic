export default async function handler(req, res) {
  const { slug } = req.query;
  if (!slug) {
    return res.status(400).send("Lien invalide.");
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;
  const ua = req.headers["user-agent"] || "";
  const ref = req.headers["referer"] || "";
  const device = /iphone|ipad|android|mobile/i.test(ua) ? "mobile" : "desktop";

  if (!supabaseUrl || !serviceKey) {
    return res.status(500).send("Configuration serveur manquante (SUPABASE_URL / SUPABASE_SERVICE_KEY).");
  }

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/record_click_and_get_url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": serviceKey,
        "Authorization": `Bearer ${serviceKey}`
      },
      body: JSON.stringify({
        p_slug: String(slug).toLowerCase(),
        p_ref: ref,
        p_ua: ua.slice(0, 250),
        p_device: device
      })
    });

    const targetUrl = await response.json();

    if (!targetUrl || typeof targetUrl !== "string") {
      return res.status(404).send("Lien introuvable ou inactif.");
    }

    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    return res.redirect(302, targetUrl);
  } catch (err) {
    return res.status(500).send("Erreur de redirection.");
  }
}
