function isSecretSupabaseKey(key) {
  if (key.startsWith("sb_secret_")) return true;
  const parts = key.split(".");
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
      if (payload && payload.role === "service_role") return true;
    } catch (_err) {
      // Not a decodable JWT; treat as non-service-role
    }
  }
  return false;
}

function normalizeSupabaseUrl(rawUrl) {
  try {
    return new URL(rawUrl).origin;
  } catch (_err) {
    return rawUrl;
  }
}

module.exports = function handler(_request, response) {
  const rawUrl = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  ).trim();
  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
  ).trim();

  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "application/json; charset=utf-8");

  if (!rawUrl || !supabaseAnonKey) {
    response.status(200).json({ mode: "local" });
    return;
  }

  if (isSecretSupabaseKey(supabaseAnonKey)) {
    response.status(500).json({
      error:
        "Invalid Supabase key: a secret/service_role key was configured. Replace it with your public Publishable key (sb_publishable_...) or legacy anon public key, and rotate the exposed secret key in Supabase."
    });
    return;
  }

  const supabaseUrl = normalizeSupabaseUrl(rawUrl);
  response.status(200).json({ mode: "supabase", supabaseUrl, supabaseAnonKey });
};

