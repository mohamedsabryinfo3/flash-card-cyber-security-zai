// 🗄️ اتصال Neon المركزي — جميع دوال API تشارك هذا الملف
// يعمل على Vercel Functions (HTTPS) ويتصل بقاعدة Neon Postgres السحابية
const { neon } = require("@neondatabase/serverless");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set — أضف متغير البيئة في Vercel");
}

// عميل Neon بدون حالة (stateless) — آمن لإعادة الاستخدام بين الاستدعاءات
const sql = neon(process.env.DATABASE_URL);

// إنشاء الجداول تلقائيًا عند أول استدعاء (idempotent)
let schemaReady = null;
async function ensureSchema() {
  if (schemaReady) return schemaReady;
  schemaReady = (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS words (
        id SERIAL PRIMARY KEY,
        word_key TEXT UNIQUE NOT NULL,
        en TEXT NOT NULL,
        ar TEXT NOT NULL,
        cat TEXT NOT NULL DEFAULT 'عام',
        is_default BOOLEAN NOT NULL DEFAULT false,
        hidden BOOLEAN NOT NULL DEFAULT false,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
    await sql`
      CREATE TABLE IF NOT EXISTS images (
        word_key TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        source TEXT NOT NULL DEFAULT 'fetched',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
    await sql`
      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY DEFAULT 1,
        order_mode TEXT NOT NULL DEFAULT 'shuffle',
        manual_order TEXT[] NOT NULL DEFAULT '{}',
        theme TEXT,
        lang TEXT,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
    await sql`INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING`;
    // ترقية آمنة لقواعد أُنشئت قبل إضافة أعمدة الثيم واللغة
    await sql`ALTER TABLE settings ADD COLUMN IF NOT EXISTS theme TEXT`;
    await sql`ALTER TABLE settings ADD COLUMN IF NOT EXISTS lang TEXT`;
  })().catch(e => { schemaReady = null; throw e; });
  return schemaReady;
}

/* الترحيل الأولي التلقائي: عند أول استدعاء على قاعدة فارغة تُزرع الكلمات
   الافتراضية الـ42 وصورها المدمجة — إدراج دفعي واحد لكل جدول (سريع حتى على Cold Start) */
let seeded = false;
async function seedIfEmpty() {
  if (seeded) return;
  const r = await sql`SELECT COUNT(*)::int AS c FROM words WHERE is_default = true`;
  if (r[0].c > 0) { seeded = true; return; }

  const words = require("./seed-words.json");
  const images = require("./seed-images.json");

  const ks = [], ens = [], ars = [], cats = [], ords = [];
  words.forEach((w, i) => {
    const k = (w.en || "").trim().toLowerCase();
    if (!k) return;
    ks.push(k); ens.push(w.en.trim()); ars.push(w.ar.trim()); cats.push((w.cat || "عام").trim()); ords.push(i + 1);
  });
  if (ks.length) {
    // jsonb payload واحد — يعمل على Neon وPGlite بلا اختلاف تواقيع UNNEST
    await sql`
      INSERT INTO words (word_key, en, ar, cat, is_default, sort_order)
      SELECT lower(r->>'en'), r->>'en', r->>'ar', COALESCE(NULLIF(r->>'cat',''), 'عام'), true, (r->>'i')::int
      FROM jsonb_array_elements(${JSON.stringify(
        ks.map((_, i2) => ({ en: ens[i2], ar: ars[i2], cat: cats[i2], i: ords[i2] }))
      )}::jsonb) AS r
      ON CONFLICT (word_key) DO UPDATE
        SET en = EXCLUDED.en, ar = EXCLUDED.ar, cat = EXCLUDED.cat, is_default = true`;
  }

  const imgEntries = Object.entries(images);
  if (imgEntries.length) {
    await sql`
      INSERT INTO images (word_key, data, source)
      SELECT r->>'k', r->>'d', 'embedded'
      FROM jsonb_array_elements(${JSON.stringify(
        imgEntries.map(([k, d]) => ({ k, d }))
      )}::jsonb) AS r
      ON CONFLICT (word_key) DO NOTHING`;
  }
  seeded = true;
}

module.exports = { sql, ensureSchema, seedIfEmpty };
