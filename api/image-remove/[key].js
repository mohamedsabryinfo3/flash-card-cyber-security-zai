// 🖼️ DELETE /api/image-remove/:key — حذف صورة مستخدم مرفوعة (استعادة التلقائية)
const { sql, ensureSchema } = require("../db");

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
    const k = decodeURIComponent((req.url || "").split("/").filter(Boolean).pop() || "").trim().toLowerCase();
    if (!k) return res.status(400).json({ ok: false, error: "missing key" });
    // حذف صورة المستخدم فقط — المضمنة والمجلوبة تبقى (الاستعادة تعود لهما)
    const r = await sql`DELETE FROM images WHERE word_key = ${k} AND source = 'user'`;
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
