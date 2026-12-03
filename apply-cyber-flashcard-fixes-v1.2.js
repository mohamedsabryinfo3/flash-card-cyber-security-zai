/*
 * Cyber Flashcards v1.2 patch
 * Run from the project root: node apply-cyber-flashcard-fixes-v1.2.js
 * Updates only index.html and image-studio.js. Creates .bak backups first.
 */
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const indexPath = path.join(root, 'index.html');
const studioPath = path.join(root, 'image-studio.js');

function patchFile(filePath, changes) {
  if (!fs.existsSync(filePath)) throw new Error(`Missing file: ${path.basename(filePath)}`);
  let source = fs.readFileSync(filePath, 'utf8');
  const applied = [];
  for (const [label, oldText, newText] of changes) {
    const count = source.split(oldText).length - 1;
    if (count !== 1) throw new Error(`${path.basename(filePath)} — ${label}: expected one match, found ${count}. No files were changed.`);
    source = source.replace(oldText, newText);
    applied.push(label);
  }
  return { source, applied };
}

const indexChanges = [
  ['add online image choice button', `      <div class="img-upload-row">
        <button type="button" class="btn tiny" id="uploadImgBtn"></button>
        <button type="button" class="btn tiny ghost hidden" id="restoreImgBtn"></button>
        <input type="file" id="imgFileInput" accept="image/*" hidden>
      </div>`, `      <div class="img-upload-row">
        <button type="button" class="btn tiny" id="uploadImgBtn"></button>
        <button type="button" class="btn tiny" id="searchOnlineImgBtn" data-i18n="searchOnlineImgBtn">🔎 اختر صورة من 3 اقتراحات</button>
        <button type="button" class="btn tiny ghost hidden" id="restoreImgBtn"></button>
        <input type="file" id="imgFileInput" accept="image/*" hidden>
      </div>`],
  ['change preview guidance to user-selected images', `    iconPreview: "صورة المصطلح تُختار تلقائيًا من معنى الكلمة (صورة مدمجة أو من ويكيبيديا) — دي اللي هتظهر تحتها على البطاقة",
    imgSearching: "جارٍ البحث عن صورة معبّرة عن الكلمة... ستظهر فورًا تلقائيًا",`, `    iconPreview: "اختر صورة تعبّر عن المصطلح من الاقتراحات الثلاثة قبل حفظ الكلمة",
    imgSearching: "استخدم زر «اختر صورة من 3 اقتراحات» لتحديد الصورة المناسبة",`],
  ['English preview guidance', `    iconPreview: "The term's image is chosen automatically from the word's meaning (embedded or fetched from Wikipedia) — this is what will appear under it on the card",
    imgSearching: "Searching for a meaningful image for this word... it will appear automatically",`, `    iconPreview: "Choose the visual that best represents the term from three suggestions before saving",
    imgSearching: "Use “Choose from 3 image suggestions” to select the right visual",`],
  ['disable single-result background image fetch', `function fetchWordImage(en) {
  const k = key(en);
  if (wordImage(k)) return Promise.resolve(wordImage(k));
  if (imgPending.has(k)) return imgPending.get(k);
  const p = fetchWikiThumb(en).then(u => {
    imgPending.delete(k);
    if (u) { imgFailCounts.delete(k); cacheWordImg(k, u); applyWordImgToCards(k, u); }
    else {
      imgFetched.delete(k); // اسمح بمحاولة جديدة في العرض القادم
      scheduleImgRetry(k, en); // وأعد المحاولة تلقائيًا خلال 30 ثانية
      document.querySelectorAll('.card[data-k="' + CSS.escape(k) + '"] .word-img-box').forEach(b => b.classList.remove("fetching"));
    }
    return u;
  });
  imgPending.set(k, p);
  return p;
}`, `function fetchWordImage(en) {
  // لا نعتمد صورة واحدة تلقائيًا؛ صور البحث لا تُحفظ إلا بعد اختيار المستخدم.
  const k = key(en);
  return Promise.resolve(wordImage(k) || null);
}`],
  ['remove misleading loading pulse on empty image', `    // لا صورة بعد؟ نبض خفيف يوضح أن البحث عن صورة جارٍ (تُبدَّل بالصورة فور جاهزيتها)
    if (!img) box.classList.add("fetching");`, `    // لا توجد صورة مختارة بعد؛ تظهر الأيقونة حتى يختار المستخدم صورة من الاقتراحات.`],
  ['disable automatic card image queue', `  // كلمة جديدة بلا صورة؟ تُجلب صورتها تلقائيًا عبر الطابور المهذّب (حد 429 لتدفّق الطلبات)
  // — المعاينة في نافذة الإضافة تجلب فورًا بلا انتظار (أولوية)، والبطاقات عبر الطابور
  if (!wordImage(k) && !imgFetched.has(k)) {
    imgFetched.add(k);
    enqueueImg(w.en);
  }`, `  // لا نرسل بحثًا تلقائيًا لكل بطاقة. اختيار الصور يتم يدويًا من قائمة الاقتراحات الثلاثة.`],
  ['remove automatic preview fetch', `  fetchWordImage(en).then(u => {
    if (!u || my !== previewToken) return;
    if (key(document.getElementById("enInput").value.trim()) === k) {
      setPreviewImg(u);
      ipTxt.textContent = t("iconPreview");
    }
  });`, `  // لا نختار صورة تلقائيًا؛ زر الاقتراحات يفتح شاشة اختيار الصور الثلاث.`],
  ['Arabic label', `    uploadImgBtn: "🖼️ رفع صورة معبّرة من جهازي", uploadImgBtnTitle: "لو الصورة التلقائية غير مناسبة: ارفع صورتك — تُقص وتُضغط تلقائيًا",
    restoreImgBtn: "↩️ استعادة الصورة التلقائية",`, `    uploadImgBtn: "🖼️ رفع صورة معبّرة من جهازي", uploadImgBtnTitle: "ارفع صورتك — تُقص وتُضغط تلقائيًا",
    searchOnlineImgBtn: "🔎 اختر صورة من 3 اقتراحات",
    restoreImgBtn: "↩️ استعادة الصورة",`],
  ['English label', `    uploadImgBtn: "🖼️ Upload a meaningful image", uploadImgBtnTitle: "If the automatic image doesn't fit: upload yours — it's cropped and compressed automatically",
    restoreImgBtn: "↩️ Restore automatic image",`, `    uploadImgBtn: "🖼️ Upload a meaningful image", uploadImgBtnTitle: "Upload your own image — it is cropped and compressed automatically",
    searchOnlineImgBtn: "🔎 Choose from 3 image suggestions",
    restoreImgBtn: "↩️ Restore image",`],
  ['update label on language switch', `  uploadImgBtn.textContent = L.uploadImgBtn;
  uploadImgBtn.title = L.uploadImgBtnTitle;
  restoreImgBtn.textContent = L.restoreImgBtn;`, `  uploadImgBtn.textContent = L.uploadImgBtn;
  uploadImgBtn.title = L.uploadImgBtnTitle;
  const searchOnlineImgBtn = document.getElementById("searchOnlineImgBtn");
  if (searchOnlineImgBtn) searchOnlineImgBtn.textContent = L.searchOnlineImgBtn;
  restoreImgBtn.textContent = L.restoreImgBtn;`],
  ['replace stale auto translation logic', `let autoTransToken = 0;
document.getElementById("enInput").addEventListener("input", () => {
  const en = document.getElementById("enInput").value.trim();
  const arEl = document.getElementById("arInput");
  const my = ++autoTransToken;
  if (!en || !hasLatinText(en) || arEl.value.trim() || editTarget) return;
  // مهلة قصيرة: ننتظر حتى يكفّ المستخدم عن الكتابة قبل طلب الترجمة
  clearTimeout(autoTransTimer);
  autoTransTimer = setTimeout(async () => {
    const cur = document.getElementById("enInput").value.trim();
    if (my !== autoTransToken || !cur || arEl.value.trim()) return;
    const tr = await translateWord(cur, "en", "ar");
    if (my !== autoTransToken) return; // كتب شيئًا آخر أثناء الترجمة
    if (tr && !arEl.value.trim()) {
      arEl.value = tr;
      arEl.classList.add("auto-filled");
      updateIconPreview();
    }
  }, 600);
});
let autoTransTimer;
// أي تعديل يدوي في حقل العربية يزيل إبراز التعبئة التلقائية
document.getElementById("arInput").addEventListener("input", () =>
  document.getElementById("arInput").classList.remove("auto-filled")
);`, `let autoTransToken = 0;
let autoTransTimer = null;
const enInputEl = document.getElementById("enInput");
const arInputEl = document.getElementById("arInput");

function clearGeneratedTranslation() {
  // نمسح فقط الترجمة التي أنشأها الموقع، ولا نمسح كتابة المستخدم اليدوية.
  if (arInputEl.dataset.autoTranslation === "true") {
    arInputEl.value = "";
    arInputEl.dataset.autoTranslation = "false";
    arInputEl.classList.remove("auto-filled");
  }
}
function resetTranslationState() {
  autoTransToken++;
  clearTimeout(autoTransTimer);
  arInputEl.dataset.autoTranslation = "false";
  arInputEl.classList.remove("auto-filled");
}

enInputEl.addEventListener("input", () => {
  const my = ++autoTransToken;
  clearTimeout(autoTransTimer);
  clearGeneratedTranslation();

  const en = enInputEl.value.trim();
  if (!en) return; // حذف الكلمة يمسح ترجمتها الآلية أيضًا.
  if (!hasLatinText(en) || arInputEl.value.trim() || editTarget) return;

  // انتظر حتى يتوقف المستخدم عن الكتابة حتى لا نترجم جزءًا من كلمة أو عبارة.
  autoTransTimer = setTimeout(async () => {
    const cur = enInputEl.value.trim();
    if (my !== autoTransToken || cur !== en || !cur || arInputEl.value.trim()) return;
    const translated = await translateWord(cur, "en", "ar");
    if (my !== autoTransToken || enInputEl.value.trim() !== cur) return;
    if (translated && !arInputEl.value.trim()) {
      arInputEl.value = translated;
      arInputEl.dataset.autoTranslation = "true";
      arInputEl.classList.add("auto-filled");
      updateIconPreview();
    }
  }, 1250);
});

// أي كتابة بشرية في الترجمة تحولها إلى ترجمة يدوية ولا نغيّرها تلقائيًا.
arInputEl.addEventListener("input", () => {
  autoTransToken++;
  clearTimeout(autoTransTimer);
  arInputEl.dataset.autoTranslation = "false";
  arInputEl.classList.remove("auto-filled");
});`],
  ['reset add form for new word', `function openModal() {
  editTarget = null;
  modalTitleEl.textContent = t("modalTitle");`, `function openModal() {
  editTarget = null;
  document.getElementById("addForm").reset();
  resetTranslationState();
  modalTitleEl.textContent = t("modalTitle");`],
  ['reset translation state while editing', `  document.getElementById("catInput").value = w.cat;
  overlay.classList.remove("hidden");`, `  document.getElementById("catInput").value = w.cat;
  resetTranslationState();
  overlay.classList.remove("hidden");`],
  ['do not dismiss add dialog on backdrop click', `function closeModal() { overlay.classList.add("hidden"); }`, `function closeModal() {
  overlay.classList.add("hidden");
  autoTransToken++;
  clearTimeout(autoTransTimer);
}`],
  ['connect image selector and remove backdrop close', `document.getElementById("addBtn").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);
overlay.addEventListener("click", e => { if (e.target === overlay) closeModal(); });`, `document.getElementById("addBtn").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);
// لا نغلق نافذة الإضافة عند الضغط على الخلفية؛ الإغلاق من زر الإغلاق أو إلغاء فقط.
document.querySelector("#overlay .modal").addEventListener("click", e => e.stopPropagation());

document.getElementById("searchOnlineImgBtn").addEventListener("click", () => {
  const en = enInputEl.value.trim();
  if (!en || !hasLatinText(en)) {
    toast(t("imgUploadNeedWord"), true);
    enInputEl.focus();
    return;
  }
  if (typeof window.openCyberImageStudioForTerm === "function") {
    window.openCyberImageStudioForTerm(en, arInputEl.value.trim(), document.getElementById("catInput").value.trim());
  } else {
    toast(t("imgUploadFail"), true);
  }
});`]
];

