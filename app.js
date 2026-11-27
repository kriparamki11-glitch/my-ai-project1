/**
 * CropGuard Main UI Controller
 */
(function (global) {
  'use strict';

  const STORAGE_HISTORY_KEY = 'cropguard_field_log_v1';
  const SESSION_API_KEY = 'cropguard_gemini_api_key';

  const state = {
    selectedCrop: 'auto',
    selectedTags: new Set(),
    currentImageDataUrl: null,
    currentImageMime: 'image/jpeg',
    currentFileName: '',
    lastAnalysis: null,
    activeDiseaseId: null,
    viewMode: 'original' // 'original' | 'overlay'
  };

  const els = {};

  function qs(id) {
    return document.getElementById(id);
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 3000);
  }

  function severityBadgeClass(severity) {
    switch (severity) {
      case 'Critical':
        return 'badge-critical';
      case 'High':
        return 'badge-high';
      case 'Moderate':
        return 'badge-moderate';
      default:
        return 'badge-low';
    }
  }

  function initDomRefs() {
    els.dropZone = qs('drop-zone');
    els.fileInput = qs('file-input');
    els.cameraInput = qs('camera-input');
    els.browseBtn = qs('browse-btn');
    els.cameraBtn = qs('camera-btn');
    els.cropPills = qs('crop-pills');
    els.symptomTags = qs('symptom-tags');
    els.reanalyzeBtn = qs('reanalyze-btn');

    els.emptyState = qs('empty-state-card');
    els.resultsContainer = qs('results-container');
    els.inspectedFilename = qs('inspected-filename');
    els.inspectedSubtitle = qs('inspected-subtitle');
    els.previewImage = qs('preview-image');
    els.overlayImage = qs('overlay-image');
    els.viewOriginalBtn = qs('view-original-btn');
    els.viewOverlayBtn = qs('view-overlay-btn');
    els.tissueBars = qs('tissue-bars');
    els.lowPlantWarning = qs('low-plant-warning');

    els.diagSeverityBadge = qs('diag-severity-badge');
    els.diagPathogenBadge = qs('diag-pathogen-badge');
    els.diagConfidenceBadge = qs('diag-confidence-badge');
    els.diagTitle = qs('diag-title');
    els.diagPathogenName = qs('diag-pathogen-name');
    els.diagSummary = qs('diag-summary');
    els.diagReasons = qs('diag-reasons');
    els.diagConditions = qs('diag-conditions');
    els.diagSymptomsList = qs('diag-symptoms-list');
    els.diagImmediateList = qs('diag-immediate-list');
    els.diagOrganicList = qs('diag-organic-list');
    els.diagChemicalList = qs('diag-chemical-list');
    els.diagPreventionList = qs('diag-prevention-list');
    els.diagLookalikesList = qs('diag-lookalikes-list');
    els.differentialList = qs('differential-list');

    els.saveHistoryBtn = qs('save-history-btn');
    els.printReportBtn = qs('print-report-btn');
    els.copyReportBtn = qs('copy-report-btn');
    els.runAiOpinionBtn = qs('run-ai-opinion-btn');
    els.aiOpinionOutput = qs('ai-opinion-output');

    els.librarySearch = qs('library-search');
    els.libraryCropFilter = qs('library-crop-filter');
    els.libraryTypeFilter = qs('library-type-filter');
    els.libraryGrid = qs('library-grid');

    els.historyGrid = qs('history-grid');
    els.historyCountBadge = qs('history-count-badge');
    els.clearHistoryBtn = qs('clear-history-btn');

    els.aiModal = qs('ai-modal');
    els.openAiSettingsBtn = qs('open-ai-settings-btn');
    els.closeAiModalBtn = qs('close-ai-modal-btn');
    els.geminiKeyInput = qs('gemini-key-input');
    els.saveAiKeyBtn = qs('save-ai-key-btn');
    els.clearAiKeyBtn = qs('clear-ai-key-btn');

    els.libModal = qs('library-modal');
    els.closeLibModalBtn = qs('close-lib-modal-btn');
    els.libModalBadges = qs('lib-modal-badges');
    els.libModalTitle = qs('lib-modal-title');
    els.libModalPathogen = qs('lib-modal-pathogen');
    els.libModalBody = qs('lib-modal-body');

    els.toast = qs('toast');
  }

  function renderCropAndSymptomControls() {
    const { CROPS, SYMPTOM_TAGS } = global.CropGuard.DB;

    els.cropPills.innerHTML = '';
    CROPS.forEach((crop) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-pill${state.selectedCrop === crop.id ? ' selected' : ''}`;
      btn.dataset.cropId = crop.id;
      btn.textContent = `${crop.icon} ${crop.label}`;
      btn.addEventListener('click', () => {
        state.selectedCrop = crop.id;
        updateCropPillSelection();
        if (state.lastAnalysis) runDiagnosisFromCurrentMetrics();
      });
      els.cropPills.appendChild(btn);

      if (crop.id !== 'auto') {
        const opt = document.createElement('option');
        opt.value = crop.id;
        opt.textContent = crop.label;
        els.libraryCropFilter.appendChild(opt);
      }
    });

    els.symptomTags.innerHTML = '';
    SYMPTOM_TAGS.forEach((tag) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-pill';
      btn.dataset.tagId = tag.id;
      btn.textContent = tag.label;
      btn.addEventListener('click', () => {
        if (state.selectedTags.has(tag.id)) {
          state.selectedTags.delete(tag.id);
          btn.classList.remove('selected');
        } else {
          state.selectedTags.add(tag.id);
          btn.classList.add('selected');
        }
        if (state.lastAnalysis) runDiagnosisFromCurrentMetrics();
      });
      els.symptomTags.appendChild(btn);
    });
  }

  function updateCropPillSelection() {
    els.cropPills.querySelectorAll('.choice-pill').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.cropId === state.selectedCrop);
    });
  }

  function setListItems(ul, items) {
    ul.innerHTML = '';
    (items || []).forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      ul.appendChild(li);
    });
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    const isOverlay = mode === 'overlay';
    els.previewImage.classList.toggle('hidden', isOverlay);
    els.overlayImage.classList.toggle('hidden', !isOverlay);
    els.viewOriginalBtn.classList.toggle('active', !isOverlay);
    els.viewOverlayBtn.classList.toggle('active', isOverlay);
  }

  function renderTissueBars(metrics) {
    const entries = [
      { label: 'Healthy Green', val: metrics.healthyGreen, color: '#3b9c56' },
      { label: 'Chlorosis (Yellow)', val: metrics.yellowChlorosis, color: '#eab308' },
      { label: 'Necrotic / Spots', val: metrics.brownNecrosis, color: '#dc2626' },
      { label: 'Rust Pustules', val: metrics.orangeRust, color: '#f97316' },
      { label: 'Powdery White', val: metrics.whitePowder, color: '#38bdf8' },
      { label: 'Gray / Mold', val: metrics.grayMold, color: '#a855f7' }
    ];

    els.tissueBars.innerHTML = '';
    entries.forEach((item) => {
      const pct = Math.min(100, Math.round(item.val * 100));
      const div = document.createElement('div');
      div.className = 'metric-chip';
      div.innerHTML = `
        <div class="metric-chip-head">
          <span>${item.label}</span>
          <span>${pct}%</span>
        </div>
        <div class="metric-track">
          <div class="metric-fill" style="width:${pct}%;background:${item.color}"></div>
        </div>
      `;
      els.tissueBars.appendChild(div);
    });
  }

  function renderSelectedMatch(matchObj) {
    const { disease, confidence, reasons } = matchObj;
    state.activeDiseaseId = disease.id;

    els.diagSeverityBadge.textContent = `${disease.severity} Risk`;
    els.diagSeverityBadge.className = `badge ${severityBadgeClass(disease.severity)}`;

    els.diagPathogenBadge.textContent = disease.pathogenType;
    els.diagConfidenceBadge.textContent = `${confidence}% Visual Match`;

    els.diagTitle.textContent = disease.name;
    els.diagPathogenName.textContent = disease.pathogen;
    els.diagSummary.textContent = disease.summary;
    els.diagConditions.textContent = disease.favorableConditions;

    setListItems(els.diagReasons, reasons);
    setListItems(els.diagSymptomsList, disease.symptoms);
    setListItems(els.diagImmediateList, disease.immediateActions);
    setListItems(els.diagOrganicList, disease.organicTreatments);
    setListItems(els.diagChemicalList, disease.chemicalTreatments);
    setListItems(els.diagPreventionList, disease.prevention);
    setListItems(els.diagLookalikesList, disease.lookAlikes);

    els.differentialList.querySelectorAll('.diff-item').forEach((card) => {
      card.classList.toggle('active-match', card.dataset.diseaseId === disease.id);
    });
  }

  function runDiagnosisFromCurrentMetrics() {
    if (!state.lastAnalysis) return;
    const diagnosisResult = global.CropGuard.Analyzer.diagnose({
      metrics: state.lastAnalysis.metrics,
      selectedCrop: state.selectedCrop,
      selectedTags: Array.from(state.selectedTags)
    });

    els.lowPlantWarning.classList.toggle('hidden', !diagnosisResult.lowPlantWarning);
    renderTissueBars(diagnosisResult.metrics);

    // Render differential cards
    els.differentialList.innerHTML = '';
    diagnosisResult.topMatches.forEach((match, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `diff-item${idx === 0 ? ' active-match' : ''}`;
      btn.dataset.diseaseId = match.disease.id;
      btn.innerHTML = `
        <div class="diff-item-top">
          <span class="badge ${severityBadgeClass(match.disease.severity)}">${match.disease.pathogenType}</span>
          <span class="badge badge-accent">${match.confidence}%</span>
        </div>
        <strong>${match.disease.name}</strong>
        <small>${match.disease.pathogen}</small>
      `;
      btn.addEventListener('click', () => renderSelectedMatch(match));
      els.differentialList.appendChild(btn);
    });

    if (diagnosisResult.topMatches.length > 0) {
      renderSelectedMatch(diagnosisResult.topMatches[0]);
    }
  }

  function processLoadedImage(dataUrl, label, mimeType) {
    state.currentImageDataUrl = dataUrl;
    state.currentFileName = label || 'Crop Photo';
    state.currentImageMime = mimeType || 'image/jpeg';

    const img = new Image();
    img.onload = () => {
      const analysis = global.CropGuard.Analyzer.analyzeImageElement(img);
      state.lastAnalysis = analysis;

      els.emptyState.classList.add('hidden');
      els.resultsContainer.classList.remove('hidden');
      els.reanalyzeBtn.disabled = false;

      els.inspectedFilename.textContent = state.currentFileName;
      els.inspectedSubtitle.textContent = `Analyzed ${img.naturalWidth}×${img.naturalHeight}px leaf photo`;
      els.previewImage.src = dataUrl;
      els.overlayImage.src = analysis.overlayDataUrl;
      els.aiOpinionOutput.classList.add('hidden');
      els.aiOpinionOutput.textContent = '';

      setViewMode('original');
      runDiagnosisFromCurrentMetrics();

      if (window.innerWidth < 920) {
        els.resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    img.onerror = () => {
      showToast('Could not read that image file. Try a JPG or PNG photo.');
    };
    img.src = dataUrl;
  }

  function setActiveSampleChip(activeBtn) {
    document.querySelectorAll('.sample-chip').forEach((chip) => {
      chip.classList.toggle('active-sample', chip === activeBtn);
    });
  }

  function handleFileSelected(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file (JPG, PNG, or WebP).');
      return;
    }
    setActiveSampleChip(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      processLoadedImage(e.target.result, file.name, file.type);
    };
    reader.readAsDataURL(file);
  }

  function loadSampleImage(samplePath, cropId, label, chipBtn) {
    setActiveSampleChip(chipBtn || null);
    if (cropId) {
      state.selectedCrop = cropId;
      updateCropPillSelection();
    }

    const img = new Image();
    img.onload = () => {
      // Draw to canvas so we always have a clean data URL even over file://
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      try {
        const dataUrl = c.toDataURL('image/jpeg', 0.92);
        processLoadedImage(dataUrl, label, 'image/jpeg');
      } catch (_err) {
        // Fallback if canvas tainted
        processLoadedImage(samplePath, label, 'image/jpeg');
      }
    };
    img.onerror = () => {
      showToast('Sample image could not be loaded.');
    };
    img.src = samplePath;
  }

  /* Field Log History */
  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY) || '[]');
    } catch (_e) {
      return [];
    }
  }

  function setHistory(entries) {
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(entries.slice(0, 18)));
    renderHistory();
  }

  function createThumbnail(dataUrl, cb) {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      const w = 320;
      const h = Math.max(180, Math.round((img.naturalHeight / img.naturalWidth) * w));
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      cb(c.toDataURL('image/jpeg', 0.72));
    };
    img.src = dataUrl;
  }

  function saveCurrentScanToHistory() {
    if (!state.currentImageDataUrl || !state.activeDiseaseId) return;
    const disease = global.CropGuard.DB.DISEASES.find((d) => d.id === state.activeDiseaseId);
    if (!disease) return;

    createThumbnail(state.currentImageDataUrl, (thumb) => {
      const entries = getHistory();
      entries.unshift({
        id: Date.now().toString(36),
        savedAt: new Date().toLocaleString(),
        crop: state.selectedCrop,
        diseaseId: disease.id,
        diseaseName: disease.name,
        severity: disease.severity,
        confidenceText: els.diagConfidenceBadge.textContent,
        thumb
      });
      setHistory(entries);
      showToast('Saved scan to Field Log.');
    });
  }

  function renderHistory() {
    const entries = getHistory();
    els.historyCountBadge.textContent = String(entries.length);
    els.historyGrid.innerHTML = '';

    if (entries.length === 0) {
      els.historyGrid.innerHTML =
        '<p class="muted">No saved field scans yet. Analyze a photo and click <strong>Save to Log</strong> to keep a scouting record.</p>';
      return;
    }

    entries.forEach((entry) => {
      const card = document.createElement('div');
      card.className = 'history-card';
      card.innerHTML = `
        <div>
          <img class="history-thumb" src="${entry.thumb}" alt="${entry.diseaseName}" />
          <div style="margin-top:0.6rem;display:flex;gap:0.4rem;flex-wrap:wrap;">
            <span class="badge ${severityBadgeClass(entry.severity)}">${entry.severity}</span>
            <span class="badge badge-accent">${entry.confidenceText}</span>
          </div>
          <h3>${entry.diseaseName}</h3>
          <p class="muted-small">${entry.savedAt} • Crop: ${entry.crop}</p>
        </div>
        <div class="history-actions">
          <button type="button" class="btn btn-secondary btn-sm reload-btn">View Photo</button>
          <button type="button" class="btn btn-ghost btn-sm delete-btn">Delete</button>
        </div>
      `;

      card.querySelector('.reload-btn').addEventListener('click', () => {
        state.selectedCrop = entry.crop || 'auto';
        updateCropPillSelection();
        processLoadedImage(entry.thumb, `Saved: ${entry.diseaseName}`, 'image/jpeg');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      card.querySelector('.delete-btn').addEventListener('click', () => {
        const next = getHistory().filter((item) => item.id !== entry.id);
        setHistory(next);
      });

      els.historyGrid.appendChild(card);
    });
  }

  /* Disease Reference Library */
  function renderLibrary() {
    const { DISEASES } = global.CropGuard.DB;
    const query = els.librarySearch.value.trim().toLowerCase();
    const cropFilter = els.libraryCropFilter.value;
    const typeFilter = els.libraryTypeFilter.value;

    const filtered = DISEASES.filter((d) => {
      if (d.id === 'healthy') return false;
      if (cropFilter !== 'all' && !d.crops.includes(cropFilter) && !d.crops.includes('auto')) {
        return false;
      }
      if (typeFilter !== 'all' && d.pathogenType !== typeFilter) return false;
      if (query) {
        const hay = `${d.name} ${d.pathogen} ${d.summary} ${d.crops.join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    els.libraryGrid.innerHTML = '';
    if (filtered.length === 0) {
      els.libraryGrid.innerHTML = '<p class="muted">No matching diseases found for that filter.</p>';
      return;
    }

    filtered.forEach((d) => {
      const card = document.createElement('article');
      card.className = 'lib-card';
      card.innerHTML = `
        <div>
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
            <span class="badge ${severityBadgeClass(d.severity)}">${d.severity} Risk</span>
            <span class="badge badge-neutral">${d.pathogenType}</span>
          </div>
          <h3>${d.name}</h3>
          <p class="muted-small" style="font-style:italic;margin-bottom:0.45rem;">${d.pathogen}</p>
          <p>${d.summary}</p>
        </div>
        <div>
          <p class="muted-small" style="margin-bottom:0.5rem;"><strong>Crops:</strong> ${d.crops.join(', ')}</p>
          <button type="button" class="btn btn-secondary btn-sm btn-full">Read Field Guide</button>
        </div>
      `;
      card.querySelector('button').addEventListener('click', () => openLibraryModal(d));
      els.libraryGrid.appendChild(card);
    });
  }

  function openLibraryModal(d) {
    els.libModalBadges.innerHTML = `
      <span class="badge ${severityBadgeClass(d.severity)}">${d.severity} Risk</span>
      <span class="badge badge-neutral">${d.pathogenType}</span>
    `;
    els.libModalTitle.textContent = d.name;
    els.libModalPathogen.textContent = `${d.pathogen} • Crops: ${d.crops.join(', ')}`;

    const renderUl = (arr) => `<ul>${arr.map((x) => `<li>${x}</li>`).join('')}</ul>`;

    els.libModalBody.innerHTML = `
      <p>${d.summary}</p>
      <h4>Key Symptoms</h4>
      ${renderUl(d.symptoms)}
      <h4>Favorable Conditions</h4>
      <p>${d.favorableConditions}</p>
      <h4>Immediate Field Actions</h4>
      ${renderUl(d.immediateActions)}
      <h4>Organic &amp; Biological Control</h4>
      ${renderUl(d.organicTreatments)}
      <h4>Chemical Control Options</h4>
      ${renderUl(d.chemicalTreatments)}
      <h4>Prevention</h4>
      ${renderUl(d.prevention)}
    `;
    els.libModal.classList.remove('hidden');
  }

  /* Optional Gemini Vision Second Opinion */
  async function handleRunAiOpinion() {
    const apiKey = sessionStorage.getItem(SESSION_API_KEY) || '';
    if (!apiKey) {
      els.aiModal.classList.remove('hidden');
      showToast('Enter a Gemini API key to use AI Vision second opinion.');
      return;
    }
    if (!state.currentImageDataUrl) return;

    const base64 = state.currentImageDataUrl.split(',')[1];
    els.runAiOpinionBtn.disabled = true;
    els.runAiOpinionBtn.textContent = 'Analyzing photo...';
    els.aiOpinionOutput.classList.remove('hidden');
    els.aiOpinionOutput.textContent = 'Sending photo to Gemini Vision for a second opinion...';

    try {
      const reply = await global.CropGuard.Analyzer.analyzeWithGeminiApi({
        apiKey,
        base64Image: base64,
        mimeType: state.currentImageMime,
        selectedCrop: state.selectedCrop,
        selectedTags: Array.from(state.selectedTags)
      });
      els.aiOpinionOutput.textContent = reply;
    } catch (err) {
      els.aiOpinionOutput.textContent = `Could not reach Gemini Vision: ${err.message}`;
    } finally {
      els.runAiOpinionBtn.disabled = false;
      els.runAiOpinionBtn.textContent = '✨ Ask AI Vision';
    }
  }

  function bindEvents() {
    els.browseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      els.fileInput.click();
    });
    els.cameraBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      els.cameraInput.click();
    });

    els.dropZone.addEventListener('click', () => els.fileInput.click());
    els.dropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        els.fileInput.click();
      }
    });

    els.fileInput.addEventListener('change', (e) => handleFileSelected(e.target.files[0]));
    els.cameraInput.addEventListener('change', (e) => handleFileSelected(e.target.files[0]));

    els.dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      els.dropZone.classList.add('drag-over');
    });
    els.dropZone.addEventListener('dragleave', () => {
      els.dropZone.classList.remove('drag-over');
    });
    els.dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      els.dropZone.classList.remove('drag-over');
      handleFileSelected(e.dataTransfer.files[0]);
    });

    document.querySelectorAll('.sample-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        loadSampleImage(btn.dataset.sample, btn.dataset.crop, btn.dataset.label, btn);
      });
    });

    els.reanalyzeBtn.addEventListener('click', () => {
      runDiagnosisFromCurrentMetrics();
      showToast('Updated diagnosis with your crop & symptom selections.');
    });

    els.viewOriginalBtn.addEventListener('click', () => setViewMode('original'));
    els.viewOverlayBtn.addEventListener('click', () => setViewMode('overlay'));

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.tab-panel').forEach((panel) => {
          panel.classList.toggle('active', panel.id === `tab-${target}`);
        });
      });
    });

    els.saveHistoryBtn.addEventListener('click', saveCurrentScanToHistory);
    els.printReportBtn.addEventListener('click', () => window.print());
    els.copyReportBtn.addEventListener('click', () => {
      const text = [
        `CropGuard Report — ${els.diagTitle.textContent} (${els.diagConfidenceBadge.textContent})`,
        `Pathogen: ${els.diagPathogenName.textContent}`,
        `Summary: ${els.diagSummary.textContent}`,
        `Immediate Actions:`,
        ...Array.from(els.diagImmediateList.querySelectorAll('li')).map((li) => `- ${li.textContent}`)
      ].join('\n');
      navigator.clipboard?.writeText(text).then(
        () => showToast('Diagnosis summary copied to clipboard.'),
        () => showToast('Clipboard access unavailable.')
      );
    });

    els.clearHistoryBtn.addEventListener('click', () => {
      setHistory([]);
      showToast('Field Log cleared.');
    });

    els.librarySearch.addEventListener('input', renderLibrary);
    els.libraryCropFilter.addEventListener('change', renderLibrary);
    els.libraryTypeFilter.addEventListener('change', renderLibrary);

    // Modals
    els.openAiSettingsBtn.addEventListener('click', () => {
      els.geminiKeyInput.value = sessionStorage.getItem(SESSION_API_KEY) || '';
      els.aiModal.classList.remove('hidden');
    });
    els.closeAiModalBtn.addEventListener('click', () => els.aiModal.classList.add('hidden'));
    els.saveAiKeyBtn.addEventListener('click', () => {
      const val = els.geminiKeyInput.value.trim();
      if (val) {
        sessionStorage.setItem(SESSION_API_KEY, val);
        showToast('Gemini API key saved for this browser session.');
      }
      els.aiModal.classList.add('hidden');
    });
    els.clearAiKeyBtn.addEventListener('click', () => {
      sessionStorage.removeItem(SESSION_API_KEY);
      els.geminiKeyInput.value = '';
      showToast('API key removed from session.');
    });

    els.closeLibModalBtn.addEventListener('click', () => els.libModal.classList.add('hidden'));
    els.libModal.addEventListener('click', (e) => {
      if (e.target === els.libModal) els.libModal.classList.add('hidden');
    });
    els.aiModal.addEventListener('click', (e) => {
      if (e.target === els.aiModal) els.aiModal.classList.add('hidden');
    });

    els.runAiOpinionBtn.addEventListener('click', handleRunAiOpinion);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initDomRefs();
    renderCropAndSymptomControls();
    bindEvents();
    renderLibrary();
    renderHistory();
  });
})(window);
