/* Image zoom + whole-vocabulary print catalog. UTF-8 Arabic strings. */
(() => {
  'use strict';

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const getWords = () => {
    try { return Array.isArray(words) ? words.slice() : []; }
    catch (_) { return []; }
  };
  const wordKey = (word) => {
    try { return typeof key === 'function' ? key(word.en) : String(word.en || '').trim().toLowerCase(); }
    catch (_) { return String(word.en || '').trim().toLowerCase(); }
  };
  const imageForWord = async (word) => {
    const k = wordKey(word);
    try {
      let source = typeof wordImage === 'function' ? wordImage(k) : null;
      if (!source && typeof CLOUD_IMG_KEYS !== 'undefined' && CLOUD_IMG_KEYS.has(k) && typeof cloudImage === 'function') {
        source = await cloudImage(k);
      }
      return typeof source === 'string' ? source : '';
    } catch (error) {
      console.warn('[image-zoom-print] Image could not be loaded for', word.en, error);
      return '';
    }
  };

  function setupCatalogPrint() {
    const controls = document.querySelector('.controls');
    if (!controls || document.getElementById('printAllWordsBtn')) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'printAllWordsBtn';
    button.className = 'btn catalog-print-launch';
    button.textContent = '🖨️ طباعة كل الكلمات والصور';
    button.title = 'معاينة وطباعة جميع كلمات الموقع وصورها وترجماتها';
    const exportButton = document.getElementById('exportBtn');
    if (exportButton && exportButton.parentElement === controls) exportButton.insertAdjacentElement('afterend', button);
    else controls.appendChild(button);

    const overlay = document.createElement('div');
    overlay.id = 'wordCatalogPrintPreview';
    overlay.className = 'wcp-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'wcpTitle');
    overlay.innerHTML = `
      <section class="wcp-panel" dir="rtl">
        <header class="wcp-header">
          <div><h2 id="wcpTitle">معاينة طباعة جميع الكلمات والصور</h2><p>سيتم تضمين كل كلمات الموقع من قاعدة البيانات، في جميع التصنيفات، وليس نتائج البحث الحالية فقط.</p></div>
          <button type="button" class="wcp-close" data-wcp-close aria-label="إغلاق المعاينة">×</button>
        </header>
        <div class="wcp-layout">
          <aside class="wcp-controls">
            <div class="wcp-control"><label for="wcpPaper">حجم الورق</label><select id="wcpPaper"><option value="A4">A4</option><option value="A5">A5</option></select></div>
            <div class="wcp-control"><label for="wcpOrientation">اتجاه الورقة</label><select id="wcpOrientation"><option value="portrait">رأسي</option><option value="landscape">أفقي</option></select></div>
            <div class="wcp-control"><label for="wcpColumns">عدد الأعمدة</label><select id="wcpColumns"><option value="1">عمود واحد</option><option value="2" selected>عمودان</option><option value="3">ثلاثة أعمدة</option></select></div>
            <div class="wcp-control"><label for="wcpImageHeight">ارتفاع الصورة <output id="wcpImageHeightOut">105 px</output></label><input id="wcpImageHeight" type="range" min="65" max="190" step="5" value="105"></div>
            <div class="wcp-control"><label for="wcpTextSize">حجم خط الكلمات <output id="wcpTextSizeOut">16 px</output></label><input id="wcpTextSize" type="range" min="12" max="24" step="1" value="16"></div>
            <div class="wcp-control"><label for="wcpMargin">هوامش الورقة <output id="wcpMarginOut">10 mm</output></label><input id="wcpMargin" type="range" min="5" max="20" step="1" value="10"></div>
            <p class="wcp-count" id="wcpCount">عدد الكلمات: —</p>
            <p class="wcp-status" id="wcpStatus" aria-live="polite">اضغط على زر المعاينة لتجهيز قائمة الكلمات والصور.</p>
            <p class="wcp-hint">تظهر الكلمة الإنجليزية وترجمتها العربية والصورة المتاحة والتصنيف. الكلمات التي ليس لها صورة محفوظة ستظهر مع علامة توضيحية.</p>
          </aside>
          <div class="wcp-preview-stage" id="wcpPreviewStage"><div class="wcp-sheet" id="wcpSheet"><div class="wcp-grid" id="wcpGrid"></div></div></div>
        </div>
        <footer class="wcp-actions"><button type="button" class="wcp-action" data-wcp-close>إغلاق</button><button type="button" class="wcp-action primary" id="wcpPrintNow" disabled>🖨️ طباعة جميع الكلمات</button></footer>
      </section>`;
    document.body.appendChild(overlay);

    const paper = overlay.querySelector('#wcpPaper');
    const orientation = overlay.querySelector('#wcpOrientation');
    const columns = overlay.querySelector('#wcpColumns');
    const imageHeight = overlay.querySelector('#wcpImageHeight');
    const textSize = overlay.querySelector('#wcpTextSize');
    const margin = overlay.querySelector('#wcpMargin');
    const sheet = overlay.querySelector('#wcpSheet');
    const grid = overlay.querySelector('#wcpGrid');
    const status = overlay.querySelector('#wcpStatus');
    const count = overlay.querySelector('#wcpCount');
    const printNow = overlay.querySelector('#wcpPrintNow');
    let buildToken = 0;

    function updateSettings() {
      const p = paper.value === 'A5' ? 'A5' : 'A4';
      const o = orientation.value === 'landscape' ? 'landscape' : 'portrait';
      const c = clamp(Number(columns.value) || 2, 1, 3);
      sheet.style.setProperty('--wcp-columns', String(c));
      sheet.style.setProperty('--wcp-image-height', `${imageHeight.value}px`);
      sheet.style.setProperty('--wcp-text-size', `${textSize.value}px`);
      sheet.style.setProperty('--wcp-margin', `${margin.value}mm`);
      overlay.querySelector('#wcpImageHeightOut').textContent = `${imageHeight.value} px`;
      overlay.querySelector('#wcpTextSizeOut').textContent = `${textSize.value} px`;
      overlay.querySelector('#wcpMarginOut').textContent = `${margin.value} mm`;
      const pageStyle = document.getElementById('wcpDynamicPageStyle') || document.createElement('style');
      pageStyle.id = 'wcpDynamicPageStyle';
      pageStyle.textContent = `@page { size: ${p} ${o}; margin: ${margin.value}mm; }`;
      if (!pageStyle.isConnected) document.head.appendChild(pageStyle);
    }

    function createWordCard(word, source) {
      const card = document.createElement('article'); card.className = 'wcp-word-card';
      const photo = document.createElement('div'); photo.className = 'wcp-photo';
      if (source) {
        const img = document.createElement('img'); img.src = source; img.alt = `صورة ${word.en || ''}`; img.loading = 'eager'; img.decoding = 'async'; photo.appendChild(img);
      } else {
        const noImage = document.createElement('span'); noImage.className = 'wcp-no-image'; noImage.textContent = 'لا توجد صورة محفوظة لهذه الكلمة'; photo.appendChild(noImage);
      }
      const details = document.createElement('div'); details.className = 'wcp-word-details';
      const english = document.createElement('h3'); english.className = 'wcp-english'; english.lang = 'en'; english.dir = 'ltr'; english.textContent = word.en || '';
      const arabic = document.createElement('p'); arabic.className = 'wcp-arabic'; arabic.lang = 'ar'; arabic.dir = 'rtl'; arabic.textContent = word.ar || 'لا توجد ترجمة محفوظة';
      const category = document.createElement('small'); category.className = 'wcp-category'; category.textContent = word.cat || 'عام';
      details.append(english, arabic, category); card.append(photo, details); return card;
    }

    async function buildCatalog() {
      const token = ++buildToken;
      const list = getWords().sort((a, b) => {
        const byCategory = String(a.cat || '').localeCompare(String(b.cat || ''), 'ar');
        return byCategory || String(a.en || '').localeCompare(String(b.en || ''), 'en');
      });
      grid.replaceChildren(); printNow.disabled = true; count.textContent = `عدد الكلمات: ${list.length}`;
      if (!list.length) { status.textContent = 'لم يتم العثور على كلمات. تأكد من اكتمال تحميل قاعدة البيانات ثم أعد المحاولة.'; return; }
      status.textContent = 'جاري تجهيز الكلمات والصور من الموقع...';
      for (let start = 0; start < list.length; start += 4) {
        if (token !== buildToken) return;
        const batch = list.slice(start, start + 4);
        const results = await Promise.all(batch.map(async (word) => ({ word, source: await imageForWord(word) })));
        if (token !== buildToken) return;
        results.forEach(({ word, source }) => grid.appendChild(createWordCard(word, source)));
        status.textContent = `تم تجهيز ${Math.min(start + batch.length, list.length)} من ${list.length} كلمة...`;
      }
      if (token !== buildToken) return;
      status.textContent = 'اكتملت المعاينة. يمكنك تغيير إعدادات الورق ثم الطباعة.';
      printNow.disabled = false; updateSettings();
    }

    function openCatalogPreview() {
      overlay.classList.add('open'); updateSettings(); buildCatalog();
      const closeButton = overlay.querySelector('[data-wcp-close]'); if (closeButton) closeButton.focus();
    }
    function closeCatalogPreview() { overlay.classList.remove('open'); document.body.classList.remove('wcp-printing'); }

    button.addEventListener('click', openCatalogPreview);
    overlay.querySelectorAll('[data-wcp-close]').forEach((close) => close.addEventListener('click', closeCatalogPreview));
    overlay.addEventListener('click', (event) => { if (event.target === overlay) closeCatalogPreview(); });
    [paper, orientation, columns, imageHeight, textSize, margin].forEach((control) => { control.addEventListener('input', updateSettings); control.addEventListener('change', updateSettings); });
    printNow.addEventListener('click', async () => {
      updateSettings(); status.textContent = 'جاري تجهيز الصور قبل فتح نافذة الطباعة...';
      const images = Array.from(grid.querySelectorAll('img'));
      await Promise.all(images.map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => {
        const finish = () => resolve(); img.addEventListener('load', finish, { once: true }); img.addEventListener('error', finish, { once: true }); setTimeout(finish, 7000);
      })));
      try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (_) {}
      document.body.classList.add('wcp-printing'); window.print();
    });
    window.addEventListener('afterprint', () => document.body.classList.remove('wcp-printing'));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && overlay.classList.contains('open')) closeCatalogPreview(); });
  }

  function setupImageZoom() {
    const lightbox = document.querySelector('.image-lightbox'); if (!lightbox) return;
    const panel = lightbox.querySelector('.image-lightbox-panel'); const image = lightbox.querySelector('.image-lightbox-image');
    if (!panel || !image || panel.querySelector('.img-lightbox-toolbar')) return;
    let zoom = 1, panX = 0, panY = 0, dragPointer = null;
    function applyZoom() { image.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`; image.style.cursor = zoom > 1 ? (dragPointer ? 'grabbing' : 'grab') : 'default'; }
    function resetZoom() { zoom = 1; panX = 0; panY = 0; dragPointer = null; image.classList.remove('is-panning'); applyZoom(); }
    function changeZoom(nextZoom) { zoom = clamp(nextZoom, 1, 5); if (zoom === 1) { panX = 0; panY = 0; } applyZoom(); }
    const toolbar = document.createElement('div'); toolbar.className = 'img-lightbox-toolbar'; toolbar.setAttribute('aria-label', 'أدوات تكبير الصورة');
    function addTool(label, title, callback) {
      const control = document.createElement('button'); control.type = 'button'; control.className = 'img-lightbox-tool'; control.textContent = label; control.title = title; control.setAttribute('aria-label', title);
      control.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); callback(); }); control.addEventListener('keydown', (event) => event.stopPropagation()); toolbar.appendChild(control);
    }
    addTool('− تصغير', 'تصغير الصورة', () => changeZoom(zoom / 1.2));
    addTool('+ تكبير', 'تكبير الصورة', () => changeZoom(zoom * 1.2));
    addTool('الحجم الأصلي', 'إعادة الصورة إلى حجمها الأصلي', resetZoom); panel.appendChild(toolbar);
    image.addEventListener('wheel', (event) => { if (!lightbox.classList.contains('open')) return; event.preventDefault(); changeZoom(zoom * (event.deltaY < 0 ? 1.12 : 1 / 1.12)); }, { passive: false });
    image.addEventListener('pointerdown', (event) => {
      if (zoom <= 1 || event.button !== 0) return; dragPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, panX, panY }; image.setPointerCapture(event.pointerId); image.classList.add('is-panning'); applyZoom();
    });
    image.addEventListener('pointermove', (event) => { if (!dragPointer || dragPointer.id !== event.pointerId) return; panX = dragPointer.panX + event.clientX - dragPointer.x; panY = dragPointer.panY + event.clientY - dragPointer.y; applyZoom(); });
    const endPan = (event) => { if (!dragPointer || (event && dragPointer.id !== event.pointerId)) return; dragPointer = null; image.classList.remove('is-panning'); applyZoom(); };
    image.addEventListener('pointerup', endPan); image.addEventListener('pointercancel', endPan); image.addEventListener('dragstart', (event) => event.preventDefault());
    image.addEventListener('dblclick', (event) => { event.preventDefault(); changeZoom(zoom === 1 ? 2 : 1); });
    const observer = new MutationObserver(() => { if (lightbox.classList.contains('open')) resetZoom(); }); observer.observe(lightbox, { attributes: true, attributeFilter: ['class'] }); resetZoom();
  }

  setupCatalogPrint();
  setupImageZoom();
  console.info('[image-zoom-print] Whole-site print catalog and image zoom are ready.');
})();