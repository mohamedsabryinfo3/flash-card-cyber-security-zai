// 🖼️ GET /api/image/:key — بيانات صورة كلمة واحدة (data URL أو رابط خارجي)
// يستقبل المفتاح من معامل المسار الديناميكي (req.query.key في Vercel) أو من req.url كاحتياط
const { sql, ensureSchema } = require("../db");

function extractKey(req) {
  // 1) الطريقة الموثقة: Vercel يمرر مقطع [key] عبر req.query
  if (req.query && req.query.key) return String(req.query.key).trim();
  // 2) احتياط: آخر مقطع من المسار بعد إزالة سلسلة الاستعلام
  const u = String(req.url || "").split("?")[0];
  let seg = "";
  try { seg = decodeURIComponent(u.split("/").filter(Boolean).pop() || ""); } catch (e) {}
  if (!seg || seg === "[key]") return "";
  return seg.trim();
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    await ensureSchema();
    const k = extractKey(req);
    if (!k) return res.status(400).json({ ok: false, error: "missing key", got: { url: req.url, query: req.query || null } });
    const rows = await sql`SELECT data FROM images WHERE word_key = ${k} LIMIT 1`;
    // تشخيص ذاتي: لو لم يوجد الصف نُظهر ما وصل للدالة فعليًا لنكتشف أي اختلاف فورًا
    if (!rows.length) return res.status(404).json({ ok: false, error: "not found", dbg: { k, url: req.url, query: req.query || null } });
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
