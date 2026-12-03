// 📦 GET /api/state — الحالة الكاملة (كلمات + صور مضمنة مرجعية + إعدادات)
// الواجهة تستدعيها عند الإقلاع: مصدر الحقيقة الوحيد هو Neon
const { sql, ensureSchema, seedIfEmpty } = require("./db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");
  try {
    await ensureSchema();
    await seedIfEmpty(); // أول تشغيل؟ تُزرع الكلمات والصور الافتراضية تلقائيًا

    // الكلمات الظاهرة فقط: الافتراضية حسب ترتيبها، ثم إضافات المستخدم والأحدث أولًا
    const raw = await sql`
      SELECT en, ar, cat, is_default FROM words
      WHERE hidden = false
      ORDER BY is_default DESC,
               CASE WHEN is_default = true THEN sort_order END ASC,
               CASE WHEN is_default = false THEN sort_order END DESC,
               id ASC`;

    // الصور: نعيد فقط المفاتيح + نوع المصدر (البيانات الثقيلة عبر /api/image/:key)
    const imgKeys = await sql`SELECT word_key, source FROM images`;

    const settings = await sql`SELECT order_mode, manual_order, theme, lang FROM settings WHERE id = 1`;

    res.json({
      ok: true,
      words: raw.map(w => ({ en: w.en, ar: w.ar, cat: w.cat, d: w.is_default })),
      images: imgKeys.map(i => ({ k: i.word_key, s: i.source })),
      settings: settings[0]
        ? { orderMode: settings[0].order_mode, manualOrder: settings[0].manual_order || [], theme: settings[0].theme, lang: settings[0].lang }
        : { orderMode: "shuffle", manualOrder: [], theme: null, lang: null }
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
