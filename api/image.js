// 🖼️ GET /api/image/:key — بيانات صورة كلمة واحدة (data URL أو رابط خارجي)
const { sql, ensureSchema } = require("./db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    await ensureSchema();
    const k = decodeURIComponent((req.url || "").split("/").pop() || "");
    if (!k) return res.status(400).json({ ok: false, error: "missing key" });
    const rows = await sql`SELECT data FROM images WHERE word_key = ${k} LIMIT 1`;
    if (!rows.length) return res.status(404).json({ ok: false, error: "not found" });
    const data = rows[0].data;
    // الصور المضمنة تُعاد كبايتات؛ الروابط الخارجية تُعاد JSON لتجنب CORS.
    res.setHeader("Cache-Control", "public, max-age=86400");
    if (data.startsWith("data:")) {
      const comma = data.indexOf(",");
      if (comma < 0) return res.status(500).json({ ok: false, error: "invalid image data" });
      res.setHeader("Content-Type", data.slice(5, data.indexOf(";")) || "image/jpeg");
      return res.status(200).send(Buffer.from(data.slice(comma + 1), "base64"));
    }
    if (/^https?:\/\//i.test(data)) return res.status(200).json({ ok: true, url: data });
    return res.status(500).json({ ok: false, error: "unsupported image source" });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
