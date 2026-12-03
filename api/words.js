// ✏️ POST /api/words — إضافة كلمة أو تعديلها أو حذفها (منطق موحد حسب action)
// body: { action: "add" | "update" | "delete" | "restore" | "migrate", ... }
const { sql, ensureSchema, seedIfEmpty } = require("./db");

const key = s => (s || "").toString().trim().toLowerCase();

function json(res, code, body) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(code).json(body);
}

module.exports = async (req, res) => {
  // Vercel يرسل OPTIONS للكشف المسبق
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "POST") return json(res, 405, { ok: false, error: "POST only" });

  let body = {};
  try { body = typeof req.body === "object" && req.body ? req.body : JSON.parse(req.body || "{}"); }
  catch (e) { return json(res, 400, { ok: false, error: "bad json" }); }

  try {
    await ensureSchema();
    await seedIfEmpty(); // أول تشغيل؟ تُزرع الافتراضيات تلقائيًا

    /* ترحيل بيانات متصفح المستخدم القديمة (LocalStorage) إلى Neon — مرة واحدة */
    if (body.action === "migrate") {
      const { custom = [], hidden = [], edits = {} } = body;
      let added = 0, edited = 0, hid = 0;
      const currentOrder = await sql`SELECT COALESCE(MAX(sort_order), 0) AS m FROM words WHERE is_default = false`;
      let nextOrder = Number(currentOrder[0].m || 0) + (Array.isArray(custom) ? custom.length : 0);
      for (const w of custom) {
        if (!w || !w.en || !w.ar) continue;
        const k = key(w.en);
        await sql`
          INSERT INTO words (word_key, en, ar, cat, is_default, sort_order)
          VALUES (${k}, ${w.en.trim()}, ${w.ar.trim()}, ${(w.cat || "عام").trim()}, false, ${nextOrder--})
          ON CONFLICT (word_key) DO UPDATE SET en = EXCLUDED.en, ar = EXCLUDED.ar, cat = EXCLUDED.cat`;
        added++;
      }
      for (const k of hidden) {
        await sql`UPDATE words SET hidden = true WHERE word_key = ${k}`;
        hid++;
      }
      for (const [oldK, e] of Object.entries(edits)) {
        if (!e || !e.en) continue;
        // تعديل كلمة افتراضية: المفتاح يتغير لو تغيّر نصها
        const nk = key(e.en);
        await sql`UPDATE words SET hidden = false, word_key = ${nk}, en = ${e.en.trim()}, ar = ${(e.ar || "").trim()}, cat = ${(e.cat || "عام").trim()} WHERE word_key = ${oldK}`;
        await sql`UPDATE images SET word_key = ${nk} WHERE word_key = ${oldK} AND NOT EXISTS (SELECT 1 FROM images WHERE word_key = ${nk})`;
        edited++;
      }
      const { userImages = {}, fetchedImages = {} } = body;
      let imgs = 0;
      for (const [k, data] of Object.entries(userImages)) {
        const wk = k.startsWith("user:") ? k.slice(5) : k;
        await sql`
          INSERT INTO images (word_key, data, source) VALUES (${wk}, ${data}, 'user')
          ON CONFLICT (word_key) DO UPDATE SET data = EXCLUDED.data, source = 'user', updated_at = now()`;
        imgs++;
      }
      for (const [k, data] of Object.entries(fetchedImages)) {
        await sql`
          INSERT INTO images (word_key, data, source) VALUES (${k}, ${data}, 'fetched')
          ON CONFLICT (word_key) DO UPDATE SET data = EXCLUDED.data, source = 'fetched', updated_at = now()`;
        imgs++;
      }
      return json(res, 200, { ok: true, migrated: { words: added, edits: edited, hidden: hid, images: imgs } });
    }

    /* إضافة كلمة جديدة */
    if (body.action === "add") {
      const { en, ar, cat } = body;
      if (!en || !ar) return json(res, 400, { ok: false, error: "missing fields" });
      const k = key(en);
      const dup = await sql`SELECT 1 FROM words WHERE word_key = ${k}`;
      if (dup.length) return json(res, 409, { ok: false, error: "duplicate" });
      const maxOrder = await sql`SELECT COALESCE(MAX(sort_order), 0) + 1 AS m FROM words WHERE is_default = false`;
      await sql`
        INSERT INTO words (word_key, en, ar, cat, is_default, sort_order)
        VALUES (${k}, ${en.trim()}, ${ar.trim()}, ${(cat || "عام").trim()}, false, ${maxOrder[0].m})`;
      return json(res, 200, { ok: true });
    }

    /* تعديل كلمة (مفتاح قديم → قيم جديدة) */
    if (body.action === "update") {
      const { oldKey, en, ar, cat } = body;
      if (!oldKey || !en || !ar) return json(res, 400, { ok: false, error: "missing fields" });
      const nk = key(en);
      if (nk !== oldKey) {
        const dup = await sql`SELECT 1 FROM words WHERE word_key = ${nk}`;
        if (dup.length) return json(res, 409, { ok: false, error: "duplicate" });
      }
      await sql`
        UPDATE words SET word_key = ${nk}, en = ${en.trim()}, ar = ${ar.trim()}, cat = ${(cat || "عام").trim()}
        WHERE word_key = ${oldKey}`;
      if (nk !== oldKey) {
        await sql`UPDATE images SET word_key = ${nk} WHERE word_key = ${oldKey} AND NOT EXISTS (SELECT 1 FROM images WHERE word_key = ${nk})`;
      }
      return json(res, 200, { ok: true });
    }

    /* حذف كلمة (إخفاء لو افتراضية / حذف فعلي لو إضافة مستخدم) */
    if (body.action === "delete") {
      const k = key(body.en || "");
      if (!k) return json(res, 400, { ok: false, error: "missing key" });
      const rows = await sql`SELECT is_default FROM words WHERE word_key = ${k}`;
      if (!rows.length) return json(res, 404, { ok: false, error: "not found" });
      if (rows[0].is_default) {
        await sql`UPDATE words SET hidden = true WHERE word_key = ${k}`;
      } else {
        await sql`DELETE FROM words WHERE word_key = ${k}`;
        await sql`DELETE FROM images WHERE word_key = ${k} AND source = 'user'`;
      }
      return json(res, 200, { ok: true });
    }

    /* استعادة القائمة الافتراضية: إلغاء الإخفاء + حذف إضافات المستخدم */
    if (body.action === "restore") {
      await sql`DELETE FROM words WHERE is_default = false`;
      await sql`UPDATE words SET hidden = false WHERE is_default = true`;
      await sql`DELETE FROM images WHERE source = 'user'`;
      return json(res, 200, { ok: true });
    }

    /* استيراد دفعي (زر الاستيراد) — نفس سلوك الواجهة: كلمات جديدة فقط */
    if (body.action === "import") {
      const arr = Array.isArray(body.words) ? body.words : [];
      let added = 0;
      // الإدخال العكسي يحافظ على ترتيب الملف عند عرض الأحدث أولًا.
      for (const w of arr.slice().reverse()) {
        if (!w || !w.en || !w.ar) continue;
        const k = key(w.en);
        const dup = await sql`SELECT 1 FROM words WHERE word_key = ${k}`;
        if (dup.length) continue;
        const maxOrder = await sql`SELECT COALESCE(MAX(sort_order), 0) + 1 AS m FROM words WHERE is_default = false`;
        await sql`
          INSERT INTO words (word_key, en, ar, cat, is_default, sort_order)
          VALUES (${k}, ${w.en.trim()}, ${w.ar.trim()}, ${(w.cat || "عام").trim()}, false, ${maxOrder[0].m})`;
        added++;
      }
      return json(res, 200, { ok: true, added });
    }

    return json(res, 400, { ok: false, error: "unknown action" });
  } catch (e) {
    return json(res, 500, { ok: false, error: String(e && e.message || e) });
  }
};
