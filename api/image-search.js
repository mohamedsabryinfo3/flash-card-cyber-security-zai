// POST /api/image-search — Google Images results via SerpApi.
// The provider key stays on the server in SERPAPI_KEY; it is never sent to the browser.
module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "POST only" });
  }

  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      error: "Google Images search is not configured. Add SERPAPI_KEY to the Vercel environment variables."
    });
  }

  let body = {};
  try {
    body = req.body && typeof req.body === "object"
      ? req.body
      : JSON.parse(req.body || "{}");
  } catch (_) {
    return res.status(400).json({ ok: false, error: "Invalid JSON body" });
  }

  const term = String(body.term || "").trim().slice(0, 120);
  const query = String(body.query || (term ? `"${term.replace(/"/g, "")}" photo` : ""))
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 240);
  const limit = Math.max(1, Math.min(24, Number.parseInt(body.limit, 10) || 18));

  if (!term || !query) {
    return res.status(400).json({ ok: false, error: "A vocabulary term and image query are required" });
  }

  const endpoint = new URL("https://serpapi.com/search.json");
  endpoint.searchParams.set("engine", "google_images");
  endpoint.searchParams.set("q", query);
  endpoint.searchParams.set("api_key", apiKey);
  endpoint.searchParams.set("hl", "en");
  endpoint.searchParams.set("gl", "eg");
  endpoint.searchParams.set("ijn", "0");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const upstream = await fetch(endpoint.toString(), { signal: controller.signal });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok || payload.error) {
      const status = upstream.status === 429 ? 429 : 502;
      return res.status(status).json({
        ok: false,
        error: upstream.status === 429
          ? "Google Images provider rate limit reached. Try again later."
          : "Google Images provider could not complete the search. Check the SerpApi account and API key."
      });
    }

    const results = (Array.isArray(payload.images_results) ? payload.images_results : [])
      .filter(item => item && item.unsafe !== true)
      .map(item => {
        const thumbnail = String(item.thumbnail || "");
        const original = String(item.original || thumbnail);
        const link = String(item.link || "");
        if (!/^https:\/\//i.test(thumbnail)) return null;
        return {
          title: String(item.title || item.source || "Google Images result").slice(0, 300),
          thumbnail,
          original: /^https:\/\//i.test(original) ? original : thumbnail,
          link: /^https:\/\//i.test(link) ? link : ( /^https:\/\//i.test(original) ? original : thumbnail ),
          source: String(item.source || "").slice(0, 160),
          license_details_url: String(item.license_details_url || "")
        };
      })
      .filter(Boolean)
      .slice(0, limit)
      .map(item => ({
        title: item.title,
        thumb: item.thumbnail,
        originalUrl: item.original,
        sourceUrl: item.link,
        source: item.source,
        license: "",
        licenseUrl: item.license_details_url,
        creator: item.source,
        description: item.title,
        tags: [],
        matchedQuery: query,
        sourceType: "Google Images"
      }));

    return res.status(200).json({ ok: true, term, query, results });
  } catch (error) {
    const timedOut = error && error.name === "AbortError";
    return res.status(504).json({
      ok: false,
      error: timedOut ? "Google Images search timed out. Try again." : "Unable to reach Google Images provider."
    });
  } finally {
    clearTimeout(timeout);
  }
};