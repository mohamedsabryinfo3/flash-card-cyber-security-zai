// 🖼️ GET /api/image/:key — بيانات صورة كلمة واحدة (data URL أو رابط خارجي)
const { sql, ensureSchema } = require("../db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    await ensureSchema();
    const k = decodeURIComponent((req.url || "").split("/").filter(Boolean).pop() || "");
    if (!k) return res.status(400).json({ ok: false, error: "missing key" });
    const rows = await sql`SELECT data FROM images WHERE word_key = ${k} LIMIT 1`;
    if (!rows.length) return res.status(404).json({ ok: false, error: "not found" });
    const data = rows[0].data;
    // data URL كامل؟ نعيده كنص — رابط خارجي؟ نوجّه إليه
    if (data.startsWith("data:")) {
      res.setHeader("Content-Type", data.slice(5, data.indexOf(";")));
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.status(200).send(Buffer.from(data.split(",")[1], "base64"));
    }
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.redirect(302, data);
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