const studioChanges = [
  ['add temporary term state', `  let selectedTerm = '';
  let selectedAssetBlob = null;`, `  let selectedTerm = '';
  let temporaryWord = null;
  let returnToAddModal = false;
  let selectedAssetBlob = null;`],
  ['use add-form term context', `  function getWord(term) {
    return getWords().find(item => wordKey(item.en) === wordKey(term)) || { en: String(term || ''), ar: '', cat: '' };
  }`, `  function getWord(term) {
    if (temporaryWord && wordKey(temporaryWord.en) === wordKey(term)) return temporaryWord;
    const saved = getWords().find(item => wordKey(item.en) === wordKey(term));
    if (saved) return saved;
    return { en: String(term || ''), ar: '', cat: '' };
  }`],
  ['disable silent single-image auto fetching', `  function installSemanticThumbnailProvider() {
    try {
      if (typeof window.fetchWikiThumb !== 'function' || window.fetchWikiThumb.__cyberImageStudio) return;
      const replacement = function (term) { return findBestThumbnailForCard(term); };
      replacement.__cyberImageStudio = true;
      window.fetchWikiThumb = replacement;
    } catch (error) {
      console.warn('[Image Studio] Could not replace the old ambiguous image lookup', error);
    }
  }`, `  function installSemanticThumbnailProvider() {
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
  }`],
  ['do not close image studio from backdrop', `    overlay.addEventListener('click', event => { if (event.target === overlay) closeStudio(); });
    document.getElementById('cis-close').addEventListener('click', closeStudio);`, `    // لا تغلق النافذة عند أي نقرة خارجية أو على الخلفية؛ الإغلاق من أزرار الإغلاق فقط.
    document.getElementById('cis-close').addEventListener('click', closeStudio);`],
  ['include unsaved term in term list', `    const list = getWords();
    select.replaceChildren();`, `    const list = getWords();
    if (temporaryWord && !list.some(w => wordKey(w.en) === wordKey(temporaryWord.en))) list.unshift(temporaryWord);
    select.replaceChildren();`],
  ['safe close and return to add form', `  function closeStudio() {
    const overlay = document.getElementById('cis-overlay'); if (!overlay) return;
    overlay.classList.remove('cis-open'); overlay.setAttribute('aria-hidden','true');
  }`, `  function closeStudio() {
    const overlay = document.getElementById('cis-overlay'); if (!overlay) return;
    overlay.classList.remove('cis-open'); overlay.setAttribute('aria-hidden','true');
    if (returnToAddModal) {
      returnToAddModal = false;
      temporaryWord = null;
      try { if (typeof updateIconPreview === 'function') updateIconPreview(); } catch (_) {}
    }
  }`],
  ['expose picker for unsaved add-form word', `  function openStudio() {
    createUI();
    fillTerms();
    const overlay = document.getElementById('cis-overlay');
    overlay.classList.add('cis-open'); overlay.setAttribute('aria-hidden','false');
    syncTerm(true);
    document.getElementById('cis-term').focus();
  }`, `  function openStudio() {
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
  window.openCyberImageStudioForTerm = openCyberImageStudioForTerm;`],
  ['limit visual shortlist to three images', `        .slice(0, 18);`, `        .slice(0, 3);`],
  ['require manual choice, no automatic approval', "      const best = items[0];\n      if (automatic && mayAutoApprove(best, termAtStart)) {\n        approveResult(best, true);\n        return;\n      }\n      setStatus(automatic ? tr('autoNeedsReview') : `${items.length} ${lang() === 'ar' ? 'نتيجة مرتبة حسب صلتها بالمصطلح' : 'results ranked by relevance'}`);", "      setStatus(automatic ? tr('autoNeedsReview') : (items.length + ' ' + (lang() === 'ar' ? 'اقتراحات مرتبة حسب صلتها بالمصطلح — اختر الأنسب' : 'ranked suggestions — choose the best match')));"] ,
  ['return to add form after user approves image', `    if (saveLocalImage(selectedTerm, item.thumb, meta)) {
      setStatus(automatic ? tr('autoFound') : tr('statusReady'));
      refreshCurrentPreview();
    }`, `    if (saveLocalImage(selectedTerm, item.thumb, meta)) {
      setStatus(tr('statusReady'));
      refreshCurrentPreview();
      if (returnToAddModal) closeStudio();
    }`]
];

try {
  const index = patchFile(indexPath, indexChanges);
  const studio = patchFile(studioPath, studioChanges);
  // Syntax-shape guard before writing: basic balanced delimiters are checked by node --check after patch.
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(indexPath, `${indexPath}.${stamp}.bak`);
  fs.copyFileSync(studioPath, `${studioPath}.${stamp}.bak`);
  fs.writeFileSync(indexPath, index.source, 'utf8');
  fs.writeFileSync(studioPath, studio.source, 'utf8');
  console.log('Patch applied successfully.');
  console.log('index.html:', index.applied.join(', '));
  console.log('image-studio.js:', studio.applied.join(', '));
  console.log('Backups:', `index.html.${stamp}.bak`, 'and', `image-studio.js.${stamp}.bak`);
  console.log('Next: run `node --check image-studio.js` then commit and deploy.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
