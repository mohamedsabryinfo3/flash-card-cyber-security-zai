// ⚙️ POST /api/settings — حفظ وضع الترتيب والترتيب اليدوي
// body: { orderMode?, manualOrder? }
const { sql, ensureSchema } = require("./db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "POST only" });
  let body = {};
  try { body = typeof req.body === "object" && req.body ? req.body : JSON.parse(req.body || "{}"); }
  catch (e) { return res.status(400).json({ ok: false, error: "bad json" }); }

  try {
    await ensureSchema();
    if (body.orderMode) {
      const modes = ["shuffle", "alpha", "added", "manual"];
      if (!modes.includes(body.orderMode)) return res.status(400).json({ ok: false, error: "bad mode" });
      await sql`UPDATE settings SET order_mode = ${body.orderMode}, updated_at = now() WHERE id = 1`;
    }
    if (body.theme !== undefined) {
      await sql`UPDATE settings SET theme = ${body.theme || null}, updated_at = now() WHERE id = 1`;
    }
    if (body.lang !== undefined) {
      const langs = ["ar", "en"];
      const lv = langs.includes(body.lang) ? body.lang : null;
      await sql`UPDATE settings SET lang = ${lv}, updated_at = now() WHERE id = 1`;
    }
    if (Array.isArray(body.manualOrder)) {
      const arr = body.manualOrder.map(x => String(x).trim().toLowerCase()).filter(Boolean);
      await sql`UPDATE settings SET manual_order = ${arr}, updated_at = now() WHERE id = 1`;
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
