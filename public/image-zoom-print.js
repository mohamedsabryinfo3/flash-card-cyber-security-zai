/* Image zoom and print preview add-on. Kept in a separate file to avoid altering the main app script. */
(() => {
  'use strict';

  const lightbox = document.querySelector('.image-lightbox');
  if (!lightbox) {
    console.error('[image-zoom-print] Lightbox element was not found.');
    return;
  }
  const panel = lightbox.querySelector('.image-lightbox-panel');
  const image = lightbox.querySelector('.image-lightbox-image');
  const caption = lightbox.querySelector('.image-lightbox-caption');
  if (!panel || !image || !caption || panel.querySelector('.img-lightbox-toolbar')) return;

  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let dragPointer = null;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function applyZoom() {
    image.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    image.style.cursor = zoom > 1 ? (dragPointer ? 'grabbing' : 'grab') : 'default';
  }

  function resetZoom() {
    zoom = 1;
    panX = 0;
    panY = 0;
    dragPointer = null;
    image.classList.remove('is-panning');
    applyZoom();
  }

  function changeZoom(nextZoom) {
    zoom = clamp(nextZoom, 1, 5);
    if (zoom === 1) {
      panX = 0;
      panY = 0;
    }
    applyZoom();
  }

  const toolbar = document.createElement('div');
  toolbar.className = 'img-lightbox-toolbar';
  toolbar.setAttribute('aria-label', 'Ø£Ø¯ÙˆØ§Øª ØªÙƒØ¨ÙŠØ± ÙˆØ·Ø¨Ø§Ø¹Ø© Ø§Ù„ØµÙˆØ±Ø©');

  function addTool(label, title, className, callback) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `img-lightbox-tool${className ? ` ${className}` : ''}`;
    button.textContent = label;
    button.title = title;
    button.setAttribute('aria-label', title);
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      callback();
    });
    button.addEventListener('keydown', (event) => event.stopPropagation());
    toolbar.appendChild(button);
    return button;
  }

  addTool('âˆ’', 'ØªØµØºÙŠØ± Ø§Ù„ØµÙˆØ±Ø©', '', () => changeZoom(zoom / 1.2));
  addTool('+', 'ØªÙƒØ¨ÙŠØ± Ø§Ù„ØµÙˆØ±Ø©', '', () => changeZoom(zoom * 1.2));
  addTool('100%', 'Ø¥Ø¹Ø§Ø¯Ø© Ø§Ù„ØµÙˆØ±Ø© Ø¥Ù„Ù‰ Ø§Ù„Ø­Ø¬Ù… Ø§Ù„Ø£ØµÙ„ÙŠ', '', resetZoom);

  const preview = document.createElement('div');
  preview.id = 'imagePrintPreview';
  preview.className = 'ipp-overlay';
  preview.setAttribute('role', 'dialog');
  preview.setAttribute('aria-modal', 'true');
  preview.innerHTML = `
    <section class="ipp-panel" dir="rtl">
      <header class="ipp-header">
        <div><h2>ðŸ–¨ï¸ Ù…Ø¹Ø§ÙŠÙ†Ø© Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„ØµÙˆØ±Ø© ÙˆØ§Ù„ØªØ±Ø¬Ù…Ø©</h2><p>Ø³ØªØ¸Ù‡Ø± ÙÙŠ Ø§Ù„ÙˆØ±Ù‚Ø© Ø§Ù„ØµÙˆØ±Ø© ÙˆØ§Ù„Ù…ØµØ·Ù„Ø­ ÙˆØªØ±Ø¬Ù…ØªÙ‡ ÙÙ‚Ø·ØŒ Ø¯ÙˆÙ† Ù‡ÙŠØ¯Ø± Ø£Ùˆ ÙÙˆØªØ± Ø§Ù„Ù…ÙˆÙ‚Ø¹.</p></div>
        <button type="button" class="ipp-close" data-ipp-close aria-label="Ø¥ØºÙ„Ø§Ù‚">Ã—</button>
      </header>
      <div class="ipp-layout">
        <aside class="ipp-controls">
          <div class="ipp-control"><label for="ippPaper">Ø­Ø¬Ù… Ø§Ù„ÙˆØ±Ù‚</label><select id="ippPaper"><option value="A4">A4</option><option value="A5">A5</option></select></div>
          <div class="ipp-control"><label for="ippOrientation">Ø§ØªØ¬Ø§Ù‡ Ø§Ù„ØµÙØ­Ø©</label><select id="ippOrientation"><option value="portrait">Ø±Ø£Ø³ÙŠ (Portrait)</option><option value="landscape">Ø£ÙÙ‚ÙŠ (Landscape)</option></select></div>
          <div class="ipp-control"><label for="ippImageSize">Ø­Ø¬Ù… Ø§Ù„ØµÙˆØ±Ø© <output id="ippImageOut">90%</output></label><input id="ippImageSize" type="range" min="40" max="100" step="5" value="90"></div>
          <div class="ipp-control"><label for="ippTextSize">Ø­Ø¬Ù… Ø§Ù„ØªØ±Ø¬Ù…Ø© <output id="ippTextOut">20 px</output></label><input id="ippTextSize" type="range" min="14" max="32" step="1" value="20"></div>
          <div class="ipp-control"><label for="ippMargin">Ù‡ÙˆØ§Ù…Ø´ Ø§Ù„ÙˆØ±Ù‚Ø© <output id="ippMarginOut">10 mm</output></label><input id="ippMargin" type="range" min="5" max="20" step="1" value="10"></div>
          <p class="ipp-hint">ÙÙŠ Ù†Ø§ÙØ°Ø© Ø§Ù„Ø·Ø¨Ø§Ø¹Ø© Ø§Ø®ØªØ± Â«Ù…Ù„Ø§Ø¡Ù…Ø© Ø¥Ù„Ù‰ Ø§Ù„ØµÙØ­Ø©Â»ØŒ ÙˆØ£Ù„ØºÙ Headers and footers Ù„Ù…Ù†Ø¹ Ø·Ø¨Ø§Ø¹Ø© Ø±Ø§Ø¨Ø· Ø§Ù„Ù…ÙˆÙ‚Ø¹ ÙˆØ§Ù„ØªØ§Ø±ÙŠØ®.</p>
        </aside>
        <div class="ipp-preview-stage"><article class="ipp-sheet" id="ippSheet"><img id="ippImage" alt="ØµÙˆØ±Ø© Ø§Ù„Ù…ØµØ·Ù„Ø­"><h3 class="ipp-term" id="ippTerm"></h3><p class="ipp-translation" id="ippTranslation" lang="ar" dir="rtl"></p></article></div>
      </div>
      <footer class="ipp-actions"><button type="button" class="ipp-action" data-ipp-close>Ø¥ØºÙ„Ø§Ù‚</button><button type="button" class="ipp-action primary" id="ippDoPrint">ðŸ–¨ï¸ Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø¢Ù†</button></footer>
    </section>`;
  document.body.appendChild(preview);

  const sheet = preview.querySelector('#ippSheet');
  const previewImage = preview.querySelector('#ippImage');
  const termNode = preview.querySelector('#ippTerm');
  const translationNode = preview.querySelector('#ippTranslation');
  const paper = preview.querySelector('#ippPaper');
  const orientation = preview.querySelector('#ippOrientation');
  const imageSize = preview.querySelector('#ippImageSize');
  const textSize = preview.querySelector('#ippTextSize');
  const margin = preview.querySelector('#ippMargin');
  const pageStyle = document.createElement('style');
  pageStyle.id = 'ippDynamicPageStyle';
  document.head.appendChild(pageStyle);

  function getCurrentWord() {
    let trigger = null;
    let matchingWord = null;
    try {
      if (typeof lastImageZoomTrigger !== 'undefined') trigger = lastImageZoomTrigger;
      const card = trigger && trigger.closest('.card');
      const cardKey = card && card.dataset ? card.dataset.k : '';
      if (cardKey && Array.isArray(words) && typeof key === 'function') {
        matchingWord = words.find((word) => key(word.en) === cardKey) || null;
      }
    } catch (error) {
      console.warn('[image-zoom-print] Could not resolve the card translation:', error);
    }

    if (!matchingWord) {
      const label = (caption.textContent || '').trim();
      try {
        if (label && Array.isArray(words) && typeof key === 'function') {
          matchingWord = words.find((word) => key(word.en) === key(label)) || null;
        }
      } catch (_) {}
    }

    return matchingWord || { en: (caption.textContent || 'Cybersecurity term').trim(), ar: '' };
  }

  function updatePreviewSettings() {
    const paperSize = paper.value === 'A5' ? 'A5' : 'A4';
    const pageOrientation = orientation.value === 'landscape' ? 'landscape' : 'portrait';
    sheet.classList.toggle('a5', paperSize === 'A5');
    sheet.classList.toggle('landscape', pageOrientation === 'landscape');
    sheet.style.setProperty('--ipp-image-width', `${imageSize.value}%`);
    sheet.style.setProperty('--ipp-text-size', `${textSize.value}px`);
    sheet.style.setProperty('--ipp-margin', `${margin.value}mm`);
    preview.querySelector('#ippImageOut').textContent = `${imageSize.value}%`;
    preview.querySelector('#ippTextOut').textContent = `${textSize.value} px`;
    preview.querySelector('#ippMarginOut').textContent = `${margin.value} mm`;
    pageStyle.textContent = `@page { size: ${paperSize} ${pageOrientation}; margin: 8mm; }`;
  }

  function openPrintPreview() {
    const source = image.currentSrc || image.src;
    if (!source) return;
    const word = getCurrentWord();
    previewImage.src = source;
    previewImage.alt = word.en || '';
    termNode.textContent = word.en || '';
    translationNode.textContent = word.ar || 'Ù„Ø§ ØªÙˆØ¬Ø¯ ØªØ±Ø¬Ù…Ø© Ù…Ø­ÙÙˆØ¸Ø© Ù„Ù‡Ø°Ø§ Ø§Ù„Ù…ØµØ·Ù„Ø­.';
    preview.classList.add('open');
    const closeButton = preview.querySelector('[data-ipp-close]');
    if (closeButton) closeButton.focus();
    updatePreviewSettings();
  }

  function closePrintPreview() {
    preview.classList.remove('open');
    document.body.classList.remove('ipp-printing');
  }

  const printButton = addTool('ðŸ–¨ï¸ Ø·Ø¨Ø§Ø¹Ø©', 'Ù…Ø¹Ø§ÙŠÙ†Ø© ÙˆØ·Ø¨Ø§Ø¹Ø© Ø§Ù„ØµÙˆØ±Ø© Ù…Ø¹ Ø§Ù„ØªØ±Ø¬Ù…Ø©', 'print', openPrintPreview);
  panel.appendChild(toolbar);

  image.addEventListener('wheel', (event) => {
    if (!lightbox.classList.contains('open')) return;
    event.preventDefault();
    changeZoom(zoom * (event.deltaY < 0 ? 1.12 : 1 / 1.12));
  }, { passive: false });

  image.addEventListener('pointerdown', (event) => {
    if (zoom <= 1 || event.button !== 0) return;
    dragPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, panX, panY };
    image.setPointerCapture(event.pointerId);
    image.classList.add('is-panning');
    applyZoom();
  });
  image.addEventListener('pointermove', (event) => {
    if (!dragPointer || dragPointer.id !== event.pointerId) return;
    panX = dragPointer.panX + event.clientX - dragPointer.x;
    panY = dragPointer.panY + event.clientY - dragPointer.y;
    applyZoom();
  });
  function endPan(event) {
    if (!dragPointer || (event && dragPointer.id !== event.pointerId)) return;
    dragPointer = null;
    image.classList.remove('is-panning');
    applyZoom();
  }
  image.addEventListener('pointerup', endPan);
  image.addEventListener('pointercancel', endPan);
  image.addEventListener('dragstart', (event) => event.preventDefault());
  image.addEventListener('dblclick', (event) => {
    event.preventDefault();
    changeZoom(zoom === 1 ? 2 : 1);
  });

  const observer = new MutationObserver(() => {
    if (lightbox.classList.contains('open')) resetZoom();
  });
  observer.observe(lightbox, { attributes: true, attributeFilter: ['class'] });

  [paper, orientation, imageSize, textSize, margin].forEach((control) => {
    control.addEventListener('input', updatePreviewSettings);
    control.addEventListener('change', updatePreviewSettings);
  });
  preview.querySelectorAll('[data-ipp-close]').forEach((button) => {
    button.addEventListener('click', closePrintPreview);
  });
  preview.addEventListener('click', (event) => {
    if (event.target === preview) closePrintPreview();
  });
  preview.querySelector('#ippDoPrint').addEventListener('click', () => {
    updatePreviewSettings();
    document.body.classList.add('ipp-printing');
    window.print();
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('ipp-printing'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && preview.classList.contains('open')) closePrintPreview();
  });

  resetZoom();
  console.info('[image-zoom-print] Zoom and print preview are ready.');
})();