/*
 * Cybersecurity Flashcards — Image Studio v1.1
 * Add after the existing inline application script in index.html.
 * Compatible with the current static/localStorage implementation.
 */
(() => {
  'use strict';

  const VERSION = '1.1.0';
  const META_KEY = 'cyberFlashcards_v2_imageMeta';
  const MAP_URL = './image-map.json';
  const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
  const OUTPUT_SIDE = 640;
  const OUTPUT_QUALITY = 0.84;

  const I18N = {
    ar: {
      button: 'استوديو الصور', title: 'استوديو صور المصطلحات', subtitle: 'ابحث عن صورة دقيقة، اعتمدها، أو ارفع رسمك الخاص.',
      localNotice: 'الصور التي تعتمدها أو ترفعها تُحفظ في Neon وتظهر على أجهزتك، وتنتقل بطاقتها تلقائيًا لأول «ترتيبي».',
      term: 'المصطلح', chooseTerm: 'اختر مصطلحًا', query: 'وصف البحث الدلالي', search: 'بحث في Wikimedia Commons', searching: 'جارٍ البحث…',
      upload: 'رفع صورة', uploadHint: 'PNG / JPG / WebP — حتى 8 MB. سنحوّلها إلى WebP ونحسّن حجمها.',
      copyPrompt: 'نسخ وصف توليد صورة بالذكاء الاصطناعي', export: 'تصدير ملف الصور', restore: 'استعادة الصورة الافتراضية',
      results: 'نتائج الصور', noResults: 'لم نعثر على نتائج مناسبة. جرّب وصفًا أدق أو ارفع صورة بنفسك.',
      useImage: 'اعتماد الصورة', selected: 'الصورة الحالية', noImage: 'لا توجد صورة مختارة لهذا المصطلح بعد.',
      license: 'الترخيص', creator: 'المؤلف', source: 'المصدر', viewSource: 'فتح المصدر', attribution: 'نسب العمل',
      statusReady: 'تم حفظ الصورة في Neon وتقديم البطاقة إلى أول «ترتيبي».', autoSearching: 'جارٍ جلب صور مرتبطة بالمعنى تلقائيًا…', autoFound: 'عُثر على اقتراح مناسب وتم ربطه بالبطاقة تلقائيًا. يمكنك تغييره من النتائج.', autoNeedsReview: 'ظهرت نتائج، لكن لا توجد صورة بثقة كافية للاعتماد التلقائي. اختر الأنسب.', autoNoMatch: 'لم نجد تطابقًا موثوقًا. لن نعرض صورة عشوائية؛ جرّب وصفًا أدق أو ارفع صورة.', statusExport: 'تم تنزيل image-map.json. ارفعه إلى جذر المستودع لنشر الصور.',
      statusUpload: 'تم تحسين الصورة وحفظها في Neon، وانتقلت البطاقة إلى أول «ترتيبي».',
      statusRestore: 'تمت استعادة الصورة الافتراضية.', statusPrompt: 'تم نسخ وصف الصورة.', statusError: 'تعذر إكمال العملية. تحقق من الاتصال وحاول مرة أخرى.',
      uploadAsset: 'تنزيل صورة WebP المحسّنة', currentBrowser: 'الصورة الشخصية المحفوظة', published: 'من ملف الموقع',
      close: 'إغلاق', promptLabel: 'وصف بصري مقترح', noTerms: 'لم أتمكن من قراءة قائمة الكلمات. أغلق النافذة وأعد المحاولة.',
      uploadError: 'نوع الملف غير مدعوم أو حجمه أكبر من 8 MB. استخدم JPG أو PNG أو WebP.',
      imageMap: 'ملف النشر', publishGuide: 'بعد التنزيل: ارفع image-map.json إلى جذر المشروع، وارفع صور WebP إلى مجلد images، ثم ارفع image-studio.js وأضف سطر الربط إلى index.html.',
      searchHint: 'نبحث عن صور تقنية مرتبطة بسياق الأمن السيبراني، وليس عن صور عامة للكلمة فقط.',
      uploadSource: 'صورة مرفوعة بواسطتك', semantic: 'وصف المعنى', generating: 'لا يتم توليد الصور داخل الموقع؛ انسخ الوصف إلى مولّد الصور الذي تستخدمه.',
    },
    en: {
      button: 'Image Studio', title: 'Cybersecurity Image Studio', subtitle: 'Find a relevant visual, approve it, or upload your own illustration.',
      localNotice: 'Images you approve or upload are saved to Neon, shared across your devices, and moved to the top of My Order.',
      term: 'Vocabulary term', chooseTerm: 'Select a term', query: 'Semantic search description', search: 'Search Wikimedia Commons', searching: 'Searching…',
      upload: 'Upload image', uploadHint: 'PNG / JPG / WebP — up to 8 MB. Images are converted to optimized WebP.',
      copyPrompt: 'Copy AI illustration prompt', export: 'Export image map', restore: 'Restore default image',
      results: 'Image results', noResults: 'No suitable results found. Try a more specific description or upload your own image.',
      useImage: 'Use this image', selected: 'Current image', noImage: 'No image selected for this term yet.',
      license: 'License', creator: 'Creator', source: 'Source', viewSource: 'Open source', attribution: 'Attribution',
      statusReady: 'Image saved to Neon; its card is now first in My Order.', autoSearching: 'Automatically searching for meaning-matched visuals…', autoFound: 'A strong match was found and linked to this card. You can replace it from the results.', autoNeedsReview: 'Results found, but none is confident enough for automatic approval. Choose the best match.', autoNoMatch: 'No trustworthy match found. We will not attach a random image; refine the query or upload one.', statusExport: 'image-map.json downloaded. Upload it to the repository root to publish.',
      statusUpload: 'Image optimized and saved to Neon; its card is first in My Order.',
      statusRestore: 'Default image restored.', statusPrompt: 'Image prompt copied.', statusError: 'The operation failed. Check your connection and try again.',
      uploadAsset: 'Download optimized WebP', currentBrowser: 'Saved custom image', published: 'From site image map',
      close: 'Close', promptLabel: 'Suggested visual prompt', noTerms: 'Could not read the vocabulary list. Close and try again.',
      uploadError: 'Unsupported file type or file larger than 8 MB. Use JPG, PNG, or WebP.',
      noResults: 'No matching images found. We tried the main term and alternate search phrases. Use a shorter query or upload an image.',
      imageMap: 'Publishing file', publishGuide: 'After download: upload image-map.json to the project root, WebP images to /images, then add image-studio.js and its script tag to index.html.',
      searchHint: 'Search prioritizes cybersecurity-relevant diagrams and illustrations rather than generic word matches.',
      uploadSource: 'User-uploaded image', semantic: 'Meaning description', generating: 'Image generation is not performed in this site. Copy the prompt to your preferred image generator.',
    }
  };

  const SEMANTIC_HINTS = [
    [/phishing|spear phishing|whaling/i, 'cybersecurity phishing email attack, deceptive message, malicious link and fake login page, educational security illustration'],
    [/ransomware/i, 'ransomware attack, encrypted files, ransom note, endpoint security awareness illustration'],
    [/malware|virus|worm|trojan|spyware|rootkit|keylogger|adware/i, 'malware infection on computer endpoint, malicious code and security alert, educational cybersecurity illustration'],
    [/ddos|denial.of.service/i, 'distributed denial of service attack, many infected devices sending traffic to one server, network security diagram'],
    [/firewall/i, 'network firewall architecture, trusted and untrusted network zones, allowed and blocked packets, educational diagram'],
    [/dns/i, 'DNS name resolution flow, client, recursive resolver, root and authoritative name server, IP address response diagram'],
    [/dhcp/i, 'DHCP DORA process, discover offer request acknowledge, client and DHCP server network diagram'],
    [/nat|network address translation/i, 'NAT network address translation, private LAN addresses translated to public IP, router diagram'],
    [/vpn/i, 'VPN encrypted tunnel between remote client and corporate network, network security diagram'],
    [/encryption|cryptography/i, 'plaintext transformed into ciphertext using cryptographic key, encryption process educational diagram'],
    [/decryption/i, 'ciphertext transformed back to plaintext using a decryption key, cryptography educational diagram'],
    [/hash|hashing/i, 'file input passed through cryptographic hash function to fixed length digest, integrity verification diagram'],
    [/mfa|two.factor|multi.factor/i, 'multi factor authentication login with password and authenticator app or security key, educational illustration'],
    [/authentication|biometric/i, 'identity authentication process, fingerprint or security token verification, cybersecurity illustration'],
    [/siem/i, 'SIEM security operations center, logs from multiple sources, correlation engine and alert dashboard, SOC diagram'],
    [/edr/i, 'endpoint detection and response, endpoint telemetry, threat detection and analyst response workflow diagram'],
    [/ids|intrusion detection/i, 'intrusion detection system monitoring network traffic and raising security alerts, diagram'],
    [/ips|intrusion prevention/i, 'intrusion prevention system blocking malicious network traffic inline, network security diagram'],
    [/incident response/i, 'cybersecurity incident response lifecycle preparation detection containment eradication recovery diagram'],
    [/data breach/i, 'data breach, unauthorized access to sensitive database records, cybersecurity illustration'],
    [/sql injection/i, 'SQL injection attack against a web application database, malicious input and vulnerable query, educational diagram'],
    [/cross.site scripting|\bxss\b/i, 'cross site scripting XSS attack, malicious script injected into a web page, browser and server diagram'],
    [/social engineering/i, 'social engineering attack, attacker manipulating a user to reveal credentials, security awareness illustration'],
    [/backup/i, 'secure data backup workflow, source server replicated to protected offline backup storage diagram'],
    [/vulnerability|exploit|zero.day/i, 'software vulnerability and exploit concept, vulnerable application and security patch illustration'],
    [/patch management|\bpatch\b/i, 'software patch management lifecycle, identify update test deploy and verify security patches diagram'],
    [/penetration testing|ethical hacker/i, 'authorized penetration testing workflow, security tester assessing a system with permission, professional illustration'],
    [/proxy/i, 'proxy server between client and internet, forwarded web requests network diagram'],
    [/threat intelligence/i, 'cyber threat intelligence feeds, indicators of compromise and analyst correlation diagram'],
    [/digital forensics/i, 'digital forensics evidence collection, disk image, chain of custody and forensic analysis workstation'],
    [/password/i, 'secure password authentication, password vault and salted hash concept, cybersecurity illustration'],
    [/reconnaissance|\brecon\b/i, 'cybersecurity network reconnaissance, authorized network discovery, host discovery, port scanning, Nmap and OSINT workflow diagram'],
    [/osint|open.source intelligence/i, 'open source intelligence OSINT collection and analysis workflow, public information sources and analyst'],
    [/port scanning|\bnmap\b/i, 'network port scanning with Nmap, host discovery and open TCP ports visualization'],
    [/privilege escalation/i, 'cybersecurity privilege escalation attack path, low privilege account gaining elevated system permissions diagram'],
    [/zero trust/i, 'zero trust security model, continuous identity verification and least privilege access architecture'],
    [/risk assessment|risk management/i, 'cybersecurity risk assessment, likelihood impact risk matrix and mitigation process'],
    [/security control|control type/i, 'cybersecurity security controls preventive detective corrective and compensating controls diagram'],
    [/factor|factors/i, 'authentication factors knowledge possession inherence multi factor authentication diagram'],
    [/engaging/i, 'cybersecurity security awareness engagement phishing simulation training interaction'],
  ];

  const STYLE = 'Create a clear premium educational cybersecurity illustration for a professional Security+ vocabulary flashcard. Modern navy blue, cyan and white palette, clean isometric or crisp vector style, one central visual metaphor, uncluttered composition, high contrast, square 1:1 crop, no words, no letters, no numbers, no logos, no watermark, technically accurate.';

  let publishedImages = {};
  let metadata = readJSON(localStorage.getItem(META_KEY), {});
  let selectedTerm = '';
  let temporaryWord = null;
  let returnToAddModal = false;
  let selectedAssetBlob = null;
  let selectedAssetName = '';
  let lastResults = [];
  let lastActiveImage = null;
  let autoSearchTimer = null;
  let searchSequence = 0;
  let activeSearchController = null;

  function readJSON(raw, fallback) {
    try { const value = JSON.parse(raw); return value && typeof value === 'object' ? value : fallback; }
    catch (_) { return fallback; }
  }
  function lang() {
    const htmlLang = (document.documentElement.lang || '').toLowerCase();
    return htmlLang.startsWith('en') ? 'en' : 'ar';
  }
  function tr(key) { return (I18N[lang()] || I18N.ar)[key] || I18N.ar[key] || key; }
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function cleanHTML(value) {
    const box = document.createElement('div');
    box.innerHTML = String(value || '');
    return (box.textContent || box.innerText || '').replace(/\s+/g, ' ').trim();
  }
  function extractHref(value) {
    const box = document.createElement('div');
    box.innerHTML = String(value || '');
    const anchor = box.querySelector('a[href]');
    const href = anchor ? anchor.getAttribute('href') : String(value || '').trim();
    return /^https:\/\//i.test(href) ? href : '';
  }
  function wordKey(value) {
    try { if (typeof key === 'function') return key(value); } catch (_) {}
    return String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function getWords() {
    try {
      if (typeof words !== 'undefined' && Array.isArray(words)) {
        const list = words.map(w => ({ en: String(w.en || '').trim(), ar: String(w.ar || '').trim(), cat: String(w.cat || '') }))
          .filter(w => w.en);
        if (list.length) return list;
      }
    } catch (_) {}
    const found = [];
    document.querySelectorAll('.card[data-k]').forEach(card => {
      const en = card.getAttribute('data-k');
      if (en && !found.some(w => wordKey(w.en) === wordKey(en))) found.push({ en, ar: '', cat: '' });
    });
    return found;
  }
  function activeCustomImages() {
    try {
      if (typeof userImgs !== 'undefined' && userImgs) return userImgs;
    } catch (_) {}
    return {};
  }
  function saveMetadata() {
    try { localStorage.setItem(META_KEY, JSON.stringify(metadata)); return true; }
    catch (_) { setStatus(tr('statusError'), true); return false; }
  }
  function getWord(term) {
    if (temporaryWord && wordKey(temporaryWord.en) === wordKey(term)) return temporaryWord;
    const saved = getWords().find(item => wordKey(item.en) === wordKey(term));
    if (saved) return saved;
    return { en: String(term || ''), ar: '', cat: '' };
  }
  function getMeaning(term) {
    const value = String(term || '').trim();
    const match = SEMANTIC_HINTS.find(([pattern]) => pattern.test(value));
    if (match) return match[1];
    const word = getWord(value);
    const category = String(word.cat || '').toLowerCase();
    const arabic = String(word.ar || '').trim();
    let context = 'cybersecurity Security+ concept';
    if (/attack|هجمات/.test(category)) context = 'cybersecurity attack technique';
    else if (/malware|برمجيات خبيثة/.test(category)) context = 'malware and endpoint threat';
    else if (/encryption|مصادقة|تشفير/.test(category)) context = 'cryptography and identity security';
    else if (/tool|اختراق|أدوات/.test(category)) context = 'cybersecurity tool or assessment technique';
    return `${value}${arabic ? ' (' + arabic + ')' : ''}, ${context}, technical educational diagram`;
  }
  function buildQuery(term) {
    const word = getWord(term);
    const meaning = getMeaning(term);
    return `${word.en}${word.ar ? ' — ' + word.ar : ''}: ${meaning}`;
  }

  const COMMONS_SEARCH_ALIASES = {
    phishing: ['phishing email', 'email phishing attack', 'fake login phishing'],
    'spear phishing': ['spear phishing email', 'targeted phishing'],
    'ddos attack': ['DDoS attack', 'distributed denial of service'],
    ddos: ['DDoS attack', 'distributed denial of service'],
    ransomware: ['ransomware attack', 'encrypted files ransom note'],
    malware: ['malware computer virus', 'malicious software computer'],
    firewall: ['network firewall', 'firewall network security diagram'],
    dns: ['DNS server', 'domain name system diagram'],
    dhcp: ['DHCP network diagram', 'DHCP DORA process'],
    nat: ['network address translation diagram', 'NAT router network'],
    vpn: ['VPN encrypted tunnel diagram', 'virtual private network'],
    encryption: ['data encryption diagram', 'plaintext ciphertext cryptography'],
    decryption: ['data decryption diagram', 'ciphertext plaintext key'],
    hashing: ['cryptographic hash function diagram', 'file hash integrity'],
    hash: ['cryptographic hash function diagram', 'file hash integrity'],
    siem: ['SIEM dashboard security operations center', 'security information event management'],
    edr: ['endpoint detection response cybersecurity', 'EDR endpoint security'],
    ids: ['intrusion detection system network diagram', 'IDS cybersecurity'],
    ips: ['intrusion prevention system network diagram', 'IPS cybersecurity'],
    'sql injection': ['SQL injection attack diagram', 'SQL injection web application'],
    'cross site scripting': ['cross site scripting XSS diagram', 'XSS web security'],
    xss: ['cross site scripting XSS diagram', 'XSS web security'],
    'social engineering': ['social engineering cyber attack', 'social engineering phishing'],
    'data breach': ['data breach cybersecurity', 'database data breach illustration'],
    'incident response': ['cybersecurity incident response lifecycle', 'incident response SOC diagram'],
    'digital forensics': ['digital forensics investigation', 'computer forensic evidence'],
    'threat intelligence': ['cyber threat intelligence diagram', 'indicators of compromise CTI'],
    'penetration testing': ['penetration testing cybersecurity', 'ethical hacking security testing'],
    biometrics: ['biometric authentication fingerprint', 'fingerprint security authentication'],
    authentication: ['user authentication security', 'multi factor authentication'],
    mfa: ['multi factor authentication', 'MFA security login'],
    backup: ['data backup server storage', 'offline backup cybersecurity'],
    'proxy server': ['proxy server network diagram', 'forward proxy diagram'],
    'zero day': ['zero day vulnerability cybersecurity', 'zero day exploit diagram'],
    vulnerability: ['software vulnerability cybersecurity', 'security vulnerability illustration'],
    exploit: ['software exploit cybersecurity', 'vulnerability exploit diagram'],
    botnet: ['botnet network infected computers', 'botnet command and control diagram'],
    keylogger: ['keylogger malware computer', 'keystroke logger cybersecurity'],
    rootkit: ['rootkit malware operating system', 'rootkit cybersecurity diagram'],
    'brute force attack': ['brute force password attack', 'password guessing attack diagram'],
    reconnaissance: ['cyber reconnaissance', 'network reconnaissance', 'network scanning', 'network port scanning Nmap', 'port scanning', 'Nmap network scanner', 'OSINT cybersecurity'],
    recon: ['cyber reconnaissance', 'network reconnaissance', 'port scanning', 'Nmap'],
    osint: ['open source intelligence OSINT', 'OSINT investigation workflow'],
    'dark web': ['dark web Tor network', 'darknet cybersecurity illustration'],
    'patch management': ['software patch management', 'security update deployment'],
    'threat intelligence': ['cyber threat intelligence', 'indicators of compromise'],
    'incident response': ['cyber incident response workflow', 'security incident containment'],
    'digital forensics': ['digital forensic investigation', 'computer forensics evidence'],
    'data breach': ['data breach computer security', 'database breach cybersecurity'],
    'trojan horse': ['trojan malware computer', 'trojan horse cybersecurity'],
    virus: ['computer virus malware', 'malicious code infection'],
    worm: ['computer worm malware', 'self propagating malware'],
    spyware: ['spyware malware computer', 'computer surveillance malware'],
    adware: ['adware malware computer', 'unwanted advertising software'],
    hacking: ['computer hacking cybersecurity', 'cyber attack computer system'],
    'ethical hacker': ['ethical hacking penetration testing', 'authorized security testing'],
    'intrusion detection system': ['intrusion detection system network', 'IDS security monitoring diagram'],
    antivirus: ['antivirus malware detection', 'endpoint antivirus security'],
    factors: ['authentication factors cybersecurity', 'knowledge possession inherence authentication'],
    engaging: ['cybersecurity awareness engagement', 'security awareness phishing simulation'],
  };

  function buildSearchQueries(term, userQuery) {
    const word = getWord(term);
    const key = wordKey(term);
    const aliases = COMMONS_SEARCH_ALIASES[key] || [];
    const variants = [];

    // Search short, concrete phrases first. Long natural-language prompts are
    // excellent for image generation but poor for file-name/media-index search.
    if (aliases.length) variants.push(...aliases);
    variants.push(String(term || '').trim());
    if (word.ar && word.ar !== term) variants.push(word.ar + ' cybersecurity');

    const cleaned = String(userQuery || '').replace(/category\s*:.*/i, ' ').replace(/[,:;()]/g, ' ');
    const stop = new Set(['the','and','for','with','from','into','using','that','this','concept','cybersecurity','security','computer','educational','illustration','diagram','process','training','technical','category','attack','diagram']);
    const meaningful = cleaned.split(/\s+/).filter(token => token.length > 2 && !stop.has(token.toLowerCase()));
    if (meaningful.length) variants.push(meaningful.slice(0, 3).join(' '));
    variants.push(`${term} cybersecurity`);

    const seen = new Set();
    return variants.map(q => q.replace(/\s+/g, ' ').trim()).filter(q => {
      const normalized = q.toLowerCase();
      if (!normalized || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    }).slice(0, 5);
  }

  function relevanceForImage(item, term) {
    const key = wordKey(term);
    const aliases = COMMONS_SEARCH_ALIASES[key] || [];
    const title = String(item.title || '').toLowerCase();
    const description = String(item.description || '').toLowerCase();
    const tags = Array.isArray(item.tags) ? item.tags.join(' ').toLowerCase() : '';
    const all = `${title} ${description} ${tags}`;
    let score = 0;
    if (title.includes(String(term || '').toLowerCase())) score += 5;
    if (description.includes(String(term || '').toLowerCase())) score += 4;
    for (const phrase of aliases) {
      const normalized = phrase.toLowerCase();
      if (title.includes(normalized)) score += 5;
      else if (description.includes(normalized) || tags.includes(normalized)) score += 3;
      const tokens = normalized.split(/\s+/).filter(token => token.length > 3 && !['cybersecurity','security','diagram','attack','computer'].includes(token));
      for (const token of tokens) {
        if (title.includes(token)) score += 2;
        else if (all.includes(token)) score += 1;
      }
    }
    if (item.license) score += 0.5;
    if (item.description) score += 0.5;

    // Prevent ambiguous "reconnaissance" from selecting military photographs.
    if (/reconnaissance|\brecon\b/.test(key) && /military|regimental|army|soldier|battalion|detachment|battlefield|combat|infantry|warfare/.test(all)) {
      score = -100;
    }
    // A single generic stock photograph is not a meaningful technical match.
    if (!/firewall|phishing|malware|network|computer|server|cyber|security|scan|port|nmap|osint|crypt|password|database|forensic|incident|endpoint|authentication|encryption|threat|vulnerability|exploit/i.test(all)
      && /cybersecurity|computer security|information security/.test(String(getMeaning(term)))) score -= 2;
    return score;
  }

  function mayAutoApprove(item, term) {
    const k = wordKey(term);
    const custom = activeCustomImages()['user:' + k];
    if (custom || publishedImages[k] || (metadata[k] && !metadata[k].autoFetched)) return false; // never replace a user-approved image
    try { if (typeof WORD_IMAGES !== 'undefined' && WORD_IMAGES[k]) return false; } catch (_) {}
    return Number(item.relevanceScore || 0) >= 7;
  }

  async function searchOpenverse(query, signal) {
    const url = new URL('https://api.openverse.org/v1/images/');
    url.search = new URLSearchParams({ q: query, page_size: '12', license_type: 'all', mature: 'false' }).toString();
    const response = await fetch(url.toString(), { signal, mode: 'cors' });
    if (!response.ok) throw new Error(`Openverse HTTP ${response.status}`);
    const data = await response.json();
    return (Array.isArray(data.results) ? data.results : []).map(item => ({
      title: item.title || 'Openly licensed image',
      thumb: item.thumbnail || item.url,
      originalUrl: item.url || item.thumbnail,
      sourceUrl: item.foreign_landing_url || item.detail_url || item.url,
      license: item.license || '',
      licenseUrl: item.license_url || '',
      creator: item.creator || '',
      attribution: item.attribution || '',
      attributionRequired: item.attribution || '',
      description: (Array.isArray(item.tags) ? item.tags.map(tag => tag.name).join(' ') : ''),
      tags: Array.isArray(item.tags) ? item.tags.map(tag => tag.name) : [],
      matchedQuery: query,
      sourceType: 'Openverse'
    })).filter(item => item.thumb && /^https:\/\//i.test(item.thumb));
  }

  function probeImage(url, timeoutMs = 9000) {
    return new Promise(resolve => {
      const image = new Image();
      const timeout = setTimeout(() => { image.src = ''; resolve(false); }, timeoutMs);
      image.onload = () => { clearTimeout(timeout); resolve(true); };
      image.onerror = () => { clearTimeout(timeout); resolve(false); };
      image.referrerPolicy = 'no-referrer';
      image.src = url;
    });
  }

  // The flashcard app already calls fetchWikiThumb() automatically while a new
  // English term is typed or a card is rendered. Replace its ambiguous Wikipedia
  // page-summary lookup with the same cybersecurity-aware, licence-aware search.
  async function findBestThumbnailForCard(term) {
    const queryList = buildSearchQueries(term, buildQuery(term)).slice(0, 3);
    const found = new Map();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 26000);
    try {
      for (const phrase of queryList) {
        if (controller.signal.aborted) break;
        try {
          const url = new URL('https://commons.wikimedia.org/w/api.php');
          url.search = new URLSearchParams({
            action: 'query', generator: 'search', gsrsearch: phrase, gsrnamespace: '6',
            gsrlimit: '12', prop: 'imageinfo', iiprop: 'url|mime|extmetadata',
            iiurlwidth: '480', iiextmetadatafilter: 'ImageDescription|LicenseShortName|UsageTerms|Artist',
            format: 'json', origin: '*'
          }).toString();
          const response = await fetch(url.toString(), { signal: controller.signal, mode: 'cors' });
          if (!response.ok) continue;
          const data = await response.json();
          const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
          pages.forEach(page => {
            const info = page.imageinfo && page.imageinfo[0];
            if (!info || !/^image\/(jpeg|png|webp)$/i.test(info.mime || '')) return;
            const thumb = info.thumburl || info.url;
            if (!thumb || !/^https:\/\//i.test(thumb)) return;
            const ext = info.extmetadata || {};
            const title = String(page.title || '').replace(/^File:/i, '');
            const item = {
              title, thumb, description: cleanHTML(ext.ImageDescription && ext.ImageDescription.value || ''),
              license: cleanHTML(ext.LicenseShortName && ext.LicenseShortName.value || ext.UsageTerms && ext.UsageTerms.value || ''),
              creator: cleanHTML(ext.Artist && ext.Artist.value || ''), tags: [],
              sourceUrl: info.descriptionurl || '', originalUrl: info.url || thumb
            };
            const key = item.originalUrl.toLowerCase();
            if (!found.has(key)) found.set(key, item);
          });
          if (found.size >= 8) break;
        } catch (error) {
          if (controller.signal.aborted) break;
        }
      }
      if (found.size < 3 && !controller.signal.aborted) {
        for (const phrase of queryList.slice(0, 2)) {
          try {
            const results = await searchOpenverse(phrase, controller.signal);
            results.forEach(item => found.set(String(item.originalUrl || item.thumb).toLowerCase(), item));
            if (found.size >= 8) break;
          } catch (_) { if (controller.signal.aborted) break; }
        }
      }
      const ranked = [...found.values()].map(item => ({ ...item, relevanceScore: relevanceForImage(item, term) }))
        .filter(item => item.relevanceScore >= 7)
        .sort((a, b) => b.relevanceScore - a.relevanceScore);
      for (const item of ranked) {
        if (!await probeImage(item.thumb)) continue;
        const k = wordKey(term);
        // Keep attribution and licence details with every automatically fetched image.
        // The user can still replace it; this record is marked autoFetched, not manual approval.
        metadata[k] = Object.assign({}, metadata[k] || {}, {
          source: item.sourceType || 'Wikimedia Commons', sourceUrl: item.sourceUrl || '',
          originalUrl: item.originalUrl || item.thumb, license: item.license || '',
          licenseUrl: item.licenseUrl || '', creator: item.creator || '',
          attribution: item.attribution || '', attributionRequired: item.attributionRequired || '',
          title: item.title || '', alt: `${term} — ${getMeaning(term)}`,
          previewSrc: item.thumb, publishSrc: item.thumb, autoFetched: true,
          updatedAt: new Date().toISOString()
        });
        saveMetadata();
        return item.thumb;
      }
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  function installSemanticThumbnailProvider() {
    try {
      // لا نضع صورة بحث عشوائية على البطاقة تلقائيًا؛ المستخدم يختار واحدة من الاقتراحات الثلاثة.
      const currentImage = function (term) {
        try { return typeof wordImage === 'function' ? (wordImage(wordKey(term)) || null) : null; }
        catch (_) { return null; }
      };
      const noSilentThumb = function (term) { return Promise.resolve(currentImage(term)); };
      noSilentThumb.__cyberImageStudio = true;
      window.fetchWikiThumb = noSilentThumb;
      const noSilentFetch = function (term) { return Promise.resolve(currentImage(term)); };
      noSilentFetch.__cyberImageStudio = true;
      window.fetchWordImage = noSilentFetch;
    } catch (error) {
      console.warn('[Image Studio] Could not disable silent image assignment', error);
    }
  }

  function promptFor(term) {
    return `${STYLE}\nSubject: ${term}.\nVisual meaning: ${getMeaning(term)}.\nThe image must communicate the technical meaning accurately without relying on text.`;
  }
  async function saveLocalImage(term, src, meta) {
    const k = wordKey(term);
    if (!k || !src) return false;
    try {
      // On the hosted site, save centrally first. The shared helper also moves the card
      // to the first position and persists order_mode/manual_order in Neon.
      if (typeof saveSelectedImageAndPromote === 'function' && location.protocol !== 'file:') {
        await saveSelectedImageAndPromote(k, src);
      } else {
        const store = activeCustomImages();
        if (!store || typeof saveUserImgs !== 'function') throw new Error('Existing image storage is unavailable');
        store['user:' + k] = src;
        saveUserImgs();
        if (typeof promoteWordToManualFront === 'function') await promoteWordToManualFront(k);
      }
      metadata[k] = Object.assign({}, metadata[k] || {}, meta || {}, {
        previewSrc: src,
        updatedAt: new Date().toISOString(),
        localOnly: location.protocol === 'file:',
        savedToNeon: location.protocol !== 'file:'
      });
      saveMetadata();
      if (typeof applyWordImgToCards === 'function') applyWordImgToCards(k, src);
      if (typeof render === 'function') render();
      return true;
    } catch (error) {
      console.error('[Image Studio] Could not save image', error);
      setStatus(tr('statusError') + (error && error.message ? ' — ' + error.message : ''), true);
      return false;
    }
  }
  function removeLocalImage(term) {
    const k = wordKey(term);
    const store = activeCustomImages();
    if (store) delete store['user:' + k];
    try { if (typeof saveUserImgs === 'function') saveUserImgs(); } catch (_) {}
    // حذف الصورة من المصدر المركزي صراحةً؛ حذفها من كاش المتصفح وحده لا يكفي.
    try {
      if (location.protocol !== 'file:') {
        fetch('/api/image-remove/' + encodeURIComponent(k), { method: 'DELETE' }).catch(() => {});
      }
    } catch (_) {}
    delete metadata[k];
    saveMetadata();
    if (typeof applyWordImgToCards === 'function') {
      let fallback = '';
      try { fallback = typeof wordImage === 'function' ? (wordImage(k) || '') : ''; } catch (_) {}
      applyWordImgToCards(k, fallback);
    }
    if (typeof render === 'function') render();
    setStatus(tr('statusRestore'));
    refreshCurrentPreview();
  }

  /* The published map sits below a user's own override and above the built-in defaults. */
  function installPublishedMapSupport() {
    try {
      if (typeof wordImage === 'function' && !wordImage.__imageStudioWrapped) {
        const original = wordImage;
        const wrapped = function (k) {
          const normalized = String(k || '').toLowerCase();
          const local = activeCustomImages();
          const personal = local && local['user:' + normalized];
          if (personal) return personal;
          const shared = publishedImages[normalized];
          if (shared && typeof shared.src === 'string' && /^https:\/\//i.test(shared.src) || shared && typeof shared.src === 'string' && shared.src.startsWith('/')) return shared.src;
          return original(k);
        };
        wrapped.__imageStudioWrapped = true;
        wordImage = wrapped;
      }
    } catch (error) { console.warn('[Image Studio] Could not attach published image map', error); }
  }
  async function loadPublishedMap() {
    try {
      const response = await fetch(MAP_URL, { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      if (!data || data.version !== 1 || !data.images || typeof data.images !== 'object') return;
      const clean = {};
      Object.entries(data.images).forEach(([k, item]) => {
        if (!item || typeof item.src !== 'string') return;
        const src = item.src;
        if (!(/^https:\/\//i.test(src) || /^\/images\/[a-z0-9._-]+$/i.test(src))) return;
        clean[k.toLowerCase()] = Object.assign({}, item, { src });
      });
      publishedImages = clean;
      installPublishedMapSupport();
      Object.entries(clean).forEach(([k, item]) => {
        try { if (typeof applyWordImgToCards === 'function' && !activeCustomImages()['user:' + k]) applyWordImgToCards(k, item.src); } catch (_) {}
      });
      if (typeof render === 'function') render();
    } catch (_) { /* image-map.json is optional */ }
  }

  function addStyles() {
    if (document.getElementById('cis-styles')) return;
    const css = `
      #cis-launch{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--border);border-radius:12px;padding:10px 14px;background:var(--panel);color:var(--text);font:700 .82rem/1.3 'Cairo',sans-serif;cursor:pointer;white-space:nowrap;transition:.2s}
      #cis-launch:hover{border-color:var(--accent);transform:translateY(-1px)}
      #cis-launch .cis-mark{color:var(--accent);font-size:1.05rem}
      #cis-overlay{position:fixed;inset:0;z-index:10020;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(2,7,18,.78);backdrop-filter:blur(8px)}
      #cis-overlay.cis-open{display:flex}
      .cis-shell{width:min(1060px,100%);max-height:min(92vh,940px);overflow:auto;background:var(--panel,#101a30);color:var(--text,#e8eefc);border:1px solid var(--border,#293858);border-radius:22px;box-shadow:0 30px 100px rgba(0,0,0,.48);padding:22px;font-family:inherit}
      .cis-top{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;margin-bottom:18px}
      .cis-title{font-size:1.25rem;font-weight:900;margin:0 0 4px}.cis-sub{font-size:.82rem;color:var(--muted);line-height:1.7}
      .cis-close{border:1px solid var(--border);background:var(--panel2);color:var(--text);border-radius:10px;width:38px;height:38px;font-size:1.2rem;cursor:pointer}
      .cis-notice{border:1px solid color-mix(in srgb,var(--accent) 38%,var(--border));background:color-mix(in srgb,var(--accent) 8%,transparent);padding:11px 13px;border-radius:12px;font-size:.78rem;line-height:1.8;margin-bottom:16px;color:var(--text)}
      .cis-grid{display:grid;grid-template-columns:minmax(230px,.75fr) minmax(0,1.5fr);gap:16px}
      .cis-panel{background:var(--panel2);border:1px solid var(--border);border-radius:16px;padding:15px;min-width:0}
      .cis-field{display:grid;gap:7px;margin-bottom:13px}.cis-field label,.cis-label{font-size:.78rem;color:var(--muted);font-weight:800}
      .cis-input,.cis-select{width:100%;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:10px 11px;font:inherit;font-size:.85rem;min-width:0}
      .cis-input:focus,.cis-select:focus{outline:2px solid color-mix(in srgb,var(--accent) 36%,transparent);border-color:var(--accent)}
      .cis-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.cis-btn{border:1px solid var(--border);background:var(--panel);color:var(--text);border-radius:10px;padding:9px 12px;font:700 .78rem/1.3 'Cairo',sans-serif;cursor:pointer;transition:.18s}.cis-btn:hover{border-color:var(--accent)}.cis-btn.primary{background:var(--btn-grad);border-color:transparent;color:#fff}.cis-btn:disabled{opacity:.55;cursor:wait}
      .cis-help{font-size:.73rem;color:var(--muted);line-height:1.7;margin-top:8px}.cis-current{display:grid;grid-template-columns:120px minmax(0,1fr);align-items:center;gap:12px;margin-top:14px;padding-top:14px;border-top:1px solid var(--border)}
      .cis-current img{width:120px;height:104px;object-fit:cover;border-radius:12px;background:var(--bg);border:1px solid var(--border)}.cis-current-title{font-size:.86rem;font-weight:900;margin-bottom:6px;overflow-wrap:anywhere}.cis-meta{font-size:.7rem;color:var(--muted);line-height:1.7;overflow-wrap:anywhere}
      .cis-upload{border:1px dashed var(--accent);border-radius:13px;padding:13px;text-align:center;background:color-mix(in srgb,var(--accent) 5%,transparent)}.cis-upload input{display:block;width:100%;font-size:.75rem;margin-top:9px}
      .cis-results-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.cis-results-head h3{font-size:.9rem;margin:0}.cis-results{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .cis-result{background:var(--bg);border:1px solid var(--border);border-radius:13px;overflow:hidden;min-width:0}.cis-result img{display:block;width:100%;height:128px;object-fit:cover;background:var(--panel2)}.cis-result-body{padding:9px}.cis-result-title{font-size:.73rem;line-height:1.5;min-height:2.7em;overflow-wrap:anywhere}.cis-result-meta{font-size:.65rem;color:var(--muted);line-height:1.6;margin:5px 0;max-height:3.2em;overflow:hidden}.cis-result-actions{display:flex;gap:5px;flex-wrap:wrap}.cis-result-actions .cis-btn{padding:6px 8px;font-size:.68rem}
      .cis-empty{padding:28px 12px;border:1px dashed var(--border);border-radius:12px;color:var(--muted);text-align:center;font-size:.8rem;line-height:1.8;grid-column:1/-1}.cis-status{font-size:.76rem;line-height:1.7;margin-top:12px;min-height:1.4em;color:var(--accent)}.cis-status.error{color:var(--red,#f87171)}
      .cis-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid var(--border)}.cis-footer small{font-size:.7rem;color:var(--muted);line-height:1.7;max-width:620px}
      @media(max-width:760px){#cis-overlay{padding:8px}.cis-shell{padding:14px;border-radius:17px;max-height:96vh}.cis-grid{grid-template-columns:1fr}.cis-results{grid-template-columns:repeat(2,minmax(0,1fr))}.cis-result img{height:112px}.cis-current{grid-template-columns:92px minmax(0,1fr)}.cis-current img{width:92px;height:86px}.cis-title{font-size:1.05rem}}
      @media(max-width:380px){.cis-results{grid-template-columns:1fr 1fr}.cis-actions .cis-btn{flex:1 1 100%}}
    `;
    const style = document.createElement('style'); style.id = 'cis-styles'; style.textContent = css; document.head.appendChild(style);
  }

  function createUI() {
    if (document.getElementById('cis-overlay')) return;
    addStyles();
    const launcher = document.createElement('button');
    launcher.id = 'cis-launch'; launcher.type = 'button'; launcher.innerHTML = '<span class="cis-mark">▧</span><span data-cis="button">' + escapeHTML(tr('button')) + '</span>';
    launcher.addEventListener('click', openStudio);
    const addButton = document.getElementById('addBtn');
    if (addButton && addButton.parentElement) addButton.insertAdjacentElement('afterend', launcher);
    else {
      const target = document.querySelector('.stats') || document.querySelector('.controls') || document.querySelector('header');
      if (target) target.appendChild(launcher); else document.body.appendChild(launcher);
    }

    const overlay = document.createElement('div'); overlay.id = 'cis-overlay'; overlay.setAttribute('aria-hidden','true');
    overlay.innerHTML = `
      <section class="cis-shell" role="dialog" aria-modal="true" aria-labelledby="cis-title">
        <div class="cis-top"><div><h2 class="cis-title" id="cis-title" data-cis="title"></h2><p class="cis-sub" data-cis="subtitle"></p></div><button class="cis-close" id="cis-close" type="button" aria-label="Close">×</button></div>
        <div class="cis-notice" data-cis="localNotice"></div>
        <div class="cis-grid">
          <div class="cis-panel">
            <div class="cis-field"><label for="cis-term" data-cis="term"></label><select class="cis-select" id="cis-term"></select></div>
            <div class="cis-field"><label for="cis-query" data-cis="query"></label><textarea class="cis-input" id="cis-query" rows="4" style="resize:vertical"></textarea></div>
            <div class="cis-actions"><button class="cis-btn primary" id="cis-search" type="button"></button><button class="cis-btn" id="cis-prompt" type="button"></button></div>
            <p class="cis-help" data-cis="searchHint"></p>
            <div class="cis-upload" style="margin-top:13px"><strong data-cis="upload"></strong><p class="cis-help" data-cis="uploadHint"></p><input id="cis-file" type="file" accept="image/jpeg,image/png,image/webp"></div>
            <div class="cis-current"><img id="cis-current-img" alt=""><div><div class="cis-current-title" data-cis="selected"></div><div class="cis-meta" id="cis-current-meta"></div><div class="cis-actions"><button class="cis-btn" id="cis-download-asset" type="button" hidden></button><button class="cis-btn" id="cis-restore" type="button"></button></div></div></div>
          </div>
          <div class="cis-panel">
            <div class="cis-results-head"><h3 data-cis="results"></h3><span class="cis-label" id="cis-result-count"></span></div>
            <div class="cis-results" id="cis-results"><div class="cis-empty" data-cis="noImage"></div></div>
            <div class="cis-status" id="cis-status" role="status" aria-live="polite"></div>
          </div>
        </div>
        <div class="cis-footer"><small data-cis="publishGuide"></small><div class="cis-actions"><button class="cis-btn primary" id="cis-export" type="button"></button><button class="cis-btn" id="cis-close-footer" type="button"></button></div></div>
      </section>`;
    document.body.appendChild(overlay);
    // لا تغلق النافذة عند أي نقرة خارجية أو على الخلفية؛ الإغلاق من أزرار الإغلاق فقط.
    document.getElementById('cis-close').addEventListener('click', closeStudio);
    document.getElementById('cis-close-footer').addEventListener('click', closeStudio);
    document.getElementById('cis-term').addEventListener('change', event => { selectedTerm = event.target.value; syncTerm(true); });
    document.getElementById('cis-search').addEventListener('click', () => searchImages({ automatic: false }));
    document.getElementById('cis-query').addEventListener('change', () => { if (selectedTerm) searchImages({ automatic: false }); });
    document.getElementById('cis-prompt').addEventListener('click', copyPrompt);
    document.getElementById('cis-file').addEventListener('change', onFileSelected);
    document.getElementById('cis-export').addEventListener('click', exportImageMap);
    document.getElementById('cis-restore').addEventListener('click', () => { if (selectedTerm) removeLocalImage(selectedTerm); });
    document.getElementById('cis-download-asset').addEventListener('click', downloadSelectedAsset);
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && overlay.classList.contains('cis-open')) closeStudio(); });
    localizeUI();
  }

  function localizeUI() {
    const overlay = document.getElementById('cis-overlay'); if (!overlay) return;
    overlay.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    overlay.querySelectorAll('[data-cis]').forEach(el => { const keyName = el.getAttribute('data-cis'); el.textContent = tr(keyName); });
    document.getElementById('cis-search').textContent = tr('search');
    document.getElementById('cis-prompt').textContent = tr('copyPrompt');
    document.getElementById('cis-export').textContent = tr('export');
    document.getElementById('cis-restore').textContent = tr('restore');
    document.getElementById('cis-close').setAttribute('aria-label', tr('close'));
    document.getElementById('cis-close-footer').textContent = tr('close');
    const launch = document.querySelector('#cis-launch [data-cis="button"]'); if (launch) launch.textContent = tr('button');
    const termSelect = document.getElementById('cis-term'); if (termSelect && !termSelect.options.length) fillTerms();
  }

  function fillTerms() {
    const select = document.getElementById('cis-term'); if (!select) return;
    const list = getWords();
    if (temporaryWord && !list.some(w => wordKey(w.en) === wordKey(temporaryWord.en))) list.unshift(temporaryWord);
    select.replaceChildren();
    if (!list.length) {
      const option = document.createElement('option'); option.value = ''; option.textContent = tr('noTerms'); select.appendChild(option); return;
    }
    const placeholder = document.createElement('option'); placeholder.value = ''; placeholder.textContent = tr('chooseTerm'); select.appendChild(placeholder);
    list.forEach(w => {
      const option = document.createElement('option'); option.value = w.en; option.textContent = w.ar ? `${w.en} — ${w.ar}` : w.en; select.appendChild(option);
    });
    if (!selectedTerm || !list.some(w => wordKey(w.en) === wordKey(selectedTerm))) selectedTerm = list[0].en;
    select.value = selectedTerm;
  }

  function openStudio() {
    createUI();
    fillTerms();
    const overlay = document.getElementById('cis-overlay');
    overlay.classList.add('cis-open'); overlay.setAttribute('aria-hidden','false');
    syncTerm(true);
    document.getElementById('cis-term').focus();
  }

  function openCyberImageStudioForTerm(term, arabicMeaning = '', category = '') {
    const cleanTerm = String(term || '').trim();
    if (!cleanTerm) return;
    temporaryWord = { en: cleanTerm, ar: String(arabicMeaning || '').trim(), cat: String(category || '').trim() };
    selectedTerm = cleanTerm;
    returnToAddModal = true;
    openStudio();
  }
  window.openCyberImageStudioForTerm = openCyberImageStudioForTerm;
  function closeStudio() {
    const overlay = document.getElementById('cis-overlay'); if (!overlay) return;
    overlay.classList.remove('cis-open'); overlay.setAttribute('aria-hidden','true');
    if (returnToAddModal) {
      returnToAddModal = false;
      temporaryWord = null;
      try { if (typeof updateIconPreview === 'function') updateIconPreview(); } catch (_) {}
    }
  }
  function syncTerm(autoSearch = false) {
    const query = document.getElementById('cis-query'); if (query) query.value = buildQuery(selectedTerm);
    refreshCurrentPreview();
    lastResults = [];
    renderResults([]);
    const count = document.getElementById('cis-result-count'); if (count) count.textContent = '';
    if (autoSearch && selectedTerm) {
      clearTimeout(autoSearchTimer);
      autoSearchTimer = setTimeout(() => searchImages({ automatic: true }), 280);
    }
  }
  function currentSrc() {
    if (!selectedTerm) return '';
    const k = wordKey(selectedTerm);
    const custom = activeCustomImages()['user:' + k];
    if (custom) return custom;
    const shared = publishedImages[k];
    if (shared && shared.src) return shared.src;
    try { return typeof wordImage === 'function' ? (wordImage(k) || '') : ''; } catch (_) { return ''; }
  }
  function refreshCurrentPreview() {
    const img = document.getElementById('cis-current-img'); if (!img) return;
    const src = currentSrc();
    img.src = src || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" rx="12" fill="#101a30"/><path d="M45 76l22-25 15 16 12-12 22 21" fill="none" stroke="#31c5df" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="39" r="8" fill="#31c5df"/></svg>');
    img.alt = selectedTerm ? `${selectedTerm} cybersecurity illustration` : '';
    const metaBox = document.getElementById('cis-current-meta');
    const k = wordKey(selectedTerm); const item = metadata[k] || publishedImages[k] || {};
    const custom = activeCustomImages()['user:' + k];
    const isShared = !!publishedImages[k] && !custom;
    metaBox.textContent = src ? `${isShared ? tr('published') : tr('currentBrowser')}${item.license ? ' · ' + tr('license') + ': ' + item.license : ''}${item.creator ? ' · ' + tr('creator') + ': ' + item.creator : ''}${item.attribution ? ' · ' + tr('attribution') + ': ' + String(item.attribution).slice(0, 100) : ''}` : tr('noImage');
    const downloadBtn = document.getElementById('cis-download-asset');
    downloadBtn.hidden = !(custom && custom.startsWith('data:image/') && item.publishSrc);
    downloadBtn.textContent = tr('uploadAsset');
  }
  function setStatus(message, isError) {
    const el = document.getElementById('cis-status'); if (!el) return;
    el.textContent = message; el.classList.toggle('error', !!isError);
  }

  function renderResults(results) {
    const root = document.getElementById('cis-results'); if (!root) return;
    root.replaceChildren();
    if (!results || !results.length) {
      const empty = document.createElement('div'); empty.className = 'cis-empty'; empty.textContent = tr('noImage'); root.appendChild(empty); return;
    }
    results.forEach(item => {
      const card = document.createElement('article'); card.className = 'cis-result';
      const image = document.createElement('img'); image.src = item.thumb; image.alt = item.title; image.loading = 'lazy'; image.referrerPolicy = 'no-referrer';
      const body = document.createElement('div'); body.className = 'cis-result-body';
      const title = document.createElement('div'); title.className = 'cis-result-title'; title.textContent = item.title;
      const meta = document.createElement('div'); meta.className = 'cis-result-meta';
      meta.textContent = `${item.license || tr('license') + ': —'}${item.creator ? ' · ' + item.creator : ''}${item.matchedQuery ? ' · ' + item.matchedQuery : ''}`;
      const actions = document.createElement('div'); actions.className = 'cis-result-actions';
      const use = document.createElement('button'); use.className = 'cis-btn primary'; use.type = 'button'; use.textContent = tr('useImage');
      use.addEventListener('click', () => approveResult(item));
      const source = document.createElement('a'); source.className = 'cis-btn'; source.href = item.sourceUrl; source.target = '_blank'; source.rel = 'noopener noreferrer'; source.textContent = tr('viewSource');
      actions.append(use, source); body.append(title, meta, actions); card.append(image, body); root.appendChild(card);
    });
  }

  async function searchImages(options = {}) {
    if (!selectedTerm) return;
    const automatic = options.automatic === true;
    const mySearch = ++searchSequence;
    if (activeSearchController) activeSearchController.abort();
    const controller = new AbortController();
    activeSearchController = controller;
    const button = document.getElementById('cis-search');
    if (!automatic) { button.disabled = true; button.textContent = tr('searching'); }
    setStatus(automatic ? tr('autoSearching') : '');

    const termAtStart = selectedTerm;
    const userQuery = document.getElementById('cis-query').value.trim();
    const queries = buildSearchQueries(termAtStart, userQuery);
    const found = new Map();
    const failures = [];

    try {
      // Wikimedia Commons first because it exposes original file and licensing metadata.
      for (const searchPhrase of queries) {
        if (mySearch !== searchSequence || controller.signal.aborted) return;
        const url = new URL('https://commons.wikimedia.org/w/api.php');
        url.search = new URLSearchParams({
          action: 'query', generator: 'search', gsrsearch: searchPhrase,
          gsrnamespace: '6', gsrlimit: '15', prop: 'imageinfo',
          iiprop: 'url|mime|extmetadata', iiurlwidth: '640',
          iiextmetadatafilter: 'ImageDescription|LicenseShortName|UsageTerms|Artist|Attribution|LicenseUrl',
          format: 'json', origin: '*'
        }).toString();
        try {
          const response = await fetch(url.toString(), { signal: controller.signal, mode: 'cors' });
          if (!response.ok) { failures.push(`Commons ${response.status}`); continue; }
          const data = await response.json();
          if (data && data.error) { failures.push(data.error.info || 'Commons API error'); continue; }
          const pages = data && data.query && data.query.pages ? Object.values(data.query.pages) : [];
          pages.forEach(page => {
            const info = page.imageinfo && page.imageinfo[0]; if (!info) return;
            const mime = String(info.mime || '').toLowerCase();
            if (!/^image\/(jpeg|png|webp)$/.test(mime)) return;
            const thumb = info.thumburl || info.url; if (!thumb || !/^https:\/\//i.test(thumb)) return;
            const ext = info.extmetadata || {};
            const fileTitle = String(page.title || '');
            const fileName = fileTitle.replace(/^File:/i, '');
            const sourceUrl = info.descriptionurl || ('https://commons.wikimedia.org/wiki/' + encodeURIComponent(fileTitle.replace(/ /g, '_')));
            const item = {
              title: fileName, thumb, originalUrl: info.url || thumb, sourceUrl,
              license: cleanHTML(ext.LicenseShortName && ext.LicenseShortName.value || ext.UsageTerms && ext.UsageTerms.value || ''),
              licenseUrl: extractHref(ext.LicenseUrl && ext.LicenseUrl.value || ''),
              creator: cleanHTML(ext.Artist && ext.Artist.value || ''),
              attribution: cleanHTML(ext.Attribution && ext.Attribution.value || ''),
              attributionRequired: cleanHTML(ext.AttributionRequired && ext.AttributionRequired.value || ''),
              description: cleanHTML(ext.ImageDescription && ext.ImageDescription.value || ext.ObjectName && ext.ObjectName.value || ''),
              matchedQuery: searchPhrase, sourceType: 'Wikimedia Commons'
            };
            const dedupeKey = item.originalUrl.toLowerCase();
            if (!found.has(dedupeKey)) found.set(dedupeKey, item);
          });
          // Keep the requests sequential and stop once we have a reasonable shortlist.
          if (found.size >= 12) break;
        } catch (error) {
          if (controller.signal.aborted) return;
          failures.push(error && error.message ? error.message : 'Commons request failed');
        }
      }

      // Openverse is a second source, not an alternative UI action. It is queried
      // automatically when Commons returns too few candidates.
      if (found.size < 5 && mySearch === searchSequence && !controller.signal.aborted) {
        const openverseQueries = queries.slice(0, 2);
        for (const phrase of openverseQueries) {
          if (mySearch !== searchSequence || controller.signal.aborted) return;
          try {
            const results = await searchOpenverse(phrase, controller.signal);
            results.forEach(item => {
              const dedupeKey = String(item.originalUrl || item.thumb).toLowerCase();
              if (!found.has(dedupeKey)) found.set(dedupeKey, item);
            });
            if (found.size >= 10) break;
          } catch (error) {
            if (controller.signal.aborted) return;
            failures.push(error && error.message ? error.message : 'Openverse request failed');
          }
        }
      }

      if (mySearch !== searchSequence || termAtStart !== selectedTerm) return;
      const items = [...found.values()].map(item => Object.assign(item, {
        relevanceScore: relevanceForImage(item, termAtStart)
      })).filter(item => item.relevanceScore > 0)
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, 3);

      lastResults = items;
      renderResults(items);
      document.getElementById('cis-result-count').textContent = String(items.length);

      if (!items.length) {
        setStatus(automatic ? tr('autoNoMatch') : `${tr('noResults')}${failures.length ? ' · ' + failures[0] : ''}`, !automatic);
        return;
      }

      setStatus(automatic ? tr('autoNeedsReview') : (items.length + ' ' + (lang() === 'ar' ? 'اقتراحات مرتبة حسب صلتها بالمصطلح — اختر الأنسب' : 'ranked suggestions — choose the best match')));
    } catch (error) {
      if (mySearch !== searchSequence || controller.signal.aborted) return;
      console.warn('[Image Studio] Search failed', error);
      lastResults = [];
      renderResults([]);
      const detail = error && error.name === 'AbortError' ? 'Search timed out' : (error && error.message ? error.message : 'Unknown search error');
      setStatus(`${tr('statusError')} (${detail})`, true);
    } finally {
      if (mySearch === searchSequence) {
        button.disabled = false;
        button.textContent = tr('search');
        activeSearchController = null;
      }
    }
  }

  async function approveResult(item, automatic = false) {
    const meta = {
      source: item.sourceType || 'Wikimedia Commons', sourceUrl: item.sourceUrl, originalUrl: item.originalUrl,
      license: item.license, licenseUrl: item.licenseUrl, creator: item.creator,
      attribution: item.attribution, attributionRequired: item.attributionRequired,
      title: item.title, alt: `${selectedTerm} — ${getMeaning(selectedTerm)}`,
      publishSrc: item.thumb, autoFetched: false
    };
    if (await saveLocalImage(selectedTerm, item.thumb, meta)) {
      setStatus(tr('statusReady'));
      refreshCurrentPreview();
      if (returnToAddModal) closeStudio();
    }
  }

  async function onFileSelected(event) {
    const file = event.target.files && event.target.files[0]; event.target.value = '';
    if (!file || !selectedTerm) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > MAX_UPLOAD_BYTES) { setStatus(tr('uploadError'), true); return; }
    try {
      const bitmap = await createImageBitmap(file);
      if (!bitmap.width || !bitmap.height || bitmap.width > 10000 || bitmap.height > 10000) { bitmap.close(); throw new Error('Image dimensions not supported'); }
      const canvas = document.createElement('canvas'); canvas.width = OUTPUT_SIDE; canvas.height = OUTPUT_SIDE;
      const context = canvas.getContext('2d', { alpha: false });
      context.fillStyle = '#0b1428'; context.fillRect(0, 0, OUTPUT_SIDE, OUTPUT_SIDE);
      const scale = Math.min(OUTPUT_SIDE / bitmap.width, OUTPUT_SIDE / bitmap.height);
      const width = bitmap.width * scale, height = bitmap.height * scale;
      context.drawImage(bitmap, (OUTPUT_SIDE - width) / 2, (OUTPUT_SIDE - height) / 2, width, height);
      bitmap.close();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', OUTPUT_QUALITY));
      if (!blob) throw new Error('Image conversion failed');
      if (blob.size > 450 * 1024) throw new Error('Compressed image is still too large');
      selectedAssetBlob = blob;
      const slug = wordKey(selectedTerm).replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'cyber-term';
      selectedAssetName = `${slug}.webp`;
      const dataUrl = await blobToDataURL(blob);
      const publicPath = `/images/${selectedAssetName}`;
      const meta = {
        source: 'User upload', sourceUrl: '', originalUrl: '', license: 'User provided — verify usage rights before publishing',
        licenseUrl: '', creator: 'Site owner', attribution: '', title: file.name,
        alt: `${selectedTerm} — ${getMeaning(selectedTerm)}`, publishSrc: publicPath, assetPath: publicPath,
      };
      if (await saveLocalImage(selectedTerm, dataUrl, meta)) setStatus(tr('statusUpload'));
      refreshCurrentPreview();
    } catch (error) {
      console.warn('[Image Studio] Upload failed', error); setStatus(tr('uploadError'), true);
    }
  }
  function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob);
    });
  }
  async function downloadSelectedAsset() {
    // The in-memory Blob disappears after a page refresh. Rebuild it from the
    // persisted data URL so the asset can still be downloaded from localStorage.
    const k = wordKey(selectedTerm);
    const custom = activeCustomImages()['user:' + k];
    if (!custom || !/^data:image\/(?:jpeg|png|webp);base64,/i.test(custom)) {
      setStatus(tr('statusError'), true);
      return;
    }
    try {
      const meta = metadata[k] || {};
      const path = String(meta.assetPath || meta.publishSrc || '');
      const safeName = path.split('/').pop();
      const slug = k.replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'cyber-term';
      const filename = safeName && /^[a-z0-9._-]+\.webp$/i.test(safeName) ? safeName : `${slug}.webp`;
      let blob = selectedAssetBlob;
      // Never reuse the last uploaded Blob for a different selected term.
      if (!blob || selectedAssetName !== filename) {
        const response = await fetch(custom);
        if (!response.ok) throw new Error('Could not restore image data');
        blob = await response.blob();
      }
      downloadBlob(blob, filename, 'image/webp');
    } catch (error) {
      console.warn('[Image Studio] Could not download saved asset', error);
      setStatus(tr('statusError'), true);
    }
  }
  function downloadBlob(blob, filename, type) {
    const url = URL.createObjectURL(new Blob([blob], { type: type || blob.type || 'application/octet-stream' }));
    const link = document.createElement('a'); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function exportImageMap() {
    const images = {};
    const local = activeCustomImages();
    Object.keys(metadata).forEach(k => {
      const meta = metadata[k] || {};
      const current = local['user:' + k];
      const src = meta.publishSrc || (current && /^https:\/\//i.test(current) ? current : '');
      if (!src) return;
      if (!(/^https:\/\//i.test(src) || /^\/images\/[a-z0-9._-]+$/i.test(src))) return;
      images[k] = {
        src,
        alt: meta.alt || `${k} cybersecurity illustration`,
        title: meta.title || '',
        source: meta.source || 'Unknown',
        sourceUrl: meta.sourceUrl || '',
        originalUrl: meta.originalUrl || '',
        license: meta.license || 'Unknown — verify before publishing',
        licenseUrl: meta.licenseUrl || '',
        creator: meta.creator || '',
        attribution: meta.attribution || '',
        attributionRequired: meta.attributionRequired || '',
        updatedAt: meta.updatedAt || new Date().toISOString()
      };
    });
    const payload = { version: 1, generatedAt: new Date().toISOString(), images };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }), 'image-map.json', 'application/json');
    setStatus(tr('statusExport'));
    // Keep selected upload available for a later download after export.
  }
  async function copyPrompt() {
    if (!selectedTerm) return;
    const text = promptFor(selectedTerm);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        const area = document.createElement('textarea'); area.value = text; document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove();
      }
      setStatus(tr('statusPrompt'));
    } catch (_) { setStatus(tr('statusError'), true); }
  }

  function init() {
    if (!document.body) return;
    createUI();
    installSemanticThumbnailProvider();
    installPublishedMapSupport();
    loadPublishedMap();
    // Keep labels in sync when the host app switches Arabic / English.
    document.getElementById('langBtn')?.addEventListener('click', () => setTimeout(localizeUI, 0));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) loadPublishedMap(); });
    console.info(`[Cyber Image Studio] v${VERSION} ready`);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
