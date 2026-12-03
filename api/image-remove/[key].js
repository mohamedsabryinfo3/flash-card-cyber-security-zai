// 🖼️ DELETE /api/image-remove/:key — حذف صورة مستخدم مرفوعة (استعادة التلقائية)
// يستقبل المفتاح من معامل المسار الديناميكي (req.query.key في Vercel) أو من req.url كاحتياط
const { sql, ensureSchema } = require("../db");

function extractKey(req) {
  if (req.query && req.query.key) return String(req.query.key).trim().toLowerCase();
  const u = String(req.url || "").split("?")[0];
  let seg = "";
  try { seg = decodeURIComponent(u.split("/").filter(Boolean).pop() || ""); } catch (e) {}
  if (!seg || seg === "[key]") return "";
  return seg.trim().toLowerCase();
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "DELETE") return res.status(405).json({ ok: false, error: "DELETE only" });
  try {
    await ensureSchema();
    const k = extractKey(req);
    if (!k) return res.status(400).json({ ok: false, error: "missing key", got: { url: req.url, query: req.query || null } });
    // حذف صورة المستخدم فقط — المضمنة والمجلوبة تبقى (الاستعادة تعود لهما)
    await sql`DELETE FROM images WHERE word_key = ${k} AND source = 'user'`;
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
