// POST /api/image-save — save a user-approved or fetched image in Neon.
// Batch imports are additive: browser cache contents must never delete cloud images.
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
  catch (_) { return res.status(400).json({ ok: false, error: "bad json" }); }

  try {
    await ensureSchema();
    if (Array.isArray(body.batch)) {
      for (const e of body.batch) {
        const k = (e.k || "").toString().trim().toLowerCase();
        if (!k || !e.d) continue;
        await sql`
          INSERT INTO images (word_key, data, source) VALUES (${k}, ${e.d}, 'user')
          ON CONFLICT (word_key) DO UPDATE SET data = EXCLUDED.data, source = 'user', updated_at = now()`;
      }
      // Deliberately do not delete images absent from this browser's cache.
      return res.status(200).json({ ok: true, removed: [] });
    }

    const k = (body.key || "").toString().trim().toLowerCase();
    if (!k || !body.data) return res.status(400).json({ ok: false, error: "missing key/data" });
    const source = body.source === "user" ? "user" : "fetched";
    if (source === "fetched") {
      const existing = await sql`SELECT source FROM images WHERE word_key = ${k}`;
      if (existing.length && existing[0].source === "user") {
        return res.status(200).json({ ok: true, skipped: "user-image-exists" });
      }
    }
    await sql`
      INSERT INTO images (word_key, data, source) VALUES (${k}, ${body.data}, ${source})
      ON CONFLICT (word_key) DO UPDATE SET data = EXCLUDED.data, source = EXCLUDED.source, updated_at = now()`;
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};