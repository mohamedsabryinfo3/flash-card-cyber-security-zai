// 🌱 POST /api/seed — تشغيل الترحيل الأولي يدويًا (اختياري — يتم تلقائيًا عند أول استدعاء)
const { sql, ensureSchema, seedIfEmpty } = require("./db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    await ensureSchema();
    await seedIfEmpty();
    const wc = await sql`SELECT COUNT(*)::int AS c FROM words WHERE is_default = true`;
    const ic = await sql`SELECT COUNT(*)::int AS c FROM images`;
    res.json({ ok: true, defaultWords: wc[0].c, images: ic[0].c });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
