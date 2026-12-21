(() => {
  'use strict';

  const LEGACY_DRAFT_STORAGE_KEY = 'storyBuilder_activeDraft_v1';
  const SESSION_DRAFT_STORAGE_KEY = 'storyBuilder_sessionDraft_v2';
  const SAVED_PACKS_STORAGE_KEY = 'storyBuilder_savedPacks_v1';
  const GUEST_MIGRATION_DONE_KEY = 'storyBuilder_guestMigrated_v1';
  const THEME_STORAGE_KEY = 'storyBuilder_theme_v1';
  const APP_VERSION = '1.0.0';
  const BACKUP_FORMAT_VERSION = 'story-builder-backup-v1';
  const gen = window.StoryBuilderGenerator;
  const pdfClient = window.StoryBuilderPdf;
  const packExporter = window.StoryBuilderPackExporter;

  const STEPS = [
    { id: 1, label: '1. Project & series' },
    { id: 2, label: '2. Platforms & ratio' },
    { id: 3, label: '3. Length & shots' },
    { id: 4, label: '4. Topic & outline' },
    { id: 5, label: '5. Style & rules' },
    { id: 6, label: '6. Voice & delivery' },
    { id: 7, label: '7. Cast & visuals' },
    { id: 8, label: '8. Locations' },
    { id: 9, label: '9. Flow & notes' },
    { id: 10, label: '10. Review & export' }
  ];

  const PLATFORM_BUNDLES = {
    'all-dual': {
      platforms: ['YouTube', 'Instagram', 'Facebook', 'TikTok'],
      placements: [
        'YouTube Long-form (16:9)',
        'YouTube Shorts (9:16)',
        'Instagram Reels (9:16)',
        'Facebook Feed / Watch (16:9)',
        'Facebook Reels / Stories (9:16)',
        'TikTok (9:16)'
      ],
      primaryAspectRatio: 'Both 16:9 and 9:16 (Dual-ratio)',
      secondaryAspectRatio: '9:16 (Shorts, Reels, Stories)'
    },
    widescreen: {
      platforms: ['YouTube', 'Facebook'],
      placements: ['YouTube Long-form (16:9)', 'Facebook Feed / Watch (16:9)'],
      primaryAspectRatio: '16:9 (Widescreen)',
      secondaryAspectRatio: 'None (Single ratio only)'
    },
    vertical: {
      platforms: ['YouTube', 'Instagram', 'Facebook', 'TikTok'],
      placements: [
        'YouTube Shorts (9:16)',
        'Instagram Reels (9:16)',
        'Instagram Stories (9:16)',
        'Facebook Reels / Stories (9:16)',
        'TikTok (9:16)'
      ],
      primaryAspectRatio: '9:16 (Vertical)',
      secondaryAspectRatio: 'None (Single ratio only)'
    }
  };

  const LENGTH_PRESETS = {
    '30-sec': { mainLength: '30 secs', targetDurationSeconds: 30, shortLength: '30 secs', sceneCount: '2', shotCount: '6' },
    '45-sec': { mainLength: '45 secs', targetDurationSeconds: 45, shortLength: '45 secs', sceneCount: '3', shotCount: '9' },
    '60-sec': { mainLength: '60 secs', targetDurationSeconds: 60, shortLength: '60 secs', sceneCount: '3', shotCount: '12' },
    '2-min': { mainLength: '2 mins', targetDurationSeconds: 120, shortLength: '45 secs', sceneCount: '4', shotCount: '20' },
    '3-min': { mainLength: '3 mins', targetDurationSeconds: 180, shortLength: '45 secs', sceneCount: '4', shotCount: '30' },
    '5-min': { mainLength: '5 mins', targetDurationSeconds: 300, shortLength: '60 secs', sceneCount: '6', shotCount: '50' },
    'quick-short': { mainLength: '30 secs', targetDurationSeconds: 30, shortLength: '30 secs', sceneCount: '2', shotCount: '6' },
    'standard-short': { mainLength: '45 secs', targetDurationSeconds: 45, shortLength: '45 secs', sceneCount: '3', shotCount: '9' },
    'mini-guide': { mainLength: '2 mins', targetDurationSeconds: 120, shortLength: '45 secs', sceneCount: '4', shotCount: '20' },
    'deep-guide': { mainLength: '5 mins', targetDurationSeconds: 300, shortLength: '60 secs', sceneCount: '6', shotCount: '50' },
    'long-feature': { mainLength: '10 mins', targetDurationSeconds: 600, shortLength: '60 secs', sceneCount: '7', shotCount: '60' }
  };

  const LEGACY_LENGTH_KEY_MAP = {
    'quick-short': '30-sec',
    'standard-short': '45-sec',
    'mini-guide': '2-min',
    'deep-guide': '5-min'
  };

  const BRANDING_PRESETS = {
    none: 'None requested (omit unrequested music, watermark, and end card)',
    'music-only': 'Soft background music from music/ only (if provided by user)',
    'music-watermark': 'Background music from music/ and subtle channel watermark (only if provided)',
    'full-package': 'Background music from music/, channel watermark, and end card (only if provided)',
    custom: ''
  };

  function createEmptyCast(name = '') {
    return {
      name,
      subjectType: 'On-camera presenter / narrator',
      appearance: '',
      wardrobe: '',
      voice: '',
      identityAge: '',
      identityBuild: '',
      identityFace: '',
      identitySurface: '',
      identityHairHeadwear: '',
      identityMarkers: '',
      wardrobeLayers: '',
      wardrobeFootwear: '',
      wardrobeAsymmetry: '',
      sceneState: '',
      refProp: '',
      verbatimAnchor: '',
      doNotChangeLock: '',
      antiBleedRules: ''
    };
  }

  function createEmptyLocation(name = '') {
    return {
      name,
      environment: '',
      lighting: '',
      paletteProps: '',
      continuityNotes: '',
      locProportions: '',
      locDoorsWindows: '',
      locLandmarks: '',
      locSceneState: '',
      mapLeft: '',
      mapCenter: '',
      mapRight: '',
      mapBack: '',
      mapReverseAngle: '',
      lightAxisLock: '',
      locExclusions: ''
    };
  }

  function isBlankCast(item) {
    return !item.name
      && !item.appearance
      && !item.wardrobe
      && !item.voice
      && !item.identityAge
      && !item.identityBuild
      && !item.identityFace
      && !item.identitySurface
      && !item.identityHairHeadwear
      && !item.identityMarkers
      && !item.wardrobeLayers
      && !item.wardrobeFootwear
      && !item.wardrobeAsymmetry
      && !item.sceneState
      && !item.refProp
      && !item.verbatimAnchor
      && !item.doNotChangeLock
      && !item.antiBleedRules;
  }

  function isBlankLocation(item) {
    return !item.name
      && !item.environment
      && !item.lighting
      && !item.paletteProps
      && !item.continuityNotes
      && !item.locProportions
      && !item.locDoorsWindows
      && !item.locLandmarks
      && !item.locSceneState
      && !item.mapLeft
      && !item.mapCenter
      && !item.mapRight
      && !item.mapBack
      && !item.mapReverseAngle
      && !item.lightAxisLock
      && !item.locExclusions;
  }

  function createDefaultState() {
    return {
      id: null,
      createdAt: null,
      updatedAt: null,
      projectType: 'New standalone video',
      customProjectType: '',
      ugcMode: false,
      ugcProduct: '',
      ugcAudience: '',
      ugcProblemMoment: '',
      ugcVisualSource: 'Product in hand',
      ugcVisualNotes: '',
      packSlug: '',
      seriesName: '',
      episodeLabel: '',
      continuityNotes: '',
      platformBundle: 'all-dual',
      platforms: ['YouTube', 'Instagram', 'Facebook', 'TikTok'],
      customPlatform: '',
      placements: [
        'YouTube Long-form (16:9)',
        'YouTube Shorts (9:16)',
        'Instagram Reels (9:16)',
        'Facebook Feed / Watch (16:9)',
        'Facebook Reels / Stories (9:16)',
        'TikTok (9:16)'
      ],
      primaryAspectRatio: 'Both 16:9 and 9:16 (Dual-ratio)',
      secondaryAspectRatio: '9:16 (Shorts, Reels, Stories)',
      customAspectRatio: '',
      outputResolution: '1080p',
      platformFormattingNotes: 'Keep subjects inside 9:16 vertical UI safe margins\nUse clean legible captions for muted Instagram and Facebook autoplay',
      lengthPreset: '2-min',
      mainLength: '2 mins',
      targetDurationSeconds: 120,
      maxClipPreset: 'omni-15',
      maxClipSeconds: 15,
      minClipCount: 8,
      clipDurationBreakdown: '20 x 6s = 120s',
      shortLength: '45 secs',
      sceneCount: '4',
      shotCount: '20',
      pacingNotes: 'Balanced visual rhythm (5-7 sec per shot)',
      outlineMode: 'auto',
      topicPillar: 'Education / Explainers',
      customTopicPillar: '',
      selectedTopicId: '',
      roughIdea: '',
      hookStyle: 'Relatable everyday moment',
      customHookStyle: '',
      variationIndex: 0,
      title: '',
      coreConcept: '',
      openingHook: '',
      outlineNotes: '',
      closingCta: '',
      captionTimingNotes: '',
      shotFramingRules: '',
      channelGuardrails: ['Education / Explainer'],
      cartoonStylePreset: 'none',
      referenceVideoFormula: 'none',
      voiceGender: 'Open / Either',
      voiceStyle: '',
      voicePace: '',
      voiceEmotion: '',
      voiceAccentNotes: '',
      voiceDeliveryNotes: '',
      visualPresets: ['Dynamic B-roll + clean motion graphics'],
      visualVarietyPlan: '',
      visualMedium: '',
      visualColorLighting: '',
      visualGuardrails: typeof document !== 'undefined'
        ? Array.from(document.querySelectorAll('input[name="visualGuardrails"]')).filter((el) => el.defaultChecked).map((el) => el.value)
        : [],
      brandingPreset: 'none',
      brandingMusicNotes: BRANDING_PRESETS.none,
      sfxMusicBalance: '',
      disclosureNotes: 'Enable YouTube altered/synthetic content and Meta AI info disclosures where realistic AI visuals or voices are used',
      customRules: '',
      cast: [createEmptyCast()],
      characterRefLock: '',
      locations: [createEmptyLocation()],
      recurringContinuityNotes: '',
      clipAudioMode: 'With audio (dialogue / ambient SFX)',
      oneMovePerShotRule: true,
      selectedCameraMovements: [],
      cameraMovementNotes: '',
      sceneTransitionNotes: '',
      flowNotes: 'Generate one scene at a time in Google Flow and pause to report credit usage.\nMatch target aspect ratio and attach cast/location references per shot.\nSkip existing clips in clips/ without altering original files.\nEdit copies only inside work/ and run full audio/video checks before export.',
      reviewNotes: '',
      visitedSteps: [1],
      confirmedSteps: [],
      isFinished: false
    };
  }

  let state = createDefaultState();
  let currentStep = 1;
  let viewMode = 'wizard';
  let slugEditedManually = false;
  let shotCountManual = false;
  let channelGuardrailsManual = false;
  let undoRegenSnapshot = null;
  let undoFormulaSnapshot = null;
  let themeMediaQuery = null;
  let storageMode = 'browser';
  let activeCameraCategory = 'All';
  let cameraSearchQuery = '';

  function resolveTheme(pref) {
    if (pref === 'light' || pref === 'dark') return pref;
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  }

  function applyTheme(pref, persist = true) {
    const cleanPref = (pref === 'light' || pref === 'dark' || pref === 'system') ? pref : 'system';
    const resolved = resolveTheme(cleanPref);
    document.documentElement.dataset.themePref = cleanPref;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
    document.querySelectorAll('input[name="themeMode"]').forEach((radio) => {
      radio.checked = radio.value === cleanPref;
    });
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, cleanPref);
      } catch (_) {}
    }
  }

  function initTheme() {
    let savedPref = 'system';
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        savedPref = stored;
      }
    } catch (_) {}

    applyTheme(savedPref, false);

    document.querySelectorAll('input[name="themeMode"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        if (!e.target.checked) return;
        document.documentElement.classList.add('theme-transition');
        applyTheme(e.target.value, true);
        window.setTimeout(() => {
          document.documentElement.classList.remove('theme-transition');
        }, 260);
      });
    });

    if (window.matchMedia) {
      themeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const onSystemThemeChange = () => {
        if ((document.documentElement.dataset.themePref || 'system') === 'system') {
          applyTheme('system', false);
        }
      };
      if (typeof themeMediaQuery.addEventListener === 'function') {
        themeMediaQuery.addEventListener('change', onSystemThemeChange);
      } else if (typeof themeMediaQuery.addListener === 'function') {
        themeMediaQuery.addListener(onSystemThemeChange);
      }
    }
  }

  const form = document.getElementById('questionnaireForm');
  const stepNav = document.getElementById('stepNav');
  const stepPanels = Array.from(document.querySelectorAll('.step-panel'));
  const wizardFooter = document.getElementById('wizardFooter');
  const prevStepBtn = document.getElementById('prevStepBtn');
  const nextStepBtn = document.getElementById('nextStepBtn');
  const footerStepCounter = document.getElementById('footerStepCounter');
  const progressLabel = document.getElementById('progressLabel');
  const completionLabel = document.getElementById('completionLabel');
  const progressFill = document.getElementById('progressFill');
  const saveIndicator = document.getElementById('saveIndicator');
  const statusBanner = document.getElementById('statusBanner');
  const castListEl = document.getElementById('castList');
  const locationsListEl = document.getElementById('locationsList');
  const castGuardrailWarning = document.getElementById('castGuardrailWarning');
  const readinessChecklist = document.getElementById('readinessChecklist');
  const reviewPreview = document.getElementById('reviewPreview');
  const cameraCategoryFilters = document.getElementById('cameraCategoryFilters');
  const cameraSearchInput = document.getElementById('cameraSearchInput');
  const cameraPresetGrid = document.getElementById('cameraPresetGrid');
  const savedModal = document.getElementById('savedModal');
  const savedListEl = document.getElementById('savedList');
  const savedCountEl = document.getElementById('savedCount');
  const topicPillarGrid = document.getElementById('topicPillarGrid');
  const suggestedTopicGrid = document.getElementById('suggestedTopicGrid');
  const castPresetBar = document.getElementById('castPresetBar');
  const locationPresetBar = document.getElementById('locationPresetBar');
  const ugcIntakePanel = document.getElementById('ugcIntakePanel');
  const ugcStep4Notice = document.getElementById('ugcStep4Notice');
  const ugcStep4Summary = document.getElementById('ugcStep4Summary');
  const clipMathHeadline = document.getElementById('clipMathHeadline');
  const clipMathDetails = document.getElementById('clipMathDetails');
  const clipMathBreakdown = document.getElementById('clipMathBreakdown');
  const savedModalSubtitle = document.getElementById('savedModalSubtitle');

  const stepNavButtons = new Map();

  function isUgcMode(targetState = state) {
    return Boolean(targetState && (targetState.projectType === 'AI UGC Ad Producer' || targetState.ugcMode === true));
  }

  function slugify(value) {
    return gen ? gen.toSafeSlug(value, '') : String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  }

  function showBanner(type, message, actionBtn) {
    statusBanner.className = `status-banner ${type === 'error' ? 'is-error' : 'is-success'}`;
    statusBanner.innerHTML = '';

    const msgSpan = document.createElement('span');
    msgSpan.textContent = message;
    statusBanner.appendChild(msgSpan);

    if (actionBtn) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-secondary';
      btn.textContent = actionBtn.label;
      btn.addEventListener('click', actionBtn.onClick);
      statusBanner.appendChild(btn);
    }

    statusBanner.hidden = false;
  }

  function clearBanner() {
    statusBanner.hidden = true;
    statusBanner.innerHTML = '';
  }

  function getActiveUid() {
    return cloudUser && cloudUser.uid ? String(cloudUser.uid) : null;
  }

  function getScopeSuffix(targetUid) {
    return targetUid ? `uid:${String(targetUid)}` : 'guest';
  }

  function getScopedPacksKey(targetUid) {
    return `${SAVED_PACKS_STORAGE_KEY}:${getScopeSuffix(targetUid)}`;
  }

  function getScopedDraftKey(targetUid) {
    return `${SESSION_DRAFT_STORAGE_KEY}:${getScopeSuffix(targetUid)}`;
  }

  function isCurrentScope(expectedUid) {
    return getActiveUid() === (expectedUid ? String(expectedUid) : null);
  }

  function clearUidCachedStorage(targetUid) {
    if (!targetUid) return;
    try {
      localStorage.removeItem(getScopedPacksKey(targetUid));
    } catch (_) {}
    try {
      sessionStorage.removeItem(getScopedDraftKey(targetUid));
    } catch (_) {}
  }

  function migrateLegacyGuestStorageOnce() {
    try {
      localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
    } catch (_) {}
    try {
      if (localStorage.getItem(GUEST_MIGRATION_DONE_KEY) === '1') return;
      const legacyRaw = localStorage.getItem(SAVED_PACKS_STORAGE_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw);
        if (Array.isArray(parsed) && parsed.length) {
          const existingGuest = readBrowserSavedPacks(null);
          const mergedGuest = mergeImportedBackup(existingGuest, {
            backupFormat: BACKUP_FORMAT_VERSION,
            packs: parsed
          });
          writeBrowserSavedPacks(mergedGuest.merged, null);
        }
        localStorage.removeItem(SAVED_PACKS_STORAGE_KEY);
      }
      localStorage.setItem(GUEST_MIGRATION_DONE_KEY, '1');
    } catch (_) {
      // Ignore storage quota/JSON errors cleanly
    }
    try {
      const legacySession = sessionStorage.getItem(SESSION_DRAFT_STORAGE_KEY);
      const guestDraftKey = getScopedDraftKey(null);
      if (legacySession && !sessionStorage.getItem(guestDraftKey)) {
        sessionStorage.setItem(guestDraftKey, legacySession);
      }
      sessionStorage.removeItem(SESSION_DRAFT_STORAGE_KEY);
    } catch (_) {}
  }

  function clearStoredDrafts(targetUid = getActiveUid()) {
    try {
      localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
    } catch (_) {}
    try {
      sessionStorage.removeItem(getScopedDraftKey(targetUid));
      sessionStorage.removeItem(SESSION_DRAFT_STORAGE_KEY);
    } catch (_) {}
  }

  function isDraftFinished(targetState) {
    if (!targetState) return false;
    if (targetState.isFinished === true || Boolean(targetState.id)) return true;
    return Array.isArray(targetState.confirmedSteps) && targetState.confirmedSteps.length >= 9;
  }

  function hasMeaningfulProgress(targetState) {
    if (!targetState) return false;
    if (Array.isArray(targetState.confirmedSteps) && targetState.confirmedSteps.length > 0) return true;
    return Boolean(
      targetState.ugcMode
      || String(targetState.ugcProduct || '').trim()
      || String(targetState.ugcAudience || '').trim()
      || String(targetState.ugcProblemMoment || '').trim()
      || String(targetState.ugcVisualNotes || '').trim()
      || targetState.outputResolution === '360p'
      || targetState.outputResolution === '720p'
      || targetState.cartoonStylePreset === 'ink-cartoon-shorts'
      || targetState.cartoonStylePreset === 'stylized-narrative-cartoon'
      || targetState.maxClipPreset === 'veo-8'
      || (targetState.maxClipSeconds && Number(targetState.maxClipSeconds) !== 15)
      || targetState.voiceGender === 'Male'
      || targetState.voiceGender === 'Female'
      || String(targetState.voiceStyle || '').trim()
      || String(targetState.voicePace || '').trim()
      || String(targetState.voiceEmotion || '').trim()
      || String(targetState.voiceAccentNotes || '').trim()
      || String(targetState.voiceDeliveryNotes || '').trim()
      || String(targetState.captionTimingNotes || '').trim()
      || String(targetState.shotFramingRules || '').trim()
      || String(targetState.visualMedium || '').trim()
      || String(targetState.visualColorLighting || '').trim()
      || String(targetState.sfxMusicBalance || '').trim()
      || String(targetState.characterRefLock || '').trim()
      || String(targetState.recurringContinuityNotes || '').trim()
      || (Array.isArray(targetState.selectedCameraMovements) && targetState.selectedCameraMovements.length > 0)
      || String(targetState.cameraMovementNotes || '').trim()
      || String(targetState.sceneTransitionNotes || '').trim()
      || String(targetState.title || '').trim()
      || String(targetState.roughIdea || '').trim()
      || String(targetState.seriesName || '').trim()
      || String(targetState.outlineNotes || '').trim()
      || String(targetState.customRules || '').trim()
    );
  }

  function persistLocalDraft(targetUid = getActiveUid()) {
    // Always remove legacy localStorage draft so completed drafts never auto-restore across refreshes/sessions
    try {
      localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
    } catch (_) {}
    const scopedDraftKey = getScopedDraftKey(targetUid);
    try {
      if (isDraftFinished(state) || !hasMeaningfulProgress(state)) {
        sessionStorage.removeItem(scopedDraftKey);
      } else {
        sessionStorage.setItem(scopedDraftKey, JSON.stringify(state));
      }
    } catch (_) {
      // Ignore storage quota errors cleanly
    }
  }

  function loadLocalDraft(targetUid = getActiveUid()) {
    // Discard any legacy localStorage draft from earlier versions
    try {
      localStorage.removeItem(LEGACY_DRAFT_STORAGE_KEY);
    } catch (_) {}
    const scopedDraftKey = getScopedDraftKey(targetUid);
    try {
      const raw = sessionStorage.getItem(scopedDraftKey);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      const normalized = normalizeState(parsed);
      if (isDraftFinished(normalized)) {
        sessionStorage.removeItem(scopedDraftKey);
        return false;
      }
      state = normalized;
      return true;
    } catch (_) {
      return false;
    }
  }

  function resetEditorToScope(targetUid) {
    state = createDefaultState();
    slugEditedManually = false;
    shotCountManual = false;
    channelGuardrailsManual = false;
    undoRegenSnapshot = null;
    activeCameraCategory = 'All';
    cameraSearchQuery = '';
    if (cameraSearchInput) cameraSearchInput.value = '';
    const restoredScoped = loadLocalDraft(targetUid);
    if (restoredScoped && state.packSlug) slugEditedManually = true;
    syncFormFromState();
    setCurrentStep(1);
    updateSaveIndicator(
      restoredScoped
        ? (state.id ? `Draft loaded (${state.id})` : 'Browser draft restored')
        : (targetUid ? 'Cloud account ready' : 'Local draft ready'),
      Boolean(restoredScoped && state.id)
    );
  }

  const DANGEROUS_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  function pickAllowedKeys(sourceObj, allowedKeySet) {
    const out = {};
    if (!sourceObj || typeof sourceObj !== 'object' || Array.isArray(sourceObj)) {
      return out;
    }
    Object.keys(sourceObj).forEach((key) => {
      if (DANGEROUS_OBJECT_KEYS.has(key)) return;
      if (allowedKeySet.has(key)) {
        out[key] = sourceObj[key];
      }
    });
    return out;
  }

  function normalizeState(raw) {
    const safeRaw = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const base = createDefaultState();
    const allowedStateKeys = new Set([...Object.keys(base), 'wellnessGuardrails', 'flowCreditSpendAuthorized']);
    const allowedCastKeys = new Set(Object.keys(createEmptyCast()));
    const allowedLocationKeys = new Set(Object.keys(createEmptyLocation()));
    const filteredRaw = pickAllowedKeys(safeRaw, allowedStateKeys);
    const merged = { ...base, ...filteredRaw };
    merged.platforms = Array.isArray(safeRaw.platforms) ? safeRaw.platforms : base.platforms;
    merged.placements = Array.isArray(safeRaw.placements) ? safeRaw.placements : base.placements;
    merged.visualPresets = Array.isArray(safeRaw.visualPresets) ? safeRaw.visualPresets : base.visualPresets;
    const rawCast = Array.isArray(safeRaw.cast) ? safeRaw.cast.filter((c) => c && typeof c === 'object' && !Array.isArray(c)) : [];
    merged.cast = rawCast.length
      ? rawCast.map((c) => {
        const clean = { ...createEmptyCast(), ...pickAllowedKeys(c, allowedCastKeys) };
        Object.keys(clean).forEach((k) => { clean[k] = String(clean[k] || ''); });
        return clean;
      })
      : [createEmptyCast()];
    const rawLocs = Array.isArray(safeRaw.locations) ? safeRaw.locations.filter((l) => l && typeof l === 'object' && !Array.isArray(l)) : [];
    merged.locations = rawLocs.length
      ? rawLocs.map((l) => {
        const clean = { ...createEmptyLocation(), ...pickAllowedKeys(l, allowedLocationKeys) };
        Object.keys(clean).forEach((k) => { clean[k] = String(clean[k] || ''); });
        return clean;
      })
      : [createEmptyLocation()];
    merged.channelGuardrails = Array.isArray(safeRaw.channelGuardrails) ? (safeRaw.channelGuardrails.length ? safeRaw.channelGuardrails : ['None / Custom Only']) : (safeRaw.wellnessGuardrails === true ? ['Health & Wellness'] : [...base.channelGuardrails]);
    delete merged.wellnessGuardrails;
    merged.cartoonStylePreset = (raw && raw.cartoonStylePreset && ['none', 'ink-cartoon-shorts', 'stylized-narrative-cartoon'].includes(raw.cartoonStylePreset))
      ? raw.cartoonStylePreset
      : 'none';
    const knownFormulaIds = gen && gen.REFERENCE_VIDEO_FORMULAS ? Object.keys(gen.REFERENCE_VIDEO_FORMULAS) : ['none'];
    merged.referenceVideoFormula = (raw && raw.referenceVideoFormula && knownFormulaIds.includes(raw.referenceVideoFormula))
      ? raw.referenceVideoFormula
      : 'none';
    merged.ugcMode = Boolean((raw && raw.ugcMode === true) || merged.projectType === 'AI UGC Ad Producer');
    merged.ugcProduct = String((raw && raw.ugcProduct) || '');
    merged.ugcAudience = String((raw && raw.ugcAudience) || '');
    merged.ugcProblemMoment = String((raw && raw.ugcProblemMoment) || '');
    merged.ugcVisualSource = String((raw && raw.ugcVisualSource) || 'Product in hand');
    merged.ugcVisualNotes = String((raw && raw.ugcVisualNotes) || '');
    merged.outputResolution = (raw && ['360p', '720p', '1080p'].includes(raw.outputResolution)) ? raw.outputResolution : '1080p';
    if (merged.lengthPreset && LEGACY_LENGTH_KEY_MAP[merged.lengthPreset]) {
      merged.lengthPreset = LEGACY_LENGTH_KEY_MAP[merged.lengthPreset];
    }
    merged.targetDurationSeconds = Number(raw && raw.targetDurationSeconds) > 0
      ? Number(raw.targetDurationSeconds)
      : (gen && typeof gen.parseDurationSeconds === 'function'
        ? gen.parseDurationSeconds(merged.mainLength, merged.sceneCount, merged.shotCount)
        : 120);
    merged.maxClipSeconds = gen && typeof gen.clampMaxClipSeconds === 'function'
      ? gen.clampMaxClipSeconds(raw && raw.maxClipSeconds)
      : (Number(raw && raw.maxClipSeconds) > 0 ? Math.max(2, Math.min(60, Math.round(Number(raw.maxClipSeconds)))) : 15);
    merged.maxClipPreset = (raw && ['omni-15', 'veo-8', 'custom'].includes(raw.maxClipPreset))
      ? raw.maxClipPreset
      : (merged.maxClipSeconds === 15 ? 'omni-15' : (merged.maxClipSeconds === 8 ? 'veo-8' : 'custom'));
    const normPlan = gen && typeof gen.computeClipPlan === 'function'
      ? gen.computeClipPlan(merged.mainLength, merged.sceneCount, merged.shotCount, merged.maxClipSeconds)
      : null;
    if (normPlan) {
      if (Number(merged.shotCount || 0) < normPlan.minClipsNeeded) {
        merged.shotCount = String(normPlan.clipCount);
      }
      merged.minClipCount = normPlan.minClipsNeeded;
      merged.clipDurationBreakdown = normPlan.breakdown;
    } else {
      merged.minClipCount = Math.max(1, Math.ceil((Number(merged.targetDurationSeconds) || 120) / merged.maxClipSeconds));
      merged.clipDurationBreakdown = String((raw && raw.clipDurationBreakdown) || '');
    }
    merged.voiceGender = String((raw && raw.voiceGender) || 'Open / Either');
    merged.voiceStyle = String((raw && raw.voiceStyle) || '');
    merged.voicePace = String((raw && raw.voicePace) || '');
    merged.voiceEmotion = String((raw && raw.voiceEmotion) || '');
    merged.voiceAccentNotes = String((raw && raw.voiceAccentNotes) || '');
    merged.voiceDeliveryNotes = String((raw && raw.voiceDeliveryNotes) || '');
    merged.captionTimingNotes = String((raw && raw.captionTimingNotes) || '');
    merged.shotFramingRules = String((raw && raw.shotFramingRules) || '');
    merged.visualMedium = String((raw && raw.visualMedium) || '');
    merged.visualColorLighting = String((raw && raw.visualColorLighting) || '');
    merged.visualGuardrails = Array.isArray(raw && raw.visualGuardrails) ? raw.visualGuardrails : [...base.visualGuardrails];
    merged.sfxMusicBalance = String((raw && raw.sfxMusicBalance) || '');
    merged.characterRefLock = String((raw && raw.characterRefLock) || '');
    merged.recurringContinuityNotes = String((raw && raw.recurringContinuityNotes) || '');
    merged.clipAudioMode = String((raw && raw.clipAudioMode) || 'With audio (dialogue / ambient SFX)');
    merged.oneMovePerShotRule = raw && typeof raw.oneMovePerShotRule === 'boolean' ? raw.oneMovePerShotRule : true;
    merged.selectedCameraMovements = Array.isArray(raw && raw.selectedCameraMovements) ? raw.selectedCameraMovements : [];
    merged.cameraMovementNotes = String((raw && raw.cameraMovementNotes) || '');
    merged.sceneTransitionNotes = String((raw && raw.sceneTransitionNotes) || '');
    merged.variationIndex = Number(raw && raw.variationIndex) || 0;
    merged.visitedSteps = Array.isArray(raw && raw.visitedSteps) && raw.visitedSteps.length
      ? raw.visitedSteps.filter((n) => Number.isInteger(n) && n >= 1 && n <= 10)
      : [1];
    if (Array.isArray(raw && raw.confirmedSteps)) {
      merged.confirmedSteps = raw.confirmedSteps.filter((n) => Number.isInteger(n) && n >= 1 && n <= 9);
    } else if (raw && raw.id) {
      merged.confirmedSteps = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((s) => stepHasContent(s, merged));
    } else {
      merged.confirmedSteps = [];
    }
    return merged;
  }

  function updateSaveIndicator(text, saved) {
    saveIndicator.textContent = text;
    saveIndicator.classList.toggle('is-saved', Boolean(saved));
  }

  function toggleTextLine(stateKey, line, shouldInclude) {
    const existing = String(state[stateKey] || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (shouldInclude) {
      if (!existing.includes(line)) existing.push(line);
    } else {
      const idx = existing.indexOf(line);
      if (idx !== -1) existing.splice(idx, 1);
    }
    state[stateKey] = existing.join('\n');
    const el = form.elements.namedItem(stateKey);
    if (el) el.value = state[stateKey];
  }

  function syncToggleChipsFromTextarea(containerId, stateKey) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const text = String(state[stateKey] || '');
    container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = text.includes(cb.value);
    });
  }

  function suggestGuardrailsForPillar(pillarValue) {
    switch (pillarValue) {
      case 'Education / Explainers':
        return ['Education / Explainer'];
      case 'Finance / Productivity':
        return ['Finance / Business'];
      case 'Tech / Reviews':
        return ['Product / UGC Ad'];
      case 'Health & Wellness (50+)':
        return ['Health & Wellness'];
      case 'Custom / Freeform':
        return ['None / Custom Only'];
      default:
        return ['General Creator / Storytelling'];
    }
  }

  function initTopicPillars() {
    if (!topicPillarGrid || !gen) return;
    topicPillarGrid.innerHTML = '';

    gen.TOPIC_PILLARS.forEach((pillar) => {
      const card = document.createElement('label');
      card.className = 'choice-card';

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'topicPillar';
      radio.value = pillar.value;
      radio.addEventListener('change', () => {
        state.topicPillar = pillar.value;
        state.selectedTopicId = '';
        if (!channelGuardrailsManual) {
          state.channelGuardrails = suggestGuardrailsForPillar(pillar.value);
          syncChannelGuardrailCheckboxes();
        }
        if (pillar.value === 'Custom / Freeform') {
          const customPillarInput = document.getElementById('customTopicPillar');
          if (customPillarInput) customPillarInput.focus();
        }
        renderSuggestedTopics();
        checkCastGuardrails();
        handleStateChanged(false, 4);
      });

      const titleSpan = document.createElement('span');
      titleSpan.className = 'choice-title';
      titleSpan.textContent = pillar.label || pillar.value;

      const hintSpan = document.createElement('span');
      hintSpan.className = 'choice-hint';
      hintSpan.textContent = pillar.hint;

      card.appendChild(radio);
      card.appendChild(titleSpan);
      card.appendChild(hintSpan);
      topicPillarGrid.appendChild(card);
    });
  }

  function syncUgcUi() {
    const active = isUgcMode();
    state.ugcMode = active;
    if (ugcIntakePanel) ugcIntakePanel.hidden = !active;
    if (ugcStep4Notice) ugcStep4Notice.hidden = !active;
    if (ugcStep4Summary && active) {
      const prod = String(state.ugcProduct || '').trim() || 'Add product details on Step 1';
      const aud = String(state.ugcAudience || '').trim() || 'Target viewer open';
      const vis = String(state.ugcVisualSource || 'Product in hand').trim();
      ugcStep4Summary.textContent = `Product: ${prod.slice(0, 60)}${prod.length > 60 ? '...' : ''} | Viewer: ${aud.slice(0, 45)} | Screen: ${vis} (~3 spoken words/sec, facts only)`;
    }
  }

  function getMaxClipModelLabel(maxSec, presetKey) {
    if (presetKey === 'omni-15' || maxSec === 15) return 'Omni Flash 1.2 (15s max)';
    if (presetKey === 'veo-8' || maxSec === 8) return 'Veo 3.1 (8s max)';
    return `Custom (${maxSec}s max)`;
  }

  function resolveIdealPerClipSeconds(pacingNotes, maxClipSec) {
    const raw = String(pacingNotes || '').toLowerCase();
    let ideal = 6;
    if (/snappy|3-5\s*sec/.test(raw)) ideal = 4;
    else if (/calm|7-10\s*sec/.test(raw)) ideal = 8;
    else if (/slow-burn/.test(raw)) ideal = 9;
    return Math.max(2, Math.min(maxClipSec, ideal));
  }

  function enforceDurationAndClipPlan(recalculateSuggestedShots) {
    if (!gen || typeof gen.computeClipPlan !== 'function') return null;
    state.maxClipSeconds = gen.clampMaxClipSeconds(state.maxClipSeconds);
    const totalSec = gen.parseDurationSeconds(state.mainLength, state.sceneCount, state.shotCount);
    state.targetDurationSeconds = totalSec;
    const minNeeded = Math.max(1, Math.ceil(totalSec / state.maxClipSeconds));
    const scenesNum = Math.max(1, Math.min(30, Number(state.sceneCount) || 4));
    let nextShots = Number(state.shotCount) || minNeeded;
    if (recalculateSuggestedShots && !shotCountManual) {
      const idealPerClip = resolveIdealPerClipSeconds(state.pacingNotes, state.maxClipSeconds);
      nextShots = Math.max(scenesNum, minNeeded, Math.round(totalSec / idealPerClip));
    } else if (nextShots < minNeeded || nextShots < scenesNum) {
      nextShots = Math.max(scenesNum, minNeeded);
    }
    state.shotCount = String(Math.min(300, nextShots));
    const plan = gen.computeClipPlan(state.mainLength, state.sceneCount, state.shotCount, state.maxClipSeconds);
    state.minClipCount = plan.minClipsNeeded;
    state.clipDurationBreakdown = plan.breakdown;
    const shotEl = document.getElementById('shotCount');
    if (shotEl && shotEl.value !== state.shotCount) shotEl.value = state.shotCount;
    return plan;
  }

  function updateClipMathSummary() {
    if (!clipMathHeadline || !clipMathDetails || !gen || typeof gen.computeClipPlan !== 'function') return;
    const plan = gen.computeClipPlan(state.mainLength, state.sceneCount, state.shotCount, state.maxClipSeconds);
    state.minClipCount = plan.minClipsNeeded;
    state.clipDurationBreakdown = plan.breakdown;
    const modelLabel = getMaxClipModelLabel(plan.maxClipSeconds, state.maxClipPreset);
    clipMathHeadline.textContent = `Clip plan: ${plan.clipCount} clips across ${plan.scenes} scenes (${plan.rangeLabel} · ${plan.totalSeconds}s total)`;
    clipMathDetails.textContent = `Max clip ceiling: ${modelLabel} · Minimum clips needed: ceil(${plan.totalSeconds}s / ${plan.maxClipSeconds}s) = ${plan.minClipsNeeded}`;
    if (clipMathBreakdown) {
      clipMathBreakdown.textContent = `Per-clip breakdown: ${plan.breakdown} (flexible <= ${plan.maxClipSeconds}s clips)`;
    }
  }

  function syncFormFromState() {
    const scalarFields = [
      'customProjectType', 'ugcProduct', 'ugcAudience', 'ugcProblemMoment', 'ugcVisualNotes',
      'packSlug', 'seriesName', 'episodeLabel', 'continuityNotes',
      'customPlatform', 'primaryAspectRatio', 'secondaryAspectRatio', 'customAspectRatio', 'platformFormattingNotes', 'captionTimingNotes',
      'mainLength', 'maxClipSeconds', 'shortLength', 'sceneCount', 'shotCount', 'pacingNotes', 'shotFramingRules',
      'customTopicPillar', 'roughIdea', 'customHookStyle', 'title', 'coreConcept', 'openingHook', 'outlineNotes', 'closingCta',
      'voiceStyle', 'voicePace', 'voiceEmotion', 'voiceAccentNotes', 'voiceDeliveryNotes',
      'visualVarietyPlan', 'visualMedium', 'visualColorLighting', 'brandingMusicNotes', 'sfxMusicBalance',
      'characterRefLock', 'recurringContinuityNotes',
      'disclosureNotes', 'customRules', 'cameraMovementNotes', 'flowNotes', 'sceneTransitionNotes', 'reviewNotes'
    ];
    for (const key of scalarFields) {
      const el = form.elements.namedItem(key);
      if (el) el.value = state[key] ?? '';
    }

    const radioGroups = ['projectType', 'ugcVisualSource', 'platformBundle', 'outputResolution', 'lengthPreset', 'maxClipPreset', 'outlineMode', 'topicPillar', 'hookStyle', 'cartoonStylePreset', 'referenceVideoFormula', 'brandingPreset', 'voiceGender', 'clipAudioMode'];
    for (const groupName of radioGroups) {
      form.querySelectorAll(`input[name="${groupName}"]`).forEach((r) => {
        r.checked = r.value === state[groupName];
      });
    }
    const oneMoveEl = document.getElementById('oneMovePerShotRule');
    if (oneMoveEl) oneMoveEl.checked = state.oneMovePerShotRule !== false;

    form.querySelectorAll('input[name="platforms"]').forEach((cb) => {
      cb.checked = state.platforms.includes(cb.value);
    });
    form.querySelectorAll('input[name="placements"]').forEach((cb) => {
      cb.checked = state.placements.includes(cb.value);
    });
    form.querySelectorAll('input[name="visualPresets"]').forEach((cb) => {
      cb.checked = state.visualPresets.includes(cb.value);
    });
    const activeVisualGuardrails = Array.isArray(state.visualGuardrails) ? state.visualGuardrails : [];
    form.querySelectorAll('input[name="visualGuardrails"]').forEach((cb) => {
      cb.checked = activeVisualGuardrails.includes(cb.value);
    });
    syncChannelGuardrailCheckboxes();

    document.querySelectorAll('#seriesPresetChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.series === state.seriesName);
    });
    document.querySelectorAll('#episodePresetChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.episode === state.episodeLabel);
    });
    document.querySelectorAll('#voicePresetChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.voice === state.voiceStyle);
    });
    document.querySelectorAll('#voicePaceChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.voicePace === state.voicePace);
    });
    document.querySelectorAll('#voiceEmotionChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.voiceEmotion === state.voiceEmotion);
    });
    document.querySelectorAll('#voiceAccentChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.voiceAccent === state.voiceAccentNotes);
    });
    document.querySelectorAll('#visualMediumChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.visualMedium === state.visualMedium);
    });
    document.querySelectorAll('#sfxMusicBalanceChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.sfxBalance === state.sfxMusicBalance);
    });
    document.querySelectorAll('#charRefLockChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.charLock === state.characterRefLock);
    });
    document.querySelectorAll('#ugcProductPresetChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.ugcProduct === state.ugcProduct);
    });
    document.querySelectorAll('#ugcAudiencePresetChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.ugcAudience === state.ugcAudience);
    });
    document.querySelectorAll('#ugcProblemPresetChips .preset-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.ugcProblem === state.ugcProblemMoment);
    });

    syncToggleChipsFromTextarea('continuityPresetChips', 'continuityNotes');
    syncToggleChipsFromTextarea('formatPresetChips', 'platformFormattingNotes');
    syncToggleChipsFromTextarea('captionTimingChips', 'captionTimingNotes');
    syncToggleChipsFromTextarea('pacingPresetChips', 'pacingNotes');
    syncToggleChipsFromTextarea('shotFramingRuleChips', 'shotFramingRules');
    syncToggleChipsFromTextarea('voiceDeliveryCueChips', 'voiceDeliveryNotes');
    syncToggleChipsFromTextarea('recurringContinuityChips', 'recurringContinuityNotes');
    syncToggleChipsFromTextarea('flowPresetChips', 'flowNotes');

    const complianceBox = document.getElementById('compliancePresetChips');
    if (complianceBox) {
      const combinedCompliance = `${state.disclosureNotes}\n${state.customRules}`;
      complianceBox.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.checked = combinedCompliance.includes(cb.value);
      });
    }

    syncUgcUi();
    updateClipMathSummary();
    renderSuggestedTopics();
    renderCameraLibrary();
    renderCastList();
    renderLocationsList();
    checkCastGuardrails();
    refreshDerivedUi();
  }

  function syncChannelGuardrailCheckboxes() {
    const active = Array.isArray(state.channelGuardrails) && state.channelGuardrails.length
      ? state.channelGuardrails
      : ['None / Custom Only'];
    form.querySelectorAll('input[name="channelGuardrails"]').forEach((cb) => {
      cb.checked = active.includes(cb.value);
    });
  }

  function readScalarsFromForm() {
    const scalarFields = [
      'customProjectType', 'ugcProduct', 'ugcAudience', 'ugcProblemMoment', 'ugcVisualNotes',
      'packSlug', 'seriesName', 'episodeLabel', 'continuityNotes',
      'customPlatform', 'primaryAspectRatio', 'secondaryAspectRatio', 'customAspectRatio', 'platformFormattingNotes', 'captionTimingNotes',
      'mainLength', 'maxClipSeconds', 'shortLength', 'sceneCount', 'shotCount', 'pacingNotes', 'shotFramingRules',
      'customTopicPillar', 'roughIdea', 'customHookStyle', 'title', 'coreConcept', 'openingHook', 'outlineNotes', 'closingCta',
      'voiceStyle', 'voicePace', 'voiceEmotion', 'voiceAccentNotes', 'voiceDeliveryNotes',
      'visualVarietyPlan', 'visualMedium', 'visualColorLighting', 'brandingMusicNotes', 'sfxMusicBalance',
      'characterRefLock', 'recurringContinuityNotes',
      'disclosureNotes', 'customRules', 'cameraMovementNotes', 'flowNotes', 'sceneTransitionNotes', 'reviewNotes'
    ];
    for (const key of scalarFields) {
      const el = form.elements.namedItem(key);
      if (el) state[key] = el.value;
    }

    const radioGroups = ['projectType', 'ugcVisualSource', 'platformBundle', 'outputResolution', 'lengthPreset', 'maxClipPreset', 'outlineMode', 'topicPillar', 'hookStyle', 'cartoonStylePreset', 'referenceVideoFormula', 'brandingPreset', 'voiceGender', 'clipAudioMode'];
    for (const groupName of radioGroups) {
      const checked = form.querySelector(`input[name="${groupName}"]:checked`);
      if (checked) state[groupName] = checked.value;
    }
    const oneMoveEl = document.getElementById('oneMovePerShotRule');
    if (oneMoveEl) state.oneMovePerShotRule = oneMoveEl.checked;
    state.ugcMode = state.projectType === 'AI UGC Ad Producer';

    state.platforms = Array.from(form.querySelectorAll('input[name="platforms"]:checked')).map((el) => el.value);
    state.placements = Array.from(form.querySelectorAll('input[name="placements"]:checked')).map((el) => el.value);
    state.visualPresets = Array.from(form.querySelectorAll('input[name="visualPresets"]:checked')).map((el) => el.value);
    state.visualGuardrails = Array.from(form.querySelectorAll('input[name="visualGuardrails"]:checked')).map((el) => el.value);
    const checkedGuardrails = Array.from(form.querySelectorAll('input[name="channelGuardrails"]:checked')).map((el) => el.value);
    state.channelGuardrails = checkedGuardrails.length ? checkedGuardrails : ['None / Custom Only'];
    if (gen && typeof gen.parseDurationSeconds === 'function') {
      state.maxClipSeconds = gen.clampMaxClipSeconds(state.maxClipSeconds);
      state.targetDurationSeconds = gen.parseDurationSeconds(state.mainLength, state.sceneCount, state.shotCount);
      if (typeof gen.computeClipPlan === 'function') {
        const plan = gen.computeClipPlan(state.mainLength, state.sceneCount, state.shotCount, state.maxClipSeconds);
        state.minClipCount = plan.minClipsNeeded;
        state.clipDurationBreakdown = plan.breakdown;
      }
    }
  }

  function renderSuggestedTopics() {
    if (!suggestedTopicGrid || !gen) return;
    const pillar = state.topicPillar || 'Education / Explainers';
    let items;
    if (isUgcMode() && Array.isArray(gen.UGC_TOPIC_IDEAS) && gen.UGC_TOPIC_IDEAS.length && (pillar === 'Education / Explainers' || pillar === 'Tech / Reviews')) {
      items = gen.UGC_TOPIC_IDEAS.slice(0, 2);
    } else {
      const relatedPillars = {
        'Education / Explainers': ['Education / Explainers', 'Storytelling / History'],
        'Tech / Reviews': ['Tech / Reviews', 'Finance / Productivity']
      };
      const allowed = relatedPillars[pillar] || [pillar];
      const matching = gen.TOPIC_IDEAS.filter((t) => allowed.includes(t.pillar));
      items = (matching.length ? matching : gen.TOPIC_IDEAS).slice(0, 2);
    }

    suggestedTopicGrid.innerHTML = '';
    items.forEach((topic) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `topic-card${state.selectedTopicId === topic.id ? ' is-selected' : ''}`;
      card.addEventListener('click', () => {
        state.selectedTopicId = topic.id;
        state.roughIdea = topic.roughIdea;
        const ideaInput = document.getElementById('roughIdea');
        if (ideaInput) ideaInput.value = topic.roughIdea;
        renderSuggestedTopics();

        if (state.outlineMode === 'auto') {
          applyAutoOutline(false);
        } else {
          handleStateChanged(true, 4);
        }
      });

      const tTitle = document.createElement('span');
      tTitle.className = 'topic-card-title';
      tTitle.textContent = topic.label;
      const tDesc = document.createElement('span');
      tDesc.className = 'topic-card-desc';
      tDesc.textContent = topic.roughIdea;
      card.appendChild(tTitle);
      card.appendChild(tDesc);
      suggestedTopicGrid.appendChild(card);
    });
  }

  function initPresetBars() {
    if (!gen) return;

    if (castPresetBar) {
      castPresetBar.innerHTML = '';
      gen.CAST_PRESETS.forEach((preset) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-chip';
        btn.textContent = `+ ${preset.label}`;
        btn.addEventListener('click', () => {
          if (state.cast.length === 1 && isBlankCast(state.cast[0])) {
            state.cast = [{ ...preset.item }];
          } else {
            state.cast.push({ ...preset.item });
          }
          renderCastList();
          checkCastGuardrails();
          handleStateChanged(false, 7);
        });
        castPresetBar.appendChild(btn);
      });
    }

    if (locationPresetBar) {
      locationPresetBar.innerHTML = '';
      gen.LOCATION_PRESETS.forEach((preset) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-chip';
        btn.textContent = `+ ${preset.label}`;
        btn.addEventListener('click', () => {
          if (state.locations.length === 1 && isBlankLocation(state.locations[0])) {
            state.locations = [{ ...preset.item }];
          } else {
            state.locations.push({ ...preset.item });
          }
          renderLocationsList();
          handleStateChanged(false, 8);
        });
        locationPresetBar.appendChild(btn);
      });
    }
  }

  function applyAutoOutline(incrementVariation) {
    if (!gen) return;
    readScalarsFromForm();
    if (incrementVariation) {
      state.variationIndex = (Number(state.variationIndex) || 0) + 1;
    }

    const generated = gen.generatePackOutline(state, state.variationIndex);
    if (incrementVariation || !String(state.title || '').trim()) {
      state.title = generated.title;
    }
    if (!slugEditedManually) {
      state.packSlug = generated.packSlug || slugify(state.title);
    }
    if (incrementVariation || !String(state.coreConcept || '').trim()) {
      state.coreConcept = generated.coreConcept;
    }
    state.openingHook = generated.openingHook;
    state.outlineNotes = generated.outlineNotes;
    state.closingCta = generated.closingCta;
    state.voiceStyle = (incrementVariation || !String(state.voiceStyle || '').trim()) ? generated.voiceStyle : state.voiceStyle;
    if (generated.voicePace && (incrementVariation || !String(state.voicePace || '').trim())) {
      state.voicePace = generated.voicePace;
    }
    if (generated.voiceEmotion && (incrementVariation || !String(state.voiceEmotion || '').trim())) {
      state.voiceEmotion = generated.voiceEmotion;
    }
    if (generated.voiceAccentNotes && (incrementVariation || !String(state.voiceAccentNotes || '').trim())) {
      state.voiceAccentNotes = generated.voiceAccentNotes;
    }
    if (generated.voiceDeliveryNotes && (incrementVariation || !String(state.voiceDeliveryNotes || '').trim())) {
      state.voiceDeliveryNotes = generated.voiceDeliveryNotes;
    }
    state.visualPresets = generated.visualPresets;
    state.visualVarietyPlan = generated.visualVarietyPlan;
    state.disclosureNotes = generated.disclosureNotes;
    state.customRules = generated.customRules;
    state.cast = generated.cast;
    state.locations = generated.locations;
    state.flowNotes = generated.flowNotes;
    if (!String(state.platformFormattingNotes || '').trim()) {
      state.platformFormattingNotes = generated.platformFormattingNotes;
    }
    if (isUgcMode() || !String(state.pacingNotes || '').trim() || state.pacingNotes === 'Balanced visual rhythm (5-7 sec per shot)') {
      state.pacingNotes = generated.pacingNotes;
    }
    if (generated.targetDurationSeconds) {
      state.targetDurationSeconds = generated.targetDurationSeconds;
    }
    if (generated.maxClipSeconds) {
      state.maxClipSeconds = generated.maxClipSeconds;
    }
    if (generated.minClipCount) {
      state.minClipCount = generated.minClipCount;
    }
    if (generated.clipDurationBreakdown) {
      state.clipDurationBreakdown = generated.clipDurationBreakdown;
    }
    if (generated.shotCount) {
      state.shotCount = generated.shotCount;
    }
    const productionFields = [
      'captionTimingNotes', 'shotFramingRules', 'visualMedium', 'visualColorLighting',
      'sfxMusicBalance', 'characterRefLock', 'recurringContinuityNotes',
      'clipAudioMode', 'cameraMovementNotes', 'sceneTransitionNotes'
    ];
    for (const key of productionFields) {
      if (generated[key] && (incrementVariation || !String(state[key] || '').trim())) {
        state[key] = generated[key];
      }
    }
    if (Array.isArray(generated.visualGuardrails) && generated.visualGuardrails.length) {
      state.visualGuardrails = [...generated.visualGuardrails];
    }
    if (Array.isArray(generated.selectedCameraMovements) && (incrementVariation || !Array.isArray(state.selectedCameraMovements) || !state.selectedCameraMovements.length)) {
      state.selectedCameraMovements = [...generated.selectedCameraMovements];
    }
    if (typeof state.oneMovePerShotRule !== 'boolean') {
      state.oneMovePerShotRule = true;
    }

    // Only confirm Step 4 (where auto-fill runs); Steps 5-8 remain unconfirmed until visited/confirmed by user
    if (currentStep === 4 || viewMode === 'all') {
      markStepConfirmed(4);
    }

    syncFormFromState();
    persistLocalDraft();
    updateSaveIndicator('Outline auto-filled locally', false);
  }

  function renderCastList() {
    castListEl.innerHTML = '';
    state.cast.forEach((item, index) => {
      const block = document.createElement('div');
      block.className = 'repeater-item';

      const head = document.createElement('div');
      head.className = 'repeater-head';
      const title = document.createElement('h3');
      title.className = 'repeater-title';
      title.textContent = `Subject ${index + 1}`;
      head.appendChild(title);

      if (state.cast.length > 1) {
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn-danger-ghost';
        removeBtn.textContent = 'Remove';
        removeBtn.addEventListener('click', () => {
          state.cast.splice(index, 1);
          renderCastList();
          checkCastGuardrails();
          handleStateChanged(false, 7);
        });
        head.appendChild(removeBtn);
      }

      block.appendChild(head);

      block.appendChild(makeTextField('Name or subject', item.name, 'e.g. Main Host, Detective Clara, or Product Macro', (val) => {
        state.cast[index].name = val;
        checkCastGuardrails();
        handleStateChanged(false, 7);
      }));

      block.appendChild(makeTextAreaField('Short visual note', item.appearance, 'Brief description of look, style, or visual focus', 2, (val) => {
        state.cast[index].appearance = val;
        checkCastGuardrails();
        handleStateChanged(false, 7);
      }));

      const adv = document.createElement('details');
      adv.className = 'item-advanced';
      const advSummary = document.createElement('summary');
      advSummary.textContent = 'Advanced details (optional)';
      adv.appendChild(advSummary);

      const advBody = document.createElement('div');
      advBody.className = 'advanced-body';
      advBody.appendChild(makeTextField('Subject role or type', item.subjectType, 'e.g. Lead presenter, Dialogue partner, Diagrams', (val) => {
        state.cast[index].subjectType = val;
        handleStateChanged(false, 7);
      }, 'castTypeSuggestions'));

      const gridBottom = document.createElement('div');
      gridBottom.className = 'two-col';
      gridBottom.appendChild(makeTextField('Wardrobe or framing', item.wardrobe, 'e.g. Casual solid top or tight close-up', (val) => {
        state.cast[index].wardrobe = val;
        checkCastGuardrails();
        handleStateChanged(false, 7);
      }));
      gridBottom.appendChild(makeTextField('Voice or reference notes', item.voice, 'e.g. Conversational voice or reuse ep01 reference', (val) => {
        state.cast[index].voice = val;
        checkCastGuardrails();
        handleStateChanged(false, 7);
      }));
      advBody.appendChild(gridBottom);
      adv.appendChild(advBody);
      block.appendChild(adv);

      const strictLock = document.createElement('details');
      strictLock.className = 'item-advanced item-strict-lock';
      const strictSummary = document.createElement('summary');
      strictSummary.textContent = 'Strict lock details (anti-hallucination)';
      strictLock.appendChild(strictSummary);

      const strictBody = document.createElement('div');
      strictBody.className = 'advanced-body';

      const idSec = document.createElement('div');
      idSec.className = 'strict-lock-section';
      const idHead = document.createElement('p');
      idHead.className = 'strict-lock-heading';
      idHead.textContent = 'Immutable Identity (Locked across every shot)';
      idSec.appendChild(idHead);
      const idGrid1 = document.createElement('div');
      idGrid1.className = 'two-col';
      idGrid1.appendChild(makeTextField('Age bracket', item.identityAge, 'e.g. Early 30s or Late 50s', (val) => {
        state.cast[index].identityAge = val;
        handleStateChanged(false, 7);
      }));
      idGrid1.appendChild(makeTextField('Build / height proportions', item.identityBuild, 'e.g. Average medium height, squared shoulders', (val) => {
        state.cast[index].identityBuild = val;
        handleStateChanged(false, 7);
      }));
      idSec.appendChild(idGrid1);
      const idGrid2 = document.createElement('div');
      idGrid2.className = 'two-col';
      idGrid2.appendChild(makeTextField('Face / head shape & eyes', item.identityFace, 'e.g. Oval face, wide dark brown almond eyes', (val) => {
        state.cast[index].identityFace = val;
        handleStateChanged(false, 7);
      }));
      idGrid2.appendChild(makeTextField('Surface / skin tone', item.identitySurface, 'e.g. Warm olive tone or matte painted cel', (val) => {
        state.cast[index].identitySurface = val;
        handleStateChanged(false, 7);
      }));
      idSec.appendChild(idGrid2);
      const idGrid3 = document.createElement('div');
      idGrid3.className = 'two-col';
      idGrid3.appendChild(makeTextField('Hair or headwear (style/length/color)', item.identityHairHeadwear, 'e.g. Chin-length wavy jet-black hair or knit beanie', (val) => {
        state.cast[index].identityHairHeadwear = val;
        handleStateChanged(false, 7);
      }));
      idGrid3.appendChild(makeTextField('Permanent markers (concrete nouns only)', item.identityMarkers, 'e.g. Thin round brass eyeglasses, small brow scar', (val) => {
        state.cast[index].identityMarkers = val;
        handleStateChanged(false, 7);
      }));
      idSec.appendChild(idGrid3);
      strictBody.appendChild(idSec);

      const wardSec = document.createElement('div');
      wardSec.className = 'strict-lock-section';
      const wardHead = document.createElement('p');
      wardHead.className = 'strict-lock-heading';
      wardHead.textContent = 'Exact Wardrobe Inventory + Left/Right Asymmetry Lock';
      wardSec.appendChild(wardHead);
      wardSec.appendChild(makeTextAreaField(
        'Layer-by-layer garments, materials & exact colors (optional hex notes)',
        item.wardrobeLayers,
        'e.g. Heavy ribbed slate-blue sweater (#3A5FCD), matte charcoal wool trousers (#2B2F36). Hex codes stay in markdown notes only.',
        2,
        (val) => {
          state.cast[index].wardrobeLayers = val;
          checkCastGuardrails();
          handleStateChanged(false, 7);
        }
      ));
      const wardGrid = document.createElement('div');
      wardGrid.className = 'two-col';
      wardGrid.appendChild(makeTextField('Footwear (if any)', item.wardrobeFootwear, 'e.g. Scuffed tan leather boots or none visible', (val) => {
        state.cast[index].wardrobeFootwear = val;
        handleStateChanged(false, 7);
      }));
      wardGrid.appendChild(makeTextField('Left / right asymmetry lock', item.wardrobeAsymmetry, 'e.g. Silver watch on left wrist, canvas satchel on right shoulder', (val) => {
        state.cast[index].wardrobeAsymmetry = val;
        handleStateChanged(false, 7);
      }));
      wardSec.appendChild(wardGrid);
      strictBody.appendChild(wardSec);

      const stateSec = document.createElement('div');
      stateSec.className = 'strict-lock-section';
      const stateHead = document.createElement('p');
      stateHead.className = 'strict-lock-heading';
      stateHead.textContent = 'Scene State & Hero Prop Slot (Variable per shot)';
      stateSec.appendChild(stateHead);
      const stateGrid = document.createElement('div');
      stateGrid.className = 'two-col';
      stateGrid.appendChild(makeTextField('Scene state (expression, posture, dust, held prop)', item.sceneState, 'e.g. Slightly startled expression, damp jacket shoulders, holding mug', (val) => {
        state.cast[index].sceneState = val;
        handleStateChanged(false, 7);
      }));
      stateGrid.appendChild(makeTextField('Hero prop / object reference (optional Ref 2 slot)', item.refProp, 'e.g. Brass pocket watch or glass serum bottle', (val) => {
        state.cast[index].refProp = val;
        handleStateChanged(false, 7);
      }));
      stateSec.appendChild(stateGrid);
      strictBody.appendChild(stateSec);

      const anchorSec = document.createElement('div');
      anchorSec.className = 'strict-lock-section';
      const anchorHead = document.createElement('p');
      anchorHead.className = 'strict-lock-heading';
      anchorHead.textContent = 'Verbatim Anchor String & Negative Lock';
      anchorSec.appendChild(anchorHead);
      const anchorField = makeTextAreaField(
        'Verbatim Anchor String (25-45 words — pasted word-for-word in prompts)',
        item.verbatimAnchor,
        'Click "Build from lock fields" or write a fixed 25-45 word summary locking Identity + Wardrobe.',
        3,
        (val) => {
          state.cast[index].verbatimAnchor = val;
          updateAnchorCount();
          handleStateChanged(false, 7);
        }
      );
      const anchorTa = anchorField.querySelector('textarea');
      const helperRow = document.createElement('div');
      helperRow.className = 'strict-lock-helper-row';
      const buildAnchorBtn = document.createElement('button');
      buildAnchorBtn.type = 'button';
      buildAnchorBtn.className = 'btn-secondary btn-small';
      buildAnchorBtn.textContent = 'Build from lock fields';
      const wordBadge = document.createElement('span');
      wordBadge.className = 'word-count-badge';
      function updateAnchorCount() {
        const txt = String(state.cast[index] ? state.cast[index].verbatimAnchor : '').trim();
        const count = txt ? txt.split(/\s+/).length : 0;
        wordBadge.textContent = `${count} words (target 25-45)`;
        wordBadge.classList.toggle('is-in-range', count >= 25 && count <= 45);
      }
      updateAnchorCount();
      buildAnchorBtn.addEventListener('click', () => {
        if (!gen || typeof gen.buildVerbatimAnchor !== 'function') return;
        const built = gen.buildVerbatimAnchor(state.cast[index]);
        if (!built) {
          showBanner('info', 'Fill any identity or wardrobe fields above first to build the Verbatim Anchor String.');
          return;
        }
        state.cast[index].verbatimAnchor = built;
        if (anchorTa) anchorTa.value = built;
        updateAnchorCount();
        handleStateChanged(false, 7);
      });
      helperRow.appendChild(buildAnchorBtn);
      helperRow.appendChild(wordBadge);
      anchorField.appendChild(helperRow);
      anchorSec.appendChild(anchorField);

      anchorSec.appendChild(makeTextField(
        'Explicit Do-Not-Change / Negative Lock',
        item.doNotChangeLock,
        'e.g. No hair/headwear drift, no outfit or color swap, no added accessories or props, no age or proportion shift.',
        (val) => {
          state.cast[index].doNotChangeLock = val;
          handleStateChanged(false, 7);
        }
      ));
      anchorSec.appendChild(makeTextAreaField(
        'Multi-character anti-bleed rules (when 2+ subjects share a frame)',
        item.antiBleedRules,
        'e.g. Contrasting wardrobe colors/materials; assign left vs. right screen side and gaze direction; prefer over-the-shoulder singles over wide two-shots during dialogue.',
        2,
        (val) => {
          state.cast[index].antiBleedRules = val;
          handleStateChanged(false, 7);
        }
      ));
      strictBody.appendChild(anchorSec);

      strictLock.appendChild(strictBody);
      block.appendChild(strictLock);

      castListEl.appendChild(block);
    });
  }

  function renderLocationsList() {
    locationsListEl.innerHTML = '';
    state.locations.forEach((loc, index) => {
      const block = document.createElement('div');
      block.className = 'repeater-item';

      const head = document.createElement('div');
      head.className = 'repeater-head';
      const title = document.createElement('h3');
      title.className = 'repeater-title';
      title.textContent = `Location ${index + 1}`;
      head.appendChild(title);

      if (state.locations.length > 1) {
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn-danger-ghost';
        removeBtn.textContent = 'Remove';
        removeBtn.addEventListener('click', () => {
          state.locations.splice(index, 1);
          renderLocationsList();
          handleStateChanged(false, 8);
        });
        head.appendChild(removeBtn);
      }

      block.appendChild(head);

      block.appendChild(makeTextField('Location name', loc.name, 'e.g. Sunlit Kitchen or Quiet Evening Street', (val) => {
        state.locations[index].name = val;
        handleStateChanged(false, 8);
      }));

      block.appendChild(makeTextAreaField('Short setting note', loc.environment, 'Brief description of the room, outdoor spot, or backdrop.', 2, (val) => {
        state.locations[index].environment = val;
        handleStateChanged(false, 8);
      }));

      const adv = document.createElement('details');
      adv.className = 'item-advanced';
      const advSummary = document.createElement('summary');
      advSummary.textContent = 'Advanced details (optional)';
      adv.appendChild(advSummary);

      const advBody = document.createElement('div');
      advBody.className = 'advanced-body';
      advBody.appendChild(makeTextField('Lighting and time of day', loc.lighting, 'e.g. Soft window daylight or warm evening lamp', (val) => {
        state.locations[index].lighting = val;
        handleStateChanged(false, 8);
      }));

      const gridBottom = document.createElement('div');
      gridBottom.className = 'two-col';
      gridBottom.appendChild(makeTextField('Color palette and key props', loc.paletteProps, 'e.g. Warm wood, mug, notebook', (val) => {
        state.locations[index].paletteProps = val;
        handleStateChanged(false, 8);
      }));
      gridBottom.appendChild(makeTextField('Continuity lock notes', loc.continuityNotes, 'e.g. Keep prop placement consistent', (val) => {
        state.locations[index].continuityNotes = val;
        handleStateChanged(false, 8);
      }));
      advBody.appendChild(gridBottom);
      adv.appendChild(advBody);
      block.appendChild(adv);

      const locLock = document.createElement('details');
      locLock.className = 'item-advanced item-strict-lock';
      const locLockSummary = document.createElement('summary');
      locLockSummary.textContent = 'Strict environment lock (anti-hallucination)';
      locLock.appendChild(locLockSummary);

      const locLockBody = document.createElement('div');
      locLockBody.className = 'advanced-body';

      const locIdSec = document.createElement('div');
      locIdSec.className = 'strict-lock-section';
      const locIdHead = document.createElement('p');
      locIdHead.className = 'strict-lock-heading';
      locIdHead.textContent = 'Location Identity (Permanent architecture — separate from Scene State)';
      locIdSec.appendChild(locIdHead);
      locIdSec.appendChild(makeTextField(
        'Proportions, architectural materials & colors',
        loc.locProportions,
        'e.g. Narrow rectangular workshop, matte plaster walls, weathered oak ceiling beams',
        (val) => {
          state.locations[index].locProportions = val;
          handleStateChanged(false, 8);
        }
      ));
      const locIdGrid = document.createElement('div');
      locIdGrid.className = 'two-col';
      locIdGrid.appendChild(makeTextField(
        'Permanent doors, windows & fixed furniture',
        loc.locDoorsWindows,
        'e.g. Tall arched window on left wall, single panelled door on back right, fixed counter center',
        (val) => {
          state.locations[index].locDoorsWindows = val;
          handleStateChanged(false, 8);
        }
      ));
      locIdGrid.appendChild(makeTextField(
        '2-4 unmoving landmarks',
        loc.locLandmarks,
        'e.g. Brick archway, brass hanging lamp, tall shelving unit, checkered floor tile border',
        (val) => {
          state.locations[index].locLandmarks = val;
          handleStateChanged(false, 8);
        }
      ));
      locIdSec.appendChild(locIdGrid);
      locIdSec.appendChild(makeTextField(
        'Scene state (variable per scene: time, weather, practical lights)',
        loc.locSceneState,
        'e.g. Late dusk rain outside window, warm desk lamp switched ON, ceiling pendant OFF',
        (val) => {
          state.locations[index].locSceneState = val;
          handleStateChanged(false, 8);
        }
      ));
      locLockBody.appendChild(locIdSec);

      const mapSec = document.createElement('div');
      mapSec.className = 'strict-lock-section';
      const mapHead = document.createElement('p');
      mapHead.className = 'strict-lock-heading';
      mapHead.textContent = 'Fixed Spatial Layout Map (Master establishing camera view)';
      mapSec.appendChild(mapHead);
      const mapGrid1 = document.createElement('div');
      mapGrid1.className = 'two-col';
      mapGrid1.appendChild(makeTextField('Left wall / area', loc.mapLeft, 'e.g. Frosted window + potted plant bench', (val) => {
        state.locations[index].mapLeft = val;
        handleStateChanged(false, 8);
      }));
      mapGrid1.appendChild(makeTextField('Center', loc.mapCenter, 'e.g. Clear floor walkway + oak table', (val) => {
        state.locations[index].mapCenter = val;
        handleStateChanged(false, 8);
      }));
      mapSec.appendChild(mapGrid1);
      const mapGrid2 = document.createElement('div');
      mapGrid2.className = 'two-col';
      mapGrid2.appendChild(makeTextField('Right wall / area', loc.mapRight, 'e.g. Built-in bookshelf + bulletin board', (val) => {
        state.locations[index].mapRight = val;
        handleStateChanged(false, 8);
      }));
      mapGrid2.appendChild(makeTextField('Back / far wall', loc.mapBack, 'e.g. Closed wooden door on right + chalkboard', (val) => {
        state.locations[index].mapBack = val;
        handleStateChanged(false, 8);
      }));
      mapSec.appendChild(mapGrid2);
      mapSec.appendChild(makeTextField(
        'Reverse / side angle note (when camera turns around)',
        loc.mapReverseAngle,
        'e.g. Looking toward front entrance reveals coats rack on camera-left and hallway mirror on camera-right',
        (val) => {
          state.locations[index].mapReverseAngle = val;
          handleStateChanged(false, 8);
        }
      ));
      locLockBody.appendChild(mapSec);

      const axisSec = document.createElement('div');
      axisSec.className = 'strict-lock-section';
      const axisHead = document.createElement('p');
      axisHead.className = 'strict-lock-heading';
      axisHead.textContent = 'Lighting Direction, 180-Degree Axis & Exclusions';
      axisSec.appendChild(axisHead);
      axisSec.appendChild(makeTextField(
        'Lighting direction & 180-degree axis lock',
        loc.lightAxisLock,
        'e.g. Daylight from left wall windows casting shadows right; keep camera strictly on front-side of 180-deg line across cuts',
        (val) => {
          state.locations[index].lightAxisLock = val;
          handleStateChanged(false, 8);
        }
      ));
      axisSec.appendChild(makeTextField(
        'Explicit exclusions ("Must NOT Appear")',
        loc.locExclusions,
        'e.g. No extra doors or windows, no moved furniture, no background crowds or vehicles, no garbled signage/text',
        (val) => {
          state.locations[index].locExclusions = val;
          handleStateChanged(false, 8);
        }
      ));
      locLockBody.appendChild(axisSec);

      locLock.appendChild(locLockBody);
      block.appendChild(locLock);

      locationsListEl.appendChild(block);
    });
  }

  function makeTextField(labelText, value, placeholder, onInput, datalistId) {
    const wrap = document.createElement('div');
    wrap.className = 'field-group';
    const label = document.createElement('label');
    label.className = 'field-label';
    label.textContent = labelText;
    const input = document.createElement('input');
    input.type = 'text';
    input.value = value || '';
    input.placeholder = placeholder || '';
    if (datalistId) input.setAttribute('list', datalistId);
    input.addEventListener('input', () => onInput(input.value));
    wrap.appendChild(label);
    wrap.appendChild(input);
    return wrap;
  }

  function makeTextAreaField(labelText, value, placeholder, rows, onInput) {
    const wrap = document.createElement('div');
    wrap.className = 'field-group';
    const label = document.createElement('label');
    label.className = 'field-label';
    label.textContent = labelText;
    const ta = document.createElement('textarea');
    ta.rows = rows || 2;
    ta.value = value || '';
    ta.placeholder = placeholder || '';
    ta.addEventListener('input', () => onInput(ta.value));
    wrap.appendChild(label);
    wrap.appendChild(ta);
    return wrap;
  }

  function checkCastGuardrails() {
    const healthGuardrailActive = (Array.isArray(state.channelGuardrails) && state.channelGuardrails.includes('Health & Wellness'))
      || String(state.customRules || '').toLowerCase().includes('no fake ai doctor');
    if (!healthGuardrailActive) {
      castGuardrailWarning.hidden = true;
      return;
    }
    const combined = state.cast
      .map((c) => `${c.name} ${c.appearance} ${c.wardrobe} ${c.voice}`)
      .join(' ')
      .toLowerCase();
    const flagged = /\b(dr\.?|doctor|physician|clinician|md|nurse|therapist|lab coat|stethoscope)\b/.test(combined);
    if (flagged) {
      castGuardrailWarning.textContent = 'Health & Wellness guardrail reminder: never create or present fake AI "doctor" or clinician personas giving medical advice.';
      castGuardrailWarning.hidden = false;
    } else {
      castGuardrailWarning.hidden = true;
    }
  }

  function markStepVisited(stepId) {
    if (stepId < 1 || stepId > 10) return;
    if (!Array.isArray(state.visitedSteps)) state.visitedSteps = [1];
    if (!state.visitedSteps.includes(stepId)) state.visitedSteps.push(stepId);
  }

  function markStepConfirmed(stepId) {
    if (stepId < 1 || stepId > 9) return;
    markStepVisited(stepId);
    if (!Array.isArray(state.confirmedSteps)) state.confirmedSteps = [];
    if (!state.confirmedSteps.includes(stepId)) state.confirmedSteps.push(stepId);
  }

  function stepHasContent(stepId, targetState = state) {
    switch (stepId) {
      case 1:
        if (isUgcMode(targetState)) {
          return Boolean(
            String(targetState.ugcProduct || '').trim()
            || String(targetState.ugcAudience || '').trim()
            || String(targetState.ugcProblemMoment || '').trim()
            || String(targetState.seriesName || '').trim()
          );
        }
        return Boolean((targetState.projectType || String(targetState.customProjectType || '').trim()) && (String(targetState.packSlug || '').trim() || String(targetState.seriesName || '').trim() || String(targetState.episodeLabel || '').trim()));
      case 2:
        return ((Array.isArray(targetState.platforms) && targetState.platforms.length > 0) || Boolean(String(targetState.customPlatform || '').trim())) && Boolean(targetState.primaryAspectRatio || String(targetState.customAspectRatio || '').trim());
      case 3:
        return Boolean(String(targetState.mainLength || '').trim() || targetState.shotCount);
      case 4:
        return Boolean(String(targetState.title || '').trim() && String(targetState.outlineNotes || '').trim());
      case 5:
        return Boolean((Array.isArray(targetState.channelGuardrails) && targetState.channelGuardrails.length > 0) || String(targetState.customRules || '').trim() || String(targetState.visualVarietyPlan || '').trim() || (Array.isArray(targetState.visualPresets) && targetState.visualPresets.length > 0));
      case 6:
        return Boolean(
          targetState.voiceGender === 'Male'
          || targetState.voiceGender === 'Female'
          || String(targetState.voiceStyle || '').trim()
          || String(targetState.voicePace || '').trim()
          || String(targetState.voiceEmotion || '').trim()
          || String(targetState.voiceAccentNotes || '').trim()
          || String(targetState.voiceDeliveryNotes || '').trim()
        );
      case 7:
        return Array.isArray(targetState.cast) && targetState.cast.some((c) => String((c && c.name) || '').trim() || String((c && c.appearance) || '').trim());
      case 8:
        return Array.isArray(targetState.locations) && targetState.locations.some((l) => String((l && l.name) || '').trim() || String((l && l.environment) || '').trim());
      case 9:
        return Boolean(String(targetState.flowNotes || '').trim() || String(targetState.reviewNotes || '').trim());
      case 10:
        return Boolean(String(targetState.title || '').trim() && ((Array.isArray(targetState.platforms) && targetState.platforms.length > 0) || Boolean(String(targetState.customPlatform || '').trim())));
      default:
        return false;
    }
  }

  function getStepCompletion(stepId) {
    return Array.isArray(state.confirmedSteps) && state.confirmedSteps.includes(stepId);
  }

  function initStepNav() {
    stepNav.innerHTML = '';
    stepNavButtons.clear();

    STEPS.forEach((step) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'step-nav-btn';
      btn.addEventListener('click', () => {
        if (viewMode === 'wizard') {
          setCurrentStep(step.id);
        } else {
          const target = stepPanels.find((p) => Number(p.dataset.step) === step.id);
          if (target) smoothScrollToElement(target);
        }
      });

      const labelSpan = document.createElement('span');
      labelSpan.textContent = step.label;
      btn.appendChild(labelSpan);

      const mark = document.createElement('span');
      mark.className = 'step-nav-check';
      mark.textContent = 'Done';
      mark.hidden = true;
      btn.appendChild(mark);

      stepNav.appendChild(btn);
      stepNavButtons.set(step.id, { btn, mark });
    });
  }

  function renderStepNav() {
    if (!stepNavButtons.size) initStepNav();
    let completedCount = 0;

    STEPS.forEach((step) => {
      const done = step.id < 10 ? getStepCompletion(step.id) : false;
      if (done) completedCount += 1;

      const refs = stepNavButtons.get(step.id);
      if (!refs) return;
      refs.btn.classList.toggle('is-active', viewMode === 'wizard' && currentStep === step.id);
      refs.mark.hidden = !done;
    });

    const pct = Math.round((completedCount / 9) * 100);
    completionLabel.textContent = `${pct}% ready`;
    if (viewMode === 'wizard') {
      progressLabel.textContent = `Step ${currentStep} of ${STEPS.length}`;
      progressFill.style.width = `${Math.round((currentStep / STEPS.length) * 100)}%`;
    } else {
      progressLabel.textContent = 'All sections open';
      progressFill.style.width = `${Math.max(12, pct)}%`;
    }
  }

  function renderReviewSection() {
    const projectTypeDisplay = [state.projectType, state.customProjectType].filter((v) => String(v || '').trim()).join(' | ');
    const platformsDisplay = [...state.platforms, state.customPlatform].filter((v) => String(v || '').trim()).join(', ');
    const ratioDisplay = [state.primaryAspectRatio, state.customAspectRatio].filter((v) => String(v || '').trim()).join(' | ');
    const pillarDisplay = [state.topicPillar, state.customTopicPillar].filter((v) => String(v || '').trim()).join(' | ');
    const hookDisplay = [state.hookStyle, state.customHookStyle].filter((v) => String(v || '').trim()).join(' | ');

    const checks = [
      { label: 'Working video title', ok: Boolean(state.title.trim()) },
      { label: 'Target platforms selected', ok: Boolean(platformsDisplay) },
      { label: 'Aspect ratio locked', ok: Boolean(ratioDisplay) },
      { label: 'Length & shot count set', ok: Boolean(state.mainLength.trim() || state.shotCount) },
      { label: 'Concept & scene outline', ok: Boolean(state.outlineNotes.trim()) },
      { label: 'Cast or visual subjects', ok: state.cast.some((c) => String((c && c.name) || '').trim() || String((c && c.appearance) || '').trim()) },
      { label: 'Locations or settings', ok: state.locations.some((l) => String((l && l.name) || '').trim() || String((l && l.environment) || '').trim()) },
      { label: 'Voice & delivery set', ok: Boolean(state.voiceStyle.trim() || state.voicePace.trim() || state.voiceEmotion.trim() || state.voiceDeliveryNotes.trim()) },
      { label: 'Rules reviewed', ok: Boolean((Array.isArray(state.channelGuardrails) && state.channelGuardrails.length) || state.customRules.trim()) }
    ];
    if (isUgcMode()) {
      checks.splice(1, 0, {
        label: 'UGC product, viewer & problem moment',
        ok: Boolean(String(state.ugcProduct || '').trim() && String(state.ugcAudience || '').trim() && String(state.ugcProblemMoment || '').trim())
      });
    }

    readinessChecklist.innerHTML = '';
    const checkTitle = document.createElement('p');
    checkTitle.className = 'checklist-title';
    checkTitle.textContent = 'Pack readiness check';
    readinessChecklist.appendChild(checkTitle);

    const checkGrid = document.createElement('div');
    checkGrid.className = 'checklist-grid';
    checks.forEach((chk) => {
      const row = document.createElement('div');
      row.className = chk.ok ? 'check-ok' : 'check-miss';
      row.textContent = `${chk.ok ? '[Ready]' : '[Needs detail]'} ${chk.label}`;
      checkGrid.appendChild(row);
    });
    readinessChecklist.appendChild(checkGrid);

    const coreBlocks = [
      {
        heading: 'Project & Platforms',
        rows: [
          ['Project type & series', [projectTypeDisplay, state.seriesName].filter(Boolean).join(' | ') || '(Standalone)'],
          ['Platforms & screen shape', `${platformsDisplay || '(None)'} (${ratioDisplay || 'Not specified'} · ${state.outputResolution || '1080p'})`],
          [
            'Length, clips & max-clip cap',
            (() => {
              const plan = gen && typeof gen.computeClipPlan === 'function'
                ? gen.computeClipPlan(state.mainLength, state.sceneCount, state.shotCount, state.maxClipSeconds)
                : null;
              if (!plan) return `${state.mainLength || '(unset)'} (${state.sceneCount || '?'} scenes, ${state.shotCount || '?'} shots)`;
              return `${state.mainLength || `${plan.totalSeconds}s`} (${plan.totalSeconds}s target · ${plan.clipCount} flexible clips across ${plan.scenes} scenes: ${plan.breakdown} · <= ${plan.maxClipSeconds}s ceiling [${getMaxClipModelLabel(plan.maxClipSeconds, state.maxClipPreset)}], min ${plan.minClipsNeeded} clips)`;
            })()
          ]
        ]
      }
    ];

    if (isUgcMode()) {
      const ugcScreenCombined = [state.ugcVisualSource || 'Product in hand', state.ugcVisualNotes]
        .filter((v) => String(v || '').trim())
        .join(' — ');
      coreBlocks.push({
        heading: 'AI UGC Ad Producer Intake',
        rows: [
          ['1. Product & what it does', state.ugcProduct || '(Not specified)'],
          ['2. Target person / viewer', state.ugcAudience || '(Not specified)'],
          ['3. Moment they feel the problem', state.ugcProblemMoment || '(Not specified)'],
          ['4. What can be shown on screen', ugcScreenCombined || '(Not specified)']
        ]
      });
    }

    coreBlocks.push(
      {
        heading: 'Topic & Outline',
        rows: [
          ['Title', state.title || '(Untitled)'],
          ['Outline', state.outlineNotes || '(Not specified)']
        ]
      },
      {
        heading: 'Voice & Delivery',
        rows: [
          ['Voice type (Male / Female)', state.voiceGender || 'Open / Either'],
          ['Voice tone / vibe', state.voiceStyle || '(Not specified)'],
          ['Pacing / delivery speed', state.voicePace || '(Not specified)'],
          ['Emotional delivery', state.voiceEmotion || '(Not specified)'],
          ['Vocal style / accent', state.voiceAccentNotes || '(Not specified)'],
          ['Per-scene / voice-note instructions', state.voiceDeliveryNotes || '(None)']
        ]
      },
      {
        heading: 'Style, Cast & Locations',
        rows: [
          ['Channel guardrails', (Array.isArray(state.channelGuardrails) && state.channelGuardrails.length ? state.channelGuardrails.join(', ') : 'None / Custom Only')],
          ['Cartoon visual style preset', (gen && gen.CARTOON_STYLE_PRESETS && gen.CARTOON_STYLE_PRESETS[state.cartoonStylePreset]) ? gen.CARTOON_STYLE_PRESETS[state.cartoonStylePreset].label : 'None / Standard'],
          ['Reference video formula', (gen && gen.REFERENCE_VIDEO_FORMULAS && gen.REFERENCE_VIDEO_FORMULAS[state.referenceVideoFormula]) ? gen.REFERENCE_VIDEO_FORMULAS[state.referenceVideoFormula].label : 'None / Custom'],
          ['Custom channel rules', state.customRules || '(None)'],
          ['Cast & subjects', state.cast.map((c, i) => `${i + 1}. ${c.name || 'Unnamed'} - ${c.verbatimAnchor || c.appearance || 'No details'}`).join('\n')],
          ['Locations', state.locations.map((l, i) => `${i + 1}. ${l.name || 'Unnamed'} - ${l.environment || 'No details'}`).join('\n')]
        ]
      }
    );

    const advancedBlocks = [
      {
        heading: 'Advanced Details Included in PDF',
        rows: [
          ['Pack folder slug & episode', [state.packSlug || '(Auto on export)', state.episodeLabel].filter(Boolean).join(' | ')],
          ['Series continuity notes', state.continuityNotes || '(None)'],
          ['Placements & secondary ratio', [state.outputResolution || '1080p', state.placements.join(', '), state.secondaryAspectRatio].filter(Boolean).join(' | ')],
          ['Framing & captions', [state.platformFormattingNotes, state.captionTimingNotes].filter(Boolean).join('\n') || '(None)'],
          ['Short cut, pacing & framing rules', [state.shortLength || 'N/A', state.pacingNotes, state.shotFramingRules].filter(Boolean).join('\n')],
          ['Topic style, hook & CTA', [pillarDisplay, hookDisplay, state.openingHook, state.closingCta].filter(Boolean).join(' | ') || '(Not specified)'],
          ['Visual style & audio balance', [state.visualMedium, state.visualColorLighting, Array.isArray(state.visualGuardrails) ? state.visualGuardrails.join(', ') : '', state.visualVarietyPlan, state.brandingMusicNotes, state.sfxMusicBalance, state.disclosureNotes].filter(Boolean).join('\n') || '(None)'],
          ['Reference lock & recurring continuity', [state.characterRefLock, state.recurringContinuityNotes].filter(Boolean).join('\n') || '(None)'],
          ['Camera presets & one-move rule', [
            state.oneMovePerShotRule === false ? 'One-move-per-shot rule: Disabled' : 'One-move-per-shot rule: Enabled (separate camera motion from scene/subject)',
            state.cameraMovementNotes || (Array.isArray(state.selectedCameraMovements) && state.selectedCameraMovements.length && gen ? gen.formatCameraMovementsSummary(state.selectedCameraMovements) : '')
          ].filter(Boolean).join('\n') || '(None)'],
          ['Flow, audio mode & transitions', [state.clipAudioMode, state.sceneTransitionNotes, state.flowNotes, state.reviewNotes].filter(Boolean).join('\n') || '(None)']
        ]
      }
    ];

    reviewPreview.innerHTML = '';
    const appendBlocks = (container, blocks) => {
      blocks.forEach((sec) => {
        const secEl = document.createElement('div');
        secEl.className = 'review-section';
        const h3 = document.createElement('h3');
        h3.textContent = sec.heading;
        secEl.appendChild(h3);

        sec.rows.forEach(([q, a]) => {
          const kv = document.createElement('div');
          kv.className = 'review-kv';
          const qEl = document.createElement('div');
          qEl.className = 'review-q';
          qEl.textContent = q;
          const aEl = document.createElement('div');
          aEl.className = 'review-a';
          aEl.textContent = a;
          kv.appendChild(qEl);
          kv.appendChild(aEl);
          secEl.appendChild(kv);
        });

        container.appendChild(secEl);
      });
    };

    appendBlocks(reviewPreview, coreBlocks);
    const advPreview = document.createElement('details');
    advPreview.className = 'advanced-details';
    const advSummary = document.createElement('summary');
    advSummary.textContent = 'Advanced details in PDF (optional preview)';
    advPreview.appendChild(advSummary);
    const advBody = document.createElement('div');
    advBody.className = 'advanced-body';
    appendBlocks(advBody, advancedBlocks);
    advPreview.appendChild(advBody);
    reviewPreview.appendChild(advPreview);
  }

  function updateLayoutVisibility() {
    if (viewMode === 'wizard') {
      stepPanels.forEach((panel) => {
        panel.hidden = Number(panel.dataset.step) !== currentStep;
      });
      wizardFooter.hidden = false;
      prevStepBtn.disabled = currentStep === 1;
      nextStepBtn.textContent = currentStep === STEPS.length ? 'Finish & Download Pack (.zip)' : 'Next step';
      footerStepCounter.textContent = `Step ${currentStep} of ${STEPS.length}`;
    } else {
      stepPanels.forEach((panel) => {
        panel.hidden = false;
      });
      wizardFooter.hidden = true;
    }

    if (viewMode === 'all' || currentStep === 10) {
      renderReviewSection();
    }
    renderStepNav();
  }

  function setCurrentStep(stepId) {
    currentStep = Math.max(1, Math.min(STEPS.length, stepId));
    markStepVisited(currentStep);
    persistLocalDraft();
    updateLayoutVisibility();
    smoothScrollToY(0);
  }

  // Lightweight desktop smooth scroll (Draftline-inspired, faster ~220ms settle)
  const smoothScrollState = {
    rafId: null,
    currentY: typeof window !== 'undefined' ? (window.scrollY || 0) : 0,
    targetY: typeof window !== 'undefined' ? (window.scrollY || 0) : 0,
    lastTime: 0,
    lastProgrammaticY: typeof window !== 'undefined' ? (window.scrollY || 0) : 0
  };

  function getMaxScrollY() {
    const docEl = document.documentElement;
    const bodyEl = document.body;
    const scrollH = Math.max(docEl ? docEl.scrollHeight : 0, bodyEl ? bodyEl.scrollHeight : 0);
    return Math.max(0, scrollH - (window.innerHeight || 0));
  }

  function isSmoothScrollReduced() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function stopSmoothScroll() {
    if (smoothScrollState.rafId && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(smoothScrollState.rafId);
    }
    smoothScrollState.rafId = null;
    smoothScrollState.lastTime = 0;
  }

  function syncSmoothScrollState() {
    const y = typeof window !== 'undefined' ? (window.scrollY || 0) : 0;
    smoothScrollState.currentY = y;
    smoothScrollState.targetY = y;
    smoothScrollState.lastProgrammaticY = y;
    stopSmoothScroll();
  }

  function stepSmoothScroll(nowMs) {
    if (isSmoothScrollReduced() || (savedModal && !savedModal.hidden)) {
      syncSmoothScrollState();
      return;
    }
    const dtSec = smoothScrollState.lastTime ? Math.min(0.05, Math.max(0.001, (nowMs - smoothScrollState.lastTime) / 1000)) : (1 / 60);
    smoothScrollState.lastTime = nowMs;

    const maxY = getMaxScrollY();
    smoothScrollState.targetY = Math.max(0, Math.min(maxY, smoothScrollState.targetY));
    const diff = smoothScrollState.targetY - smoothScrollState.currentY;

    if (Math.abs(diff) <= 0.6) {
      smoothScrollState.currentY = smoothScrollState.targetY;
      smoothScrollState.lastProgrammaticY = smoothScrollState.currentY;
      window.scrollTo({ top: Math.round(smoothScrollState.currentY), behavior: 'instant' });
      stopSmoothScroll();
      return;
    }

    // Time-delta normalized snappy decay (~18/s -> settles in ~200-260ms cleanly across 60Hz/120Hz+)
    const alpha = 1 - Math.exp(-18 * dtSec);
    smoothScrollState.currentY += diff * alpha;
    smoothScrollState.lastProgrammaticY = smoothScrollState.currentY;
    window.scrollTo({ top: Math.round(smoothScrollState.currentY), behavior: 'instant' });
    smoothScrollState.rafId = window.requestAnimationFrame(stepSmoothScroll);
  }

  function ensureSmoothScrollTick() {
    if (smoothScrollState.rafId || typeof window.requestAnimationFrame !== 'function') return;
    smoothScrollState.lastTime = 0;
    smoothScrollState.rafId = window.requestAnimationFrame(stepSmoothScroll);
  }

  function smoothScrollToY(destY) {
    const clamped = Math.max(0, Math.min(getMaxScrollY(), Number(destY) || 0));
    if (isSmoothScrollReduced() || typeof window.requestAnimationFrame !== 'function' || (savedModal && !savedModal.hidden)) {
      stopSmoothScroll();
      window.scrollTo({ top: clamped, behavior: 'instant' });
      syncSmoothScrollState();
      return;
    }
    if (!smoothScrollState.rafId) {
      smoothScrollState.currentY = window.scrollY || 0;
    }
    smoothScrollState.targetY = clamped;
    ensureSmoothScrollTick();
  }

  function smoothScrollToElement(el) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return;
    const topbar = document.querySelector('.topbar');
    const offset = topbar ? (topbar.getBoundingClientRect().height + 12) : 72;
    const targetTop = (window.scrollY || 0) + el.getBoundingClientRect().top - offset;
    smoothScrollToY(targetTop);
  }

  function hasScrollableAncestorForDelta(startEl, deltaY) {
    let node = startEl && startEl.nodeType === 1 ? startEl : (startEl && startEl.parentElement);
    while (node && node !== document.body && node !== document.documentElement) {
      if (node.tagName === 'SELECT') return true;
      if (typeof window.getComputedStyle === 'function') {
        const style = window.getComputedStyle(node);
        const overflowY = style ? style.overflowY : '';
        if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
          if (node.scrollHeight > node.clientHeight + 1) {
            if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
            if (deltaY < 0 && node.scrollTop > 1) return true;
            if (node.tagName === 'TEXTAREA') return true;
          }
        }
      }
      node = node.parentElement;
    }
    return false;
  }

  function refreshDerivedUi() {
    renderStepNav();
    if (viewMode === 'all' || currentStep === 10) {
      renderReviewSection();
    }
  }

  function handleStateChanged(syncScalars = true, interactedStep = null) {
    if (syncScalars) readScalarsFromForm();
    if (!slugEditedManually && state.title) {
      state.packSlug = slugify(state.title);
      const slugInput = document.getElementById('packSlug');
      if (slugInput && slugInput.value !== state.packSlug) {
        slugInput.value = state.packSlug;
      }
    }
    if (interactedStep >= 1 && interactedStep <= 9 && stepHasContent(interactedStep)) {
      markStepConfirmed(interactedStep);
    }
    syncUgcUi();
    persistLocalDraft();
    updateSaveIndicator('Draft updated locally in browser', false);
    refreshDerivedUi();
  }

  function makeTimestampIdSuffix() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  }

  function readBrowserSavedPacks(targetUid = getActiveUid()) {
    try {
      const raw = localStorage.getItem(getScopedPacksKey(targetUid));
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeBrowserSavedPacks(records, targetUid = getActiveUid()) {
    localStorage.setItem(getScopedPacksKey(targetUid), JSON.stringify(records));
  }

  function upsertBrowserSavedPack(payload, targetUid = getActiveUid()) {
    const nowIso = new Date().toISOString();
    const list = readBrowserSavedPacks(targetUid);
    const existingId = payload && payload.id && /^[a-zA-Z0-9_-]{3,80}$/.test(String(payload.id)) ? String(payload.id) : null;
    const slugSource = payload.packSlug || payload.title || 'video-pack';
    const id = existingId || `${slugify(slugSource) || 'video-pack'}-${makeTimestampIdSuffix()}`;
    const existingRecord = list.find((entry) => entry && entry.id === id);

    const recordData = {
      ...payload,
      id,
      createdAt: (existingRecord && existingRecord.createdAt) || payload.createdAt || nowIso,
      updatedAt: nowIso
    };

    const summaryRecord = {
      id,
      title: recordData.title || 'Untitled Project Pack',
      packSlug: recordData.packSlug || '',
      projectType: recordData.projectType || '',
      platforms: Array.isArray(recordData.platforms) ? recordData.platforms : [],
      primaryAspectRatio: recordData.primaryAspectRatio || '',
      createdAt: recordData.createdAt,
      updatedAt: recordData.updatedAt,
      data: recordData
    };

    const nextList = [summaryRecord, ...list.filter((entry) => entry && entry.id !== id)];
    writeBrowserSavedPacks(nextList, targetUid);
    return summaryRecord;
  }

  function deleteBrowserSavedPack(id, targetUid = getActiveUid()) {
    const nextList = readBrowserSavedPacks(targetUid).filter((entry) => entry && entry.id !== id);
    writeBrowserSavedPacks(nextList, targetUid);
  }

  function showSavedBackupStatus(type, msg) {
    const el = document.getElementById('savedBackupStatus');
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = '';
      el.className = 'saved-backup-status';
      return;
    }
    el.hidden = false;
    el.className = `saved-backup-status ${type === 'error' ? 'error' : 'success'}`;
    el.textContent = msg;
  }

  function getBackupDateStamp(nowDate) {
    const d = nowDate instanceof Date ? nowDate : new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function stableSortJsonValue(val) {
    if (Array.isArray(val)) return val.map(stableSortJsonValue);
    if (val && typeof val === 'object') {
      const out = {};
      Object.keys(val).sort().forEach((k) => {
        out[k] = stableSortJsonValue(val[k]);
      });
      return out;
    }
    return val;
  }

  function getPackFingerprint(entry) {
    const rawData = (entry && entry.data && typeof entry.data === 'object' && !Array.isArray(entry.data))
      ? entry.data
      : (entry && typeof entry === 'object' ? entry : {});
    const normalized = normalizeState(rawData);
    delete normalized.id;
    delete normalized.createdAt;
    delete normalized.updatedAt;
    delete normalized.isFinished;
    delete normalized._storage;
    return JSON.stringify(stableSortJsonValue(normalized));
  }

  function isValidPackCandidate(entry) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
    const rawData = (entry.data && typeof entry.data === 'object' && !Array.isArray(entry.data)) ? entry.data : entry;
    const hasTitleOrId = Boolean(String(entry.title || rawData.title || entry.id || rawData.id || '').trim());
    const hasFields = ['projectType', 'platforms', 'coreConcept', 'outlineNotes', 'topicPillar', 'mainLength', 'cast', 'locations', 'ugcProduct']
      .some((key) => Object.prototype.hasOwnProperty.call(rawData, key));
    return hasTitleOrId || hasFields;
  }

  function buildSummaryRecordFromCandidate(entry, uniqueId, uniqueTitle) {
    const nowIso = new Date().toISOString();
    const rawData = (entry.data && typeof entry.data === 'object' && !Array.isArray(entry.data)) ? entry.data : entry;
    const normalizedData = normalizeState(rawData);
    const createdAt = (typeof entry.createdAt === 'string' && entry.createdAt) || (typeof normalizedData.createdAt === 'string' && normalizedData.createdAt) || nowIso;
    const updatedAt = (typeof entry.updatedAt === 'string' && entry.updatedAt) || (typeof normalizedData.updatedAt === 'string' && normalizedData.updatedAt) || nowIso;
    const finalTitle = uniqueTitle || normalizedData.title || entry.title || 'Untitled Project Pack';
    const recordData = {
      ...normalizedData,
      title: finalTitle,
      id: uniqueId,
      createdAt,
      updatedAt
    };
    return {
      id: uniqueId,
      title: finalTitle,
      packSlug: recordData.packSlug || entry.packSlug || '',
      projectType: recordData.projectType || entry.projectType || '',
      platforms: Array.isArray(recordData.platforms) ? recordData.platforms : [],
      primaryAspectRatio: recordData.primaryAspectRatio || '',
      createdAt,
      updatedAt,
      data: recordData
    };
  }

  function buildAllPacksBackupPayload(packs, nowDate) {
    const list = Array.isArray(packs) ? packs.filter((p) => p && typeof p === 'object') : [];
    const exportedAt = (nowDate instanceof Date ? nowDate : new Date()).toISOString();
    return {
      backupFormat: BACKUP_FORMAT_VERSION,
      appVersion: APP_VERSION,
      exportedAt,
      packCount: list.length,
      packs: list
    };
  }

  function mergeImportedBackup(existingRecords, parsedBackup) {
    if (!parsedBackup || typeof parsedBackup !== 'object' || Array.isArray(parsedBackup)) {
      throw new Error('Invalid backup file: expected a JSON backup object.');
    }
    if (parsedBackup.backupFormat !== undefined && !String(parsedBackup.backupFormat).startsWith('story-builder-backup')) {
      throw new Error('Invalid backup file: unrecognized backup format header.');
    }
    if (!Array.isArray(parsedBackup.packs)) {
      throw new Error('Invalid backup file: missing "packs" array.');
    }

    const existingList = Array.isArray(existingRecords) ? existingRecords.slice() : [];
    const existingIds = new Set(existingList.map((r) => r && r.id).filter(Boolean));
    const existingTitles = new Set(existingList.map((r) => String((r && r.title) || '').trim().toLowerCase()).filter(Boolean));
    const existingFingerprints = new Set(existingList.filter(isValidPackCandidate).map(getPackFingerprint));

    const importedItems = [];
    let addedCount = 0;
    let renamedCount = 0;
    let skippedCount = 0;
    let invalidCount = 0;

    parsedBackup.packs.forEach((rawEntry, idx) => {
      if (!isValidPackCandidate(rawEntry)) {
        invalidCount += 1;
        return;
      }
      const fp = getPackFingerprint(rawEntry);
      if (existingFingerprints.has(fp)) {
        skippedCount += 1;
        return;
      }

      const rawData = (rawEntry.data && typeof rawEntry.data === 'object' && !Array.isArray(rawEntry.data)) ? rawEntry.data : rawEntry;
      const baseTitle = String(rawEntry.title || rawData.title || 'Untitled Project Pack').trim() || 'Untitled Project Pack';
      const rawId = String(rawEntry.id || rawData.id || `${slugify(baseTitle) || 'video-pack'}-imported-${idx + 1}`).trim();
      const safeBaseId = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 70) || `video-pack-${idx + 1}`;

      let candidateId = safeBaseId;
      let idCollided = existingIds.has(candidateId);
      let idSuffix = 1;
      while (existingIds.has(candidateId)) {
        idSuffix += 1;
        candidateId = `${safeBaseId}-imported${idSuffix > 2 ? `-${idSuffix - 1}` : ''}`;
      }

      let candidateTitle = baseTitle;
      const titleCollided = existingTitles.has(candidateTitle.toLowerCase());
      if (idCollided || titleCollided) {
        let titleSuffix = 1;
        candidateTitle = `${baseTitle} (Imported)`;
        while (existingTitles.has(candidateTitle.toLowerCase())) {
          titleSuffix += 1;
          candidateTitle = `${baseTitle} (Imported ${titleSuffix})`;
        }
        renamedCount += 1;
      }

      const cleanRecord = buildSummaryRecordFromCandidate(rawEntry, candidateId, candidateTitle);
      existingIds.add(candidateId);
      existingTitles.add(candidateTitle.toLowerCase());
      existingFingerprints.add(fp);
      importedItems.push(cleanRecord);
      addedCount += 1;
    });

    if (parsedBackup.packs.length > 0 && invalidCount === parsedBackup.packs.length) {
      throw new Error('Invalid backup file: no valid Story Builder packs found.');
    }

    const merged = [...importedItems, ...existingList];
    return { merged, importedItems, addedCount, renamedCount, skippedCount, invalidCount };
  }

  function mergeCloudAndLocalPacks(localRecords, cloudRecords) {
    const validCloud = (Array.isArray(cloudRecords) ? cloudRecords : []).filter(isValidPackCandidate);
    const validLocal = (Array.isArray(localRecords) ? localRecords : []).filter(isValidPackCandidate);

    const merged = [];
    const mergedIds = new Set();
    const mergedTitles = new Set();
    const mergedFingerprints = new Set();
    const toUploadToCloud = [];
    let pulledCount = 0;
    let renamedLocalCount = 0;
    let unchangedCount = 0;

    validCloud.forEach((entry, idx) => {
      const rawData = (entry.data && typeof entry.data === 'object' && !Array.isArray(entry.data)) ? entry.data : entry;
      const baseTitle = String(entry.title || rawData.title || 'Untitled Project Pack').trim() || 'Untitled Project Pack';
      const baseId = String(entry.id || rawData.id || `cloud-pack-${idx + 1}`).trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80) || `cloud-pack-${idx + 1}`;
      let candidateId = baseId;
      let suffix = 1;
      while (mergedIds.has(candidateId)) {
        suffix += 1;
        candidateId = `${baseId}-${suffix}`;
      }
      const cleanRecord = buildSummaryRecordFromCandidate(entry, candidateId, baseTitle);
      merged.push(cleanRecord);
      mergedIds.add(candidateId);
      mergedTitles.add(baseTitle.toLowerCase());
      mergedFingerprints.add(getPackFingerprint(cleanRecord));
      pulledCount += 1;
    });

    validLocal.forEach((entry, idx) => {
      const fp = getPackFingerprint(entry);
      if (mergedFingerprints.has(fp)) {
        unchangedCount += 1;
        return;
      }

      const rawData = (entry.data && typeof entry.data === 'object' && !Array.isArray(entry.data)) ? entry.data : entry;
      const baseTitle = String(entry.title || rawData.title || 'Untitled Project Pack').trim() || 'Untitled Project Pack';
      const rawId = String(entry.id || rawData.id || `${slugify(baseTitle) || 'video-pack'}-local-${idx + 1}`).trim();
      const safeBaseId = rawId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 70) || `local-pack-${idx + 1}`;

      let candidateId = safeBaseId;
      const idCollided = mergedIds.has(candidateId);
      if (idCollided) {
        let idSuffix = 1;
        candidateId = `${safeBaseId}-local`;
        while (mergedIds.has(candidateId)) {
          idSuffix += 1;
          candidateId = `${safeBaseId}-local-${idSuffix}`;
        }
      }

      let candidateTitle = baseTitle;
      const titleCollided = mergedTitles.has(candidateTitle.toLowerCase());
      if (idCollided || titleCollided) {
        let titleSuffix = 1;
        candidateTitle = `${baseTitle} (Local copy)`;
        while (mergedTitles.has(candidateTitle.toLowerCase())) {
          titleSuffix += 1;
          candidateTitle = `${baseTitle} (Local copy ${titleSuffix})`;
        }
        renamedLocalCount += 1;
      }

      const cleanRecord = buildSummaryRecordFromCandidate(entry, candidateId, candidateTitle);
      merged.push(cleanRecord);
      mergedIds.add(candidateId);
      mergedTitles.add(candidateTitle.toLowerCase());
      mergedFingerprints.add(fp);
      toUploadToCloud.push(cleanRecord);
    });

    merged.sort((a, b) => String((b && b.updatedAt) || '').localeCompare(String((a && a.updatedAt) || '')));

    return {
      merged,
      toUploadToCloud,
      pulledCount,
      uploadedCount: toUploadToCloud.length,
      renamedLocalCount,
      unchangedCount
    };
  }

  const GUEST_BANNER_DISMISSED_SESSION_KEY = 'storyBuilder_guestBannerDismissed_v1';
  let guestBannerDismissedInMemory = false;
  let cloudUser = null;
  let activeAccountUid = null;
  let cloudSyncApi = (typeof window !== 'undefined' && window.StoryBuilderCloud) ? window.StoryBuilderCloud : null;

  function isGuestBannerDismissed() {
    if (guestBannerDismissedInMemory) return true;
    try {
      return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(GUEST_BANNER_DISMISSED_SESSION_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function dismissGuestBannerForSession() {
    guestBannerDismissedInMemory = true;
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(GUEST_BANNER_DISMISSED_SESSION_KEY, '1');
      }
    } catch (_) {
      // Ignore restricted sessionStorage
    }
  }

  function setCloudSyncFeedback(mode, badgeText, statusMessage) {
    const badgeEl = document.getElementById('cloudSyncBadge');
    const statusEl = document.getElementById('cloudSyncStatus');
    if (badgeEl) {
      badgeEl.textContent = badgeText || 'Cloud synced';
      badgeEl.className = 'cloud-sync-badge' + (mode === 'syncing' ? ' syncing' : (mode === 'error' ? ' error' : ''));
    }
    if (statusEl) {
      if (!statusMessage) {
        statusEl.hidden = true;
        statusEl.textContent = '';
        statusEl.className = 'saved-cloud-status';
      } else {
        statusEl.hidden = false;
        statusEl.textContent = statusMessage;
        statusEl.className = `saved-cloud-status${mode === 'error' ? ' error' : ''}`;
      }
    }
  }

  function updateCloudAuthUi() {
    const signedOutView = document.getElementById('cloudSignedOutView');
    const signedInView = document.getElementById('cloudSignedInView');
    const userLabelEl = document.getElementById('cloudUserLabel');
    const navSignInBtn = document.getElementById('navGoogleSignInBtn');
    const navAccountPill = document.getElementById('navAccountPill');
    const navAccountName = document.getElementById('navAccountName');
    const guestCloudBanner = document.getElementById('guestCloudBanner');
    const guestImportRow = document.getElementById('guestImportRow');
    const guestImportHint = document.getElementById('guestImportHint');
    const importGuestDraftsBtn = document.getElementById('importGuestDraftsBtn');

    if (signedOutView) signedOutView.hidden = Boolean(cloudUser);
    if (signedInView) signedInView.hidden = !cloudUser;
    if (navSignInBtn) navSignInBtn.hidden = Boolean(cloudUser);
    if (navAccountPill) navAccountPill.hidden = !cloudUser;
    if (guestCloudBanner) guestCloudBanner.hidden = Boolean(cloudUser) || isGuestBannerDismissed();

    if (guestImportRow) {
      const guestPacks = cloudUser ? readBrowserSavedPacks(null) : [];
      if (cloudUser && guestPacks.length > 0) {
        guestImportRow.hidden = false;
        const count = guestPacks.length;
        if (guestImportHint) {
          guestImportHint.textContent = `${count} guest draft${count === 1 ? '' : 's'} saved on this browser.`;
        }
        if (importGuestDraftsBtn) {
          importGuestDraftsBtn.textContent = `Import ${count} guest draft${count === 1 ? '' : 's'} into this account`;
        }
      } else {
        guestImportRow.hidden = true;
      }
    }

    if (cloudUser) {
      const hasDistinctName = cloudUser.displayName && cloudUser.email && cloudUser.displayName !== cloudUser.email;
      if (userLabelEl) {
        userLabelEl.textContent = hasDistinctName
          ? `${cloudUser.displayName} (${cloudUser.email})`
          : (cloudUser.email || cloudUser.displayName || 'Signed in');
      }
      if (navAccountName) {
        navAccountName.textContent = cloudUser.displayName || cloudUser.email || 'Cloud synced';
      }
      if (navAccountPill) {
        const label = cloudUser.email || cloudUser.displayName || 'Signed in';
        navAccountPill.title = `Cloud synced (${label}) — open Saved questionnaires`;
      }
    }
  }

  function verifyCloudUserActive(expectedUid) {
    if (!expectedUid || !cloudSyncApi || !isCurrentScope(expectedUid)) return false;
    if (typeof cloudSyncApi.getUser === 'function') {
      const sdkUser = cloudSyncApi.getUser();
      if (!sdkUser || sdkUser.uid !== expectedUid) return false;
    }
    return true;
  }

  async function syncPackToCloudInBackground(record, expectedUid = getActiveUid()) {
    if (!expectedUid || !verifyCloudUserActive(expectedUid) || !record) return;
    setCloudSyncFeedback('syncing', 'Syncing...', 'Syncing to cloud...');
    try {
      await cloudSyncApi.upsertCloudPack(expectedUid, record);
      if (!verifyCloudUserActive(expectedUid)) return;
      setCloudSyncFeedback('ok', 'Cloud synced', 'Synced to cloud.');
    } catch (err) {
      if (!verifyCloudUserActive(expectedUid)) return;
      setCloudSyncFeedback('error', 'Sync paused', `Saved in browser; cloud sync unavailable (${err && err.message ? err.message : 'offline'}).`);
    }
  }

  async function syncMultiplePacksToCloudInBackground(records, expectedUid = getActiveUid()) {
    if (!expectedUid || !verifyCloudUserActive(expectedUid) || !Array.isArray(records) || !records.length) return;
    setCloudSyncFeedback('syncing', 'Syncing...', `Syncing ${records.length} pack${records.length === 1 ? '' : 's'} to cloud...`);
    try {
      for (const rec of records) {
        if (!verifyCloudUserActive(expectedUid)) return;
        await cloudSyncApi.upsertCloudPack(expectedUid, rec);
      }
      if (!verifyCloudUserActive(expectedUid)) return;
      setCloudSyncFeedback('ok', 'Cloud synced', `Synced ${records.length} pack${records.length === 1 ? '' : 's'} to cloud.`);
    } catch (err) {
      if (!verifyCloudUserActive(expectedUid)) return;
      setCloudSyncFeedback('error', 'Sync paused', `Saved in browser; cloud sync unavailable (${err && err.message ? err.message : 'offline'}).`);
    }
  }

  async function deletePackFromCloudInBackground(packId, expectedUid = getActiveUid()) {
    if (!expectedUid || !verifyCloudUserActive(expectedUid) || !packId) return;
    setCloudSyncFeedback('syncing', 'Syncing...', 'Updating cloud...');
    try {
      await cloudSyncApi.deleteCloudPack(expectedUid, packId);
      if (!verifyCloudUserActive(expectedUid)) return;
      setCloudSyncFeedback('ok', 'Cloud synced', 'Synced deletion to cloud.');
    } catch (err) {
      if (!verifyCloudUserActive(expectedUid)) return;
      setCloudSyncFeedback('error', 'Sync paused', `Removed locally; cloud delete unavailable (${err && err.message ? err.message : 'offline'}).`);
    }
  }

  async function performAccountCloudLoad(user) {
    if (!user || !user.uid || !cloudSyncApi) return;
    const targetUid = String(user.uid);
    if (!verifyCloudUserActive(targetUid)) return;

    setCloudSyncFeedback('syncing', 'Syncing...', 'Loading your cloud saved packs...');
    try {
      const cloudPacks = await cloudSyncApi.fetchCloudPacks(targetUid);
      if (!verifyCloudUserActive(targetUid)) return;

      const uidLocalPacks = readBrowserSavedPacks(targetUid);
      const result = mergeCloudAndLocalPacks(uidLocalPacks, cloudPacks);
      if (!verifyCloudUserActive(targetUid)) return;

      writeBrowserSavedPacks(result.merged, targetUid);
      if (result.toUploadToCloud.length) {
        for (const rec of result.toUploadToCloud) {
          if (!verifyCloudUserActive(targetUid)) return;
          await cloudSyncApi.upsertCloudPack(targetUid, rec);
        }
      }
      if (!verifyCloudUserActive(targetUid)) return;

      await refreshSavedCount();
      updateCloudAuthUi();
      if (savedModal && !savedModal.hidden) {
        await openSavedModal({ preserveStatus: true });
      }
      const notes = [];
      if (result.pulledCount) notes.push(`${result.pulledCount} cloud pack${result.pulledCount === 1 ? '' : 's'} loaded`);
      if (result.uploadedCount) notes.push(`${result.uploadedCount} cached synced`);
      setCloudSyncFeedback('ok', 'Cloud synced', notes.length ? `Synced to cloud (${notes.join(', ')}).` : 'Synced to cloud (0 saved packs).');
    } catch (err) {
      if (!verifyCloudUserActive(targetUid)) return;
      setCloudSyncFeedback('error', 'Sync paused', `Signed in, but cloud sync failed (${err && err.message ? err.message : 'offline'}). Account cache active.`);
    }
  }

  async function handleAccountTransition(nextUser) {
    const prevUid = activeAccountUid;
    const nextUid = nextUser && nextUser.uid ? String(nextUser.uid) : null;

    if (prevUid && prevUid !== nextUid) {
      clearUidCachedStorage(prevUid);
    }

    cloudUser = nextUser ? { ...nextUser, uid: nextUid } : null;
    activeAccountUid = nextUid;
    showSavedBackupStatus('', '');

    if (nextUid) {
      resetEditorToScope(nextUid);
      updateCloudAuthUi();
      await refreshSavedCount();
      if (savedModal && !savedModal.hidden) {
        await openSavedModal({ preserveStatus: true });
      }
      await performAccountCloudLoad(cloudUser);
    } else {
      resetEditorToScope(null);
      updateCloudAuthUi();
      setCloudSyncFeedback('', '', prevUid ? 'Signed out. Returned cleanly to guest browser storage.' : '');
      await refreshSavedCount();
      if (savedModal && !savedModal.hidden) {
        await openSavedModal({ preserveStatus: true });
      }
    }
  }

  function bindCloudSyncBridge(api) {
    if (!api || (cloudSyncApi === api && api.__storyBuilderBound)) return;
    cloudSyncApi = api;
    api.__storyBuilderBound = true;
    api.onAuthChange(async (user) => {
      await handleAccountTransition(user || null);
    });
  }

  async function detectStorageMode() {
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), 1200) : null;
      const res = await fetch('./api/health', controller ? { signal: controller.signal, cache: 'no-store' } : { cache: 'no-store' });
      if (timer) window.clearTimeout(timer);
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && contentType.includes('application/json')) {
        const json = await res.json();
        if (json && json.ok === true) {
          storageMode = 'local-server';
          if (savedModalSubtitle) {
            savedModalSubtitle.textContent = 'Stored locally in your workspace folder as JSON, HTML, and PDF so you can reload, edit, or re-download anytime.';
          }
          return storageMode;
        }
      }
    } catch (_) {
      // Static standalone hosting cleanly uses per-visitor browser storage
    }
    storageMode = 'browser';
    if (savedModalSubtitle) {
      savedModalSubtitle.textContent = 'Stored privately in your browser on this device so you can reload, edit, or export PDF, Pack (.zip), or JSON anytime.';
    }
    return storageMode;
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function refreshSavedCount() {
    const scopeUid = getActiveUid();
    const browserItems = readBrowserSavedPacks(scopeUid).map((entry) => ({ ...entry, _storage: 'browser' }));
    if (storageMode === 'local-server' && !scopeUid) {
      try {
        const res = await fetch('./api/submissions', { cache: 'no-store' });
        if (res.ok) {
          if (!isCurrentScope(scopeUid)) return [];
          const payload = await res.json();
          const serverItems = (Array.isArray(payload.items) ? payload.items : []).map((entry) => ({ ...entry, _storage: 'server' }));
          const serverIds = new Set(serverItems.map((entry) => entry && entry.id).filter(Boolean));
          const combined = [...serverItems, ...browserItems.filter((entry) => entry && !serverIds.has(entry.id))]
            .sort((a, b) => String((b && b.updatedAt) || '').localeCompare(String((a && a.updatedAt) || '')));
          savedCountEl.textContent = String(combined.length);
          return combined;
        }
      } catch (_) {
        // Fallback to browser storage
      }
    }
    const items = browserItems
      .slice()
      .sort((a, b) => String((b && b.updatedAt) || '').localeCompare(String((a && a.updatedAt) || '')));
    if (isCurrentScope(scopeUid)) {
      savedCountEl.textContent = String(items.length);
    }
    return items;
  }

  async function collectAllPacksForBackup() {
    const scopeUid = getActiveUid();
    const browserItems = readBrowserSavedPacks(scopeUid);
    if (storageMode !== 'local-server' || scopeUid) {
      return browserItems;
    }
    const byId = new Map();
    browserItems.forEach((entry) => {
      if (entry && entry.id) byId.set(entry.id, entry);
    });
    try {
      const res = await fetch('./api/submissions', { cache: 'no-store' });
      if (res.ok) {
        const payload = await res.json();
        const serverItems = Array.isArray(payload.items) ? payload.items : [];
        for (const item of serverItems) {
          if (!item || !item.id || byId.has(item.id)) continue;
          let fullData = item.data || null;
          if (!fullData) {
            try {
              const detailRes = await fetch(`./api/submissions/${encodeURIComponent(item.id)}`, { cache: 'no-store' });
              const detailJson = await detailRes.json();
              if (detailRes.ok && detailJson && detailJson.ok) fullData = detailJson.data;
            } catch (_) {
              // Ignore detail error
            }
          }
          if (fullData) {
            byId.set(item.id, buildSummaryRecordFromCandidate({ ...item, data: fullData }, item.id, item.title || fullData.title));
          }
        }
      }
    } catch (_) {
      // Fall back cleanly to localStorage only
    }
    return Array.from(byId.values());
  }

  async function exportAllPacksBackup() {
    try {
      const packs = await collectAllPacksForBackup();
      const now = new Date();
      const backupPayload = buildAllPacksBackupPayload(packs, now);
      const filename = `story-builder-backup-${getBackupDateStamp(now)}.json`;
      const blob = new Blob([JSON.stringify(backupPayload, null, 2) + '\n'], { type: 'application/json' });
      triggerBlobDownload(blob, filename);
      const msg = packs.length
        ? `Exported ${packs.length} saved pack${packs.length === 1 ? '' : 's'} to ${filename}.`
        : `Exported empty backup file (${filename}). Save a pack anytime to include drafts.`;
      showSavedBackupStatus('success', msg);
      showBanner('success', msg);
    } catch (err) {
      const msg = `Could not export backup: ${err.message}`;
      showSavedBackupStatus('error', msg);
      showBanner('error', msg);
    }
  }

  async function handleImportBackupFile(file) {
    if (!file) return;
    const text = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read backup file'));
      reader.readAsText(file);
    });
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (_) {
      throw new Error('Invalid JSON syntax in selected backup file.');
    }
    const targetUid = getActiveUid();
    const existing = readBrowserSavedPacks(targetUid);
    const { merged, importedItems, addedCount, renamedCount, skippedCount, invalidCount } = mergeImportedBackup(existing, parsed);
    if (!isCurrentScope(targetUid)) return;
    writeBrowserSavedPacks(merged, targetUid);
    await openSavedModal({ preserveStatus: true });
    if (importedItems.length && targetUid) {
      syncMultiplePacksToCloudInBackground(importedItems, targetUid);
    }

    const details = [];
    if (renamedCount) details.push(`${renamedCount} renamed to avoid conflict`);
    if (skippedCount) details.push(`${skippedCount} duplicate${skippedCount === 1 ? '' : 's'} skipped`);
    if (invalidCount) details.push(`${invalidCount} invalid entr${invalidCount === 1 ? 'y' : 'ies'} ignored`);
    const summaryMsg = addedCount > 0
      ? `Imported ${addedCount} pack${addedCount === 1 ? '' : 's'} into Saved packs${details.length ? ` (${details.join(', ')})` : ''}.`
      : `No new packs imported${details.length ? ` (${details.join(', ')})` : ' (backup contained 0 packs)'}.`;

    showSavedBackupStatus('success', summaryMsg);
    showBanner('success', summaryMsg);
  }

  async function saveLocally() {
    readScalarsFromForm();
    enforceDurationAndClipPlan(false);
    syncFormFromState();
    clearBanner();

    const targetUid = getActiveUid();
    if (storageMode === 'local-server' && !targetUid) {
      try {
        const res = await fetch('./api/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state)
        });
        const result = await res.json();
        if (!res.ok || !result.ok) {
          throw new Error(result.error || 'Failed to save locally');
        }
        if (!isCurrentScope(targetUid)) return;
        state.id = result.id;
        state.createdAt = result.data.createdAt;
        state.updatedAt = result.data.updatedAt;
        state.isFinished = true;
        clearStoredDrafts(targetUid);
        updateSaveIndicator(`Saved locally (${result.id})`, true);
        showBanner('success', `Saved locally to ${result.files.json} and ${result.files.pdf}. You can reload it anytime from Saved packs.`);
        await refreshSavedCount();
        return;
      } catch (err) {
        if (!String(err && err.message || '').includes('Failed to fetch')) {
          showBanner('error', `Save failed: ${err.message}`);
          return;
        }
        storageMode = 'browser';
      }
    }

    try {
      const saved = upsertBrowserSavedPack(state, targetUid);
      state.id = saved.id;
      state.createdAt = saved.createdAt;
      state.updatedAt = saved.updatedAt;
      state.isFinished = true;
      clearStoredDrafts(targetUid);
      syncPackToCloudInBackground(saved, targetUid);
      updateSaveIndicator(targetUid ? `Saved to account (${saved.id})` : `Saved in browser (${saved.id})`, true);
      showBanner('success', targetUid ? 'Saved to your account and synced to cloud.' : 'Saved privately in your browser (Saved packs). Reload anytime or download PDF, Pack (.zip), or JSON.');
      await refreshSavedCount();
    } catch (err) {
      showBanner('error', `Browser save failed: ${err.message}`);
    }
  }

  async function downloadPdf() {
    readScalarsFromForm();
    enforceDurationAndClipPlan(false);
    syncFormFromState();
    clearBanner();

    const targetUid = getActiveUid();
    if (storageMode === 'local-server' && !targetUid) {
      try {
        const res = await fetch('./api/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(state)
        });
        if (!res.ok) {
          let message = 'Failed to generate PDF';
          try {
            const errJson = await res.json();
            if (errJson.error) message = errJson.error;
          } catch (_) {}
          throw new Error(message);
        }

        const savedId = res.headers.get('X-Saved-Id');
        const savedPdfPath = res.headers.get('X-Saved-Pdf-Path');
        if (savedId) state.id = savedId;
        state.updatedAt = new Date().toISOString();
        state.isFinished = true;
        clearStoredDrafts();

        const blob = await res.blob();
        const slug = slugify(state.packSlug || state.title || savedId || 'video-pack') || 'video-pack';
        const filename = `${slug}-questionnaire.pdf`;
        triggerBlobDownload(blob, filename);

        updateSaveIndicator(`Saved & downloaded ${filename}`, true);
        showBanner(
          'success',
          `Downloaded ${filename} and saved a local copy at ${savedPdfPath || 'your saved packs'}.`
        );
        await refreshSavedCount();
        return;
      } catch (err) {
        if (!String(err && err.message || '').includes('Failed to fetch')) {
          showBanner('error', `PDF export failed: ${err.message}`);
          return;
        }
        storageMode = 'browser';
      }
    }

    try {
      if (!pdfClient || typeof pdfClient.generateQuestionnairePdfBytes !== 'function') {
        throw new Error('Client PDF engine unavailable');
      }
      const saved = upsertBrowserSavedPack(state, targetUid);
      state.id = saved.id;
      state.createdAt = saved.createdAt;
      state.updatedAt = saved.updatedAt;
      state.isFinished = true;
      clearStoredDrafts(targetUid);
      syncPackToCloudInBackground(saved, targetUid);

      const pdfBytes = pdfClient.generateQuestionnairePdfBytes(state);
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const slug = slugify(state.packSlug || state.title || saved.id || 'video-pack') || 'video-pack';
      const filename = `${slug}-questionnaire.pdf`;
      triggerBlobDownload(blob, filename);

      updateSaveIndicator(`Downloaded ${filename}`, true);
      showBanner('success', `Downloaded ${filename} and saved a copy in your browser Saved packs.`);
      await refreshSavedCount();
    } catch (err) {
      showBanner('error', `PDF export failed: ${err.message}`);
    }
  }

  function downloadPackZipForData(targetData) {
    if (!packExporter || typeof packExporter.createPackZipBytes !== 'function') {
      showBanner('error', 'Pack ZIP exporter unavailable.');
      return;
    }
    try {
      const result = packExporter.createPackZipBytes(targetData);
      const blob = new Blob([result.bytes], { type: 'application/zip' });
      triggerBlobDownload(blob, result.filename);
      showBanner('success', `Downloaded ${result.filename} (${result.fileCount} files: README, cast, locations, scenes, shots.csv, and questionnaire.json).`);
    } catch (err) {
      showBanner('error', `Pack ZIP export failed: ${err.message}`);
    }
  }

  function downloadPackZip() {
    readScalarsFromForm();
    enforceDurationAndClipPlan(false);
    syncFormFromState();
    clearBanner();
    downloadPackZipForData(state);
  }

  function exportJsonFile() {
    readScalarsFromForm();
    enforceDurationAndClipPlan(false);
    syncFormFromState();
    const slug = slugify(state.packSlug || state.title || 'video-pack') || 'video-pack';
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    triggerBlobDownload(blob, `${slug}-questionnaire.json`);
    showBanner('success', `Exported ${slug}-questionnaire.json.`);
  }

  let lockedModalScrollY = 0;

  function lockModalScroll() {
    const docEl = document.documentElement;
    if (docEl && docEl.classList && docEl.classList.contains('modal-open')) return;
    lockedModalScrollY = typeof window !== 'undefined' ? (window.scrollY || 0) : 0;
    const gap = Math.max(0, (window.innerWidth || 0) - ((docEl && docEl.clientWidth) || 0));
    if (docEl && docEl.style && typeof docEl.style.setProperty === 'function') {
      docEl.style.setProperty('--scrollbar-comp', `${gap}px`);
      docEl.style.setProperty('--locked-scroll-y', `${lockedModalScrollY}px`);
    }
    if (docEl && docEl.classList) docEl.classList.add('modal-open');
    if (document.body && document.body.classList) document.body.classList.add('modal-open');
    stopSmoothScroll();
  }

  function unlockModalScroll() {
    const docEl = document.documentElement;
    const wasLocked = Boolean(docEl && docEl.classList && docEl.classList.contains('modal-open'));
    if (docEl && docEl.classList) docEl.classList.remove('modal-open');
    if (document.body && document.body.classList) document.body.classList.remove('modal-open');
    if (docEl && docEl.style && typeof docEl.style.setProperty === 'function') {
      docEl.style.setProperty('--scrollbar-comp', '0px');
      docEl.style.setProperty('--locked-scroll-y', '0px');
    }
    if (wasLocked && typeof window.scrollTo === 'function') {
      if (document.body) void document.body.offsetHeight;
      window.scrollTo({ top: lockedModalScrollY, behavior: 'instant' });
    }
    lockedModalScrollY = 0;
    syncSmoothScrollState();
  }

  async function openSavedModal(opts) {
    const options = opts && typeof opts === 'object' ? opts : {};
    if (!options.preserveStatus) {
      showSavedBackupStatus('', '');
    }
    lockModalScroll();
    savedModal.hidden = false;
    savedModal.setAttribute('aria-hidden', 'false');
    savedListEl.innerHTML = '<p class="modal-subtitle">Loading saved questionnaires...</p>';

    const items = await refreshSavedCount();
    savedListEl.innerHTML = '';

    if (!items || !items.length) {
      const empty = document.createElement('p');
      empty.className = 'modal-subtitle';
      empty.textContent = 'No saved packs yet. Click "Save locally" or "Download PDF" to store one.';
      savedListEl.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'saved-row';

      const info = document.createElement('div');
      info.className = 'saved-info';
      const title = document.createElement('h3');
      title.textContent = item.title || item.id;
      const meta = document.createElement('div');
      meta.className = 'saved-meta';
      const dateStr = item.updatedAt ? new Date(item.updatedAt).toLocaleString() : 'Saved';
      const platformText = item.platforms && item.platforms.length ? item.platforms.join(', ') : 'No platforms';
      meta.textContent = `${platformText} | ${item.primaryAspectRatio || 'Unspecified ratio'} | ${dateStr}`;
      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'saved-actions';

      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn-primary';
      loadBtn.textContent = 'Load';
      loadBtn.addEventListener('click', async () => {
        try {
          let loadedData = item.data || null;
          if (storageMode === 'local-server' && item._storage !== 'browser' && !loadedData) {
            const res = await fetch(`./api/submissions/${encodeURIComponent(item.id)}`, { cache: 'no-store' });
            const payload = await res.json();
            if (!res.ok || !payload.ok) throw new Error(payload.error || 'Load failed');
            loadedData = payload.data;
          }
          if (!loadedData) throw new Error('Saved pack data missing');
          state = normalizeState(loadedData);
          state.isFinished = true;
          slugEditedManually = Boolean(state.packSlug);
          clearStoredDrafts();
          syncFormFromState();
          closeSavedModal();
          updateSaveIndicator(`Loaded ${item.id}`, true);
          showBanner('success', `Loaded saved questionnaire "${state.title || item.id}" for editing.`);
        } catch (err) {
          showBanner('error', `Could not load saved pack: ${err.message}`);
        }
      });

      const pdfBtn = document.createElement('button');
      pdfBtn.type = 'button';
      pdfBtn.className = 'btn-secondary';
      pdfBtn.textContent = 'PDF';
      pdfBtn.addEventListener('click', async () => {
        try {
          if (storageMode === 'local-server' && item._storage !== 'browser') {
            const res = await fetch(`./api/submissions/${encodeURIComponent(item.id)}/pdf`);
            if (!res.ok) throw new Error('PDF download failed');
            const blob = await res.blob();
            triggerBlobDownload(blob, `${item.id}-questionnaire.pdf`);
            return;
          }
          if (!pdfClient || !item.data) throw new Error('Saved pack PDF unavailable');
          const bytes = pdfClient.generateQuestionnairePdfBytes(item.data);
          triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), `${item.id}-questionnaire.pdf`);
        } catch (err) {
          showBanner('error', `Could not export PDF: ${err.message}`);
        }
      });

      const zipBtn = document.createElement('button');
      zipBtn.type = 'button';
      zipBtn.className = 'btn-secondary';
      zipBtn.textContent = 'ZIP';
      zipBtn.addEventListener('click', async () => {
        try {
          let targetData = item.data || null;
          if (storageMode === 'local-server' && item._storage !== 'browser' && !targetData) {
            const res = await fetch(`./api/submissions/${encodeURIComponent(item.id)}`, { cache: 'no-store' });
            const payload = await res.json();
            if (res.ok && payload.ok) targetData = payload.data;
          }
          if (!targetData) throw new Error('Saved pack data unavailable');
          downloadPackZipForData(targetData);
        } catch (err) {
          showBanner('error', `Could not export Pack (.zip): ${err.message}`);
        }
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-danger-ghost';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', async () => {
        const targetUid = getActiveUid();
        try {
          if (storageMode === 'local-server' && !targetUid && item._storage !== 'browser') {
            const res = await fetch(`./api/submissions/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Delete failed');
          } else {
            deleteBrowserSavedPack(item.id, targetUid);
          }
          deletePackFromCloudInBackground(item.id, targetUid);
          if (state.id === item.id) state.id = null;
          await openSavedModal({ preserveStatus: true });
        } catch (err) {
          showBanner('error', `Delete failed: ${err.message}`);
        }
      });

      actions.appendChild(loadBtn);
      actions.appendChild(pdfBtn);
      actions.appendChild(zipBtn);
      actions.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(actions);
      savedListEl.appendChild(row);
    });
  }

  function closeSavedModal() {
    savedModal.hidden = true;
    savedModal.setAttribute('aria-hidden', 'true');
    unlockModalScroll();
  }

  // Event bindings: Step 1 presets & AI UGC Ad Producer intake
  document.getElementById('ugcProductPresetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.ugcProduct = btn.dataset.ugcProduct || '';
    const el = document.getElementById('ugcProduct');
    if (el) {
      el.value = state.ugcProduct;
      el.focus();
    }
    syncFormFromState();
    handleStateChanged(false, 1);
  });

  document.getElementById('ugcAudiencePresetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.ugcAudience = btn.dataset.ugcAudience || '';
    const el = document.getElementById('ugcAudience');
    if (el) el.value = state.ugcAudience;
    syncFormFromState();
    handleStateChanged(false, 1);
  });

  document.getElementById('ugcProblemPresetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.ugcProblemMoment = btn.dataset.ugcProblem || '';
    const el = document.getElementById('ugcProblemMoment');
    if (el) el.value = state.ugcProblemMoment;
    syncFormFromState();
    handleStateChanged(false, 1);
  });

  document.getElementById('ugcVisualSourceGrid').addEventListener('change', (e) => {
    const radio = e.target.closest('input[name="ugcVisualSource"]');
    if (!radio) return;
    state.ugcVisualSource = radio.value;
    if (radio.value === 'Custom visual source') {
      const notes = document.getElementById('ugcVisualNotes');
      if (notes) notes.focus();
    }
    syncUgcUi();
    handleStateChanged(false, 1);
  });

  document.getElementById('editUgcIntakeBtn').addEventListener('click', () => {
    if (viewMode === 'wizard') {
      setCurrentStep(1);
    }
    const target = document.getElementById('ugcIntakePanel');
    if (target && !target.hidden) {
      smoothScrollToElement(target);
    }
    const prod = document.getElementById('ugcProduct');
    if (prod) prod.focus();
  });

  document.getElementById('seriesPresetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.seriesName = btn.dataset.series || '';
    document.getElementById('seriesName').value = state.seriesName;
    syncFormFromState();
    handleStateChanged(false, 1);
  });

  document.getElementById('episodePresetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.episodeLabel = btn.dataset.episode || '';
    document.getElementById('episodeLabel').value = state.episodeLabel;
    syncFormFromState();
    handleStateChanged(false, 1);
  });

  document.getElementById('continuityPresetChips').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    toggleTextLine('continuityNotes', cb.value, cb.checked);
    handleStateChanged(false, 1);
  });

  // Event bindings: Step 2 bundles & formatting presets
  document.getElementById('platformBundleGrid').addEventListener('change', (e) => {
    const radio = e.target.closest('input[name="platformBundle"]');
    if (!radio) return;
    state.platformBundle = radio.value;
    const bundle = PLATFORM_BUNDLES[radio.value];
    if (bundle) {
      state.platforms = [...bundle.platforms];
      state.placements = [...bundle.placements];
      state.primaryAspectRatio = bundle.primaryAspectRatio;
      state.secondaryAspectRatio = bundle.secondaryAspectRatio;
      syncFormFromState();
    }
    handleStateChanged(false, 2);
  });

  document.getElementById('formatPresetChips').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    toggleTextLine('platformFormattingNotes', cb.value, cb.checked);
    handleStateChanged(false, 2);
  });

  // Event bindings: Step 3 length & pacing presets
  document.getElementById('lengthPresetGrid').addEventListener('change', (e) => {
    const radio = e.target.closest('input[name="lengthPreset"]');
    if (!radio) return;
    state.lengthPreset = radio.value;
    const preset = LENGTH_PRESETS[radio.value];
    if (preset) {
      state.mainLength = preset.mainLength;
      state.targetDurationSeconds = preset.targetDurationSeconds;
      state.shortLength = preset.shortLength;
      state.sceneCount = preset.sceneCount;
      state.shotCount = preset.shotCount;
      shotCountManual = false;
      enforceDurationAndClipPlan(true);
      syncFormFromState();
    }
    handleStateChanged(false, 3);
  });

  const maxClipPresetGrid = document.getElementById('maxClipPresetGrid');
  if (maxClipPresetGrid) {
    maxClipPresetGrid.addEventListener('change', (e) => {
      const radio = e.target.closest('input[name="maxClipPreset"]');
      if (!radio) return;
      state.maxClipPreset = radio.value;
      if (radio.value === 'omni-15') {
        state.maxClipSeconds = 15;
      } else if (radio.value === 'veo-8') {
        state.maxClipSeconds = 8;
      } else {
        const maxEl = document.getElementById('maxClipSeconds');
        if (maxEl) maxEl.focus();
      }
      enforceDurationAndClipPlan(false);
      syncFormFromState();
      handleStateChanged(false, 3);
    });
  }

  const maxClipSecondsInput = document.getElementById('maxClipSeconds');
  if (maxClipSecondsInput) {
    maxClipSecondsInput.addEventListener('input', (e) => {
      const rawNum = Math.round(Number(e.target.value));
      if (!Number.isFinite(rawNum) || rawNum < 2) {
        updateClipMathSummary();
        return;
      }
      state.maxClipSeconds = gen ? gen.clampMaxClipSeconds(rawNum) : Math.max(2, Math.min(60, rawNum));
      state.maxClipPreset = state.maxClipSeconds === 15 ? 'omni-15' : (state.maxClipSeconds === 8 ? 'veo-8' : 'custom');
      form.querySelectorAll('input[name="maxClipPreset"]').forEach((r) => {
        r.checked = r.value === state.maxClipPreset;
      });
      enforceDurationAndClipPlan(false);
      updateClipMathSummary();
    });
  }

  const mainLengthInput = document.getElementById('mainLength');
  if (mainLengthInput) {
    mainLengthInput.addEventListener('input', (e) => {
      const val = e.target.value;
      state.mainLength = val;
      const normalizedVal = String(val || '').trim().toLowerCase();
      const matchingEntry = Object.entries(LENGTH_PRESETS).find(([key, p]) => !LEGACY_LENGTH_KEY_MAP[key] && p.mainLength.toLowerCase() === normalizedVal);
      if (matchingEntry) {
        state.lengthPreset = matchingEntry[0];
      } else {
        state.lengthPreset = 'custom';
      }
      form.querySelectorAll('input[name="lengthPreset"]').forEach((r) => {
        r.checked = r.value === state.lengthPreset;
      });
      if (normalizedVal) {
        enforceDurationAndClipPlan(!shotCountManual);
      }
      updateClipMathSummary();
    });
  }

  const sceneCountInput = document.getElementById('sceneCount');
  if (sceneCountInput) {
    sceneCountInput.addEventListener('input', (e) => {
      state.sceneCount = e.target.value;
      enforceDurationAndClipPlan(false);
      updateClipMathSummary();
    });
  }

  const shotCountInput = document.getElementById('shotCount');
  if (shotCountInput) {
    shotCountInput.addEventListener('input', (e) => {
      shotCountManual = true;
      state.shotCount = e.target.value;
      updateClipMathSummary();
    });
    shotCountInput.addEventListener('change', (e) => {
      state.shotCount = e.target.value;
      enforceDurationAndClipPlan(false);
      updateClipMathSummary();
    });
  }

  document.getElementById('pacingPresetChips').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    toggleTextLine('pacingNotes', cb.value, cb.checked);
    enforceDurationAndClipPlan(true);
    updateClipMathSummary();
    handleStateChanged(false, 3);
  });

  // Event bindings: Step 4 auto-generate & hook style
  document.getElementById('autoGenerateBtn').addEventListener('click', () => {
    state.outlineMode = 'auto';
    applyAutoOutline(false);
    showBanner('success', 'Generated structured scene-by-scene outline matching your target duration, scene count, and max clip ceiling. Customize any field below before exporting.');
  });

  document.querySelectorAll('input[name="outlineMode"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      state.outlineMode = radio.value;
      if (radio.value === 'auto' && !String(state.outlineNotes || '').trim() && (String(state.roughIdea || '').trim() || String(state.coreConcept || '').trim() || String(state.customTopicPillar || '').trim())) {
        applyAutoOutline(false);
      } else {
        handleStateChanged(false, 4);
      }
    });
  });

  document.querySelectorAll('input[name="hookStyle"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      state.hookStyle = radio.value;
      if (radio.value === 'Custom hook style') {
        document.getElementById('customHookStyle').focus();
      } else if (state.outlineMode === 'auto' && state.title.trim()) {
        applyAutoOutline(false);
      } else {
        handleStateChanged(false, 4);
      }
    });
  });

  // Event bindings: Step 5 style, voice, guardrails, branding, compliance
  document.getElementById('channelGuardrailGrid').addEventListener('change', (e) => {
    const cb = e.target.closest('input[name="channelGuardrails"]');
    if (!cb) return;
    channelGuardrailsManual = true;

    if (cb.value === 'None / Custom Only') {
      if (cb.checked) {
        state.channelGuardrails = ['None / Custom Only'];
        syncChannelGuardrailCheckboxes();
        document.getElementById('customRules').focus();
      } else {
        state.channelGuardrails = ['None / Custom Only'];
        syncChannelGuardrailCheckboxes();
      }
    } else {
      const selected = Array.from(form.querySelectorAll('input[name="channelGuardrails"]:checked'))
        .map((el) => el.value)
        .filter((val) => val !== 'None / Custom Only');
      state.channelGuardrails = selected.length ? selected : ['None / Custom Only'];
      syncChannelGuardrailCheckboxes();
    }

    checkCastGuardrails();
    handleStateChanged(false, 5);
  });

  // Event bindings: Step 6 Voice & delivery presets
  document.getElementById('voicePresetChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.voiceStyle = btn.dataset.voice || '';
    document.getElementById('voiceStyle').value = state.voiceStyle;
    syncFormFromState();
    handleStateChanged(false, 6);
  });

  document.getElementById('voicePaceChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.voicePace = btn.dataset.voicePace || '';
    document.getElementById('voicePace').value = state.voicePace;
    syncFormFromState();
    handleStateChanged(false, 6);
  });

  document.getElementById('voiceEmotionChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.voiceEmotion = btn.dataset.voiceEmotion || '';
    document.getElementById('voiceEmotion').value = state.voiceEmotion;
    syncFormFromState();
    handleStateChanged(false, 6);
  });

  document.getElementById('voiceAccentChips').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    state.voiceAccentNotes = btn.dataset.voiceAccent || '';
    document.getElementById('voiceAccentNotes').value = state.voiceAccentNotes;
    syncFormFromState();
    handleStateChanged(false, 6);
  });

  document.getElementById('voiceDeliveryCueChips').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    toggleTextLine('voiceDeliveryNotes', cb.value, cb.checked);
    handleStateChanged(false, 6);
  });

  const cartoonPresetGrid = document.getElementById('cartoonStylePresetGrid');
  if (cartoonPresetGrid) {
    cartoonPresetGrid.addEventListener('change', (e) => {
      const radio = e.target.closest('input[name="cartoonStylePreset"]');
      if (!radio) return;
      state.cartoonStylePreset = radio.value;
      const preset = gen && gen.CARTOON_STYLE_PRESETS && gen.CARTOON_STYLE_PRESETS[radio.value];
      if (preset && preset.fields) {
        Object.entries(preset.fields).forEach(([k, val]) => {
          state[k] = Array.isArray(val) ? [...val] : val;
        });
        syncFormFromState();
      }
      handleStateChanged(false, 5);
    });
  }

  const referenceFormulaGrid = document.getElementById('referenceFormulaGrid');
  const undoFormulaBtn = document.getElementById('undoFormulaBtn');
  if (referenceFormulaGrid) {
    const formulaDefaultValues = {
      platformFormattingNotes: 'Keep subjects inside 9:16 vertical UI safe margins\nUse clean legible captions for muted Instagram and Facebook autoplay',
      brandingMusicNotes: BRANDING_PRESETS.none,
      pacingNotes: 'Balanced visual rhythm (5-7 sec per shot)'
    };
    const isKnownFormulaValue = (key, val) => {
      if (!gen || !gen.REFERENCE_VIDEO_FORMULAS) return false;
      return Object.values(gen.REFERENCE_VIDEO_FORMULAS).some((f) => f.fields && f.fields[key] === val);
    };

    referenceFormulaGrid.addEventListener('change', (e) => {
      const radio = e.target.closest('input[name="referenceVideoFormula"]');
      if (!radio) return;
      const appendToggle = document.getElementById('formulaAppendToggle');
      const shouldAppend = !appendToggle || appendToggle.checked;
      const formula = gen && gen.REFERENCE_VIDEO_FORMULAS && gen.REFERENCE_VIDEO_FORMULAS[radio.value];

      if (formula && formula.fields) {
        const snapshot = { referenceVideoFormula: state.referenceVideoFormula };
        Object.keys(formula.fields).forEach((k) => {
          snapshot[k] = state[k];
        });
        undoFormulaSnapshot = snapshot;

        state.referenceVideoFormula = radio.value;
        Object.entries(formula.fields).forEach(([k, val]) => {
          const cur = String(state[k] || '').trim();
          if (!cur || cur === formulaDefaultValues[k] || isKnownFormulaValue(k, cur) || !shouldAppend) {
            state[k] = val;
          } else if (!cur.includes(val)) {
            state[k] = `${cur}\n${val}`;
          }
        });
        if (undoFormulaBtn) undoFormulaBtn.hidden = false;
        syncFormFromState();
      } else {
        state.referenceVideoFormula = radio.value || 'none';
        undoFormulaSnapshot = null;
        if (undoFormulaBtn) undoFormulaBtn.hidden = true;
      }
      handleStateChanged(false, 5);
    });
  }
  if (undoFormulaBtn) {
    undoFormulaBtn.addEventListener('click', () => {
      if (!undoFormulaSnapshot) return;
      Object.entries(undoFormulaSnapshot).forEach(([k, val]) => {
        state[k] = val;
      });
      undoFormulaSnapshot = null;
      undoFormulaBtn.hidden = true;
      syncFormFromState();
      handleStateChanged(false, 5);
    });
  }

  document.getElementById('visualPresetChips').addEventListener('change', () => {
    readScalarsFromForm();
    if (state.visualPresets.length) {
      state.visualVarietyPlan = `Visual approach: ${state.visualPresets.join('; ')}.`;
      document.getElementById('visualVarietyPlan').value = state.visualVarietyPlan;
    }
    handleStateChanged(false, 5);
  });

  document.getElementById('brandingPresetGrid').addEventListener('change', (e) => {
    const radio = e.target.closest('input[name="brandingPreset"]');
    if (!radio) return;
    state.brandingPreset = radio.value;
    if (radio.value === 'custom') {
      document.getElementById('brandingMusicNotes').focus();
    } else {
      state.brandingMusicNotes = BRANDING_PRESETS[radio.value] || BRANDING_PRESETS.none;
      document.getElementById('brandingMusicNotes').value = state.brandingMusicNotes;
    }
    handleStateChanged(false, 5);
  });

  document.getElementById('compliancePresetChips').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    toggleTextLine('disclosureNotes', cb.value, cb.checked);
    handleStateChanged(false, 5);
  });

  // Event bindings: Step 7 & 8 quick custom subject/location creation
  function addCustomCastFromInput() {
    const input = document.getElementById('customCastNameInput');
    const name = input.value.trim();
    if (!name) {
      input.focus();
      return;
    }
    if (state.cast.length === 1 && isBlankCast(state.cast[0])) {
      state.cast = [createEmptyCast(name)];
    } else {
      state.cast.push(createEmptyCast(name));
    }
    input.value = '';
    renderCastList();
    checkCastGuardrails();
    handleStateChanged(false, 7);
  }

  function addCustomLocationFromInput() {
    const input = document.getElementById('customLocationNameInput');
    const name = input.value.trim();
    if (!name) {
      input.focus();
      return;
    }
    if (state.locations.length === 1 && isBlankLocation(state.locations[0])) {
      state.locations = [createEmptyLocation(name)];
    } else {
      state.locations.push(createEmptyLocation(name));
    }
    input.value = '';
    renderLocationsList();
    handleStateChanged(false, 8);
  }

  document.getElementById('addCustomCastBtn').addEventListener('click', addCustomCastFromInput);
  document.getElementById('customCastNameInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomCastFromInput();
    }
  });

  document.getElementById('addCustomLocationBtn').addEventListener('click', addCustomLocationFromInput);
  document.getElementById('customLocationNameInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomLocationFromInput();
    }
  });

  function bindSingleChipGroup(containerId, dataKey, stateKey, inputId, stepNum) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-chip');
      if (!btn) return;
      state[stateKey] = btn.dataset[dataKey] || '';
      const input = document.getElementById(inputId);
      if (input) input.value = state[stateKey];
      syncFormFromState();
      handleStateChanged(false, stepNum);
    });
  }

  function bindToggleChipGroup(containerId, fieldKey, stepNum) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.addEventListener('change', (e) => {
      const cb = e.target.closest('input[type="checkbox"]');
      if (!cb) return;
      toggleTextLine(fieldKey, cb.value, cb.checked);
      handleStateChanged(false, stepNum);
    });
  }

  bindToggleChipGroup('captionTimingChips', 'captionTimingNotes', 2);
  bindToggleChipGroup('shotFramingRuleChips', 'shotFramingRules', 3);
  bindSingleChipGroup('visualMediumChips', 'visualMedium', 'visualMedium', 'visualMedium', 5);
  bindSingleChipGroup('sfxMusicBalanceChips', 'sfxBalance', 'sfxMusicBalance', 'sfxMusicBalance', 5);
  bindSingleChipGroup('charRefLockChips', 'charLock', 'characterRefLock', 'characterRefLock', 7);
  bindToggleChipGroup('recurringContinuityChips', 'recurringContinuityNotes', 8);

  // Event bindings: Step 9 Camera movement library & one-move-per-shot rule
  function renderCameraLibrary() {
    if (!cameraCategoryFilters || !cameraPresetGrid || !gen || !Array.isArray(gen.CAMERA_MOVEMENTS)) return;
    const movements = gen.CAMERA_MOVEMENTS;
    const categories = ['All', ...(Array.isArray(gen.CAMERA_MOVEMENT_CATEGORIES) ? gen.CAMERA_MOVEMENT_CATEGORIES : [])];
    const selectedIds = Array.isArray(state.selectedCameraMovements) ? state.selectedCameraMovements : [];

    cameraCategoryFilters.innerHTML = '';
    categories.forEach((cat) => {
      const count = cat === 'All' ? movements.length : movements.filter((m) => m.category === cat).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-chip${activeCameraCategory === cat ? ' is-selected' : ''}`;
      btn.textContent = `${cat} (${count})`;
      btn.addEventListener('click', () => {
        activeCameraCategory = cat;
        renderCameraLibrary();
      });
      cameraCategoryFilters.appendChild(btn);
    });

    const q = cameraSearchQuery.trim().toLowerCase();
    const visible = movements.filter((m) => {
      if (activeCameraCategory !== 'All' && m.category !== activeCameraCategory) return false;
      if (!q) return true;
      return `${m.name} ${m.category} ${m.movement} ${m.speed} ${m.framing} ${m.endState}`.toLowerCase().includes(q);
    });

    cameraPresetGrid.innerHTML = '';
    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'field-hint';
      empty.textContent = 'No camera movements match that filter.';
      cameraPresetGrid.appendChild(empty);
      return;
    }

    visible.forEach((preset) => {
      const isSelected = selectedIds.includes(preset.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `camera-preset-card${isSelected ? ' is-selected' : ''}`;
      card.dataset.cameraId = preset.id;
      card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

      const head = document.createElement('div');
      head.className = 'camera-preset-head';
      const nameEl = document.createElement('span');
      nameEl.className = 'camera-preset-name';
      nameEl.textContent = preset.name;
      const badgeEl = document.createElement('span');
      badgeEl.className = 'camera-preset-badge';
      badgeEl.textContent = preset.category;
      head.appendChild(nameEl);
      head.appendChild(badgeEl);

      const specs = document.createElement('div');
      specs.className = 'camera-preset-specs';
      [
        ['Movement', preset.movement],
        ['Speed', preset.speed],
        ['Framing', preset.framing],
        ['End', preset.endState]
      ].forEach(([label, val], idx) => {
        if (idx > 0) specs.appendChild(document.createTextNode(' '));
        const strong = document.createElement('strong');
        strong.textContent = `${label}: `;
        specs.appendChild(strong);
        specs.appendChild(document.createTextNode(val));
      });

      card.appendChild(head);
      card.appendChild(specs);
      card.addEventListener('click', () => {
        const current = Array.isArray(state.selectedCameraMovements) ? [...state.selectedCameraMovements] : [];
        const exists = current.includes(preset.id);
        state.selectedCameraMovements = exists
          ? current.filter((id) => id !== preset.id)
          : [...current, preset.id];
        const presetLine = gen.formatCameraPresetLine(preset);
        toggleTextLine('cameraMovementNotes', presetLine, !exists);
        renderCameraLibrary();
        handleStateChanged(false, 9);
      });
      cameraPresetGrid.appendChild(card);
    });
  }

  if (cameraSearchInput) {
    cameraSearchInput.addEventListener('input', (e) => {
      cameraSearchQuery = e.target.value || '';
      renderCameraLibrary();
    });
  }

  // Event bindings: Step 9 Flow & QA presets
  document.getElementById('flowPresetChips').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    toggleTextLine('flowNotes', cb.value, cb.checked);
    handleStateChanged(false, 9);
  });

  // Event bindings: Step 9 Regenerate button with undo
  document.getElementById('regenerateReviewBtn').addEventListener('click', () => {
    readScalarsFromForm();
    undoRegenSnapshot = JSON.parse(JSON.stringify(state));
    state.outlineMode = 'auto';
    applyAutoOutline(true);
    showBanner(
      'success',
      `Generated fresh outline variation #${state.variationIndex + 1}. Every field remains editable before downloading your PDF.`,
      {
        label: 'Undo regenerate',
        onClick: () => {
          if (!undoRegenSnapshot) return;
          state = normalizeState(undoRegenSnapshot);
          undoRegenSnapshot = null;
          syncFormFromState();
          persistLocalDraft();
          showBanner('success', 'Restored your previous outline version.');
        }
      }
    );
  });

  // Core form & layout bindings
  form.addEventListener('submit', (e) => {
    e.preventDefault();
  });

  document.getElementById('roughIdea').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('autoGenerateBtn').click();
    }
  });

  document.getElementById('packSlug').addEventListener('input', (e) => {
    slugEditedManually = Boolean(e.target.value.trim());
  });

  form.addEventListener('input', (e) => {
    if (
      e.target.closest('#castList')
      || e.target.closest('#locationsList')
      || e.target.id === 'customCastNameInput'
      || e.target.id === 'customLocationNameInput'
      || e.target.id === 'cameraSearchInput'
      || e.target.closest('#referenceFormulaGrid')
      || e.target.id === 'formulaAppendToggle'
    ) {
      return;
    }
    const panel = e.target.closest('.step-panel');
    const stepNum = panel ? Number(panel.dataset.step) : null;
    handleStateChanged(true, stepNum);
  });

  form.addEventListener('change', (e) => {
    if (
      e.target.closest('#castList')
      || e.target.closest('#locationsList')
      || e.target.closest('#continuityPresetChips')
      || e.target.closest('#platformBundleGrid')
      || e.target.closest('#formatPresetChips')
      || e.target.closest('#captionTimingChips')
      || e.target.closest('#lengthPresetGrid')
      || e.target.closest('#maxClipPresetGrid')
      || e.target.closest('#pacingPresetChips')
      || e.target.closest('#shotFramingRuleChips')
      || e.target.closest('#topicPillarGrid')
      || e.target.closest('#channelGuardrailGrid')
      || e.target.closest('#cartoonStylePresetGrid')
      || e.target.closest('#referenceFormulaGrid')
      || e.target.id === 'formulaAppendToggle'
      || e.target.closest('#visualPresetChips')
      || e.target.closest('#brandingPresetGrid')
      || e.target.closest('#compliancePresetChips')
      || e.target.closest('#voiceDeliveryCueChips')
      || e.target.closest('#recurringContinuityChips')
      || e.target.closest('#flowPresetChips')
    ) {
      return;
    }
    if (e.target.name === 'projectType') {
      const activeUgc = e.target.value === 'AI UGC Ad Producer';
      state.ugcMode = activeUgc;
      if (!channelGuardrailsManual) {
        state.channelGuardrails = activeUgc ? ['Product / UGC Ad'] : suggestGuardrailsForPillar(state.topicPillar);
        syncChannelGuardrailCheckboxes();
      }
      if (e.target.value === 'Custom / Freeform') {
        const customPt = document.getElementById('customProjectType');
        if (customPt) customPt.focus();
      }
      syncUgcUi();
      renderSuggestedTopics();
      checkCastGuardrails();
    }
    if (e.target.id === 'customRules') checkCastGuardrails();
    if (e.target.name === 'platforms' || e.target.name === 'placements') {
      state.platformBundle = 'custom';
      const customRadio = form.querySelector('input[name="platformBundle"][value="custom"]');
      if (customRadio) customRadio.checked = true;
      if (e.target.name === 'platforms') {
        if (e.target.value === 'TikTok') {
          const tikTokPlacement = form.querySelector('input[name="placements"][value="TikTok (9:16)"]');
          if (tikTokPlacement) tikTokPlacement.checked = e.target.checked;
        }
        const checkedPlatforms = Array.from(form.querySelectorAll('input[name="platforms"]:checked')).map((el) => el.value);
        const primaryEl = document.getElementById('primaryAspectRatio');
        const secondaryEl = document.getElementById('secondaryAspectRatio');
        if (checkedPlatforms.includes('TikTok') && primaryEl) {
          if (checkedPlatforms.length === 1) {
            primaryEl.value = '9:16 (Vertical)';
            if (secondaryEl) secondaryEl.value = 'None (Single ratio only)';
          } else if (primaryEl.value === '16:9 (Widescreen)') {
            primaryEl.value = 'Both 16:9 and 9:16 (Dual-ratio)';
            if (secondaryEl) secondaryEl.value = '9:16 (Shorts, Reels, Stories)';
          }
        }
      }
    }
    const panel = e.target.closest('.step-panel');
    const stepNum = panel ? Number(panel.dataset.step) : null;
    handleStateChanged(true, stepNum);
  });

  document.querySelectorAll('input[name="viewMode"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      viewMode = e.target.value;
      updateLayoutVisibility();
    });
  });

  document.getElementById('addCastBtn').addEventListener('click', () => {
    state.cast.push(createEmptyCast());
    renderCastList();
    handleStateChanged(false, 7);
  });

  document.getElementById('addLocationBtn').addEventListener('click', () => {
    state.locations.push(createEmptyLocation());
    renderLocationsList();
    handleStateChanged(false, 8);
  });

  prevStepBtn.addEventListener('click', () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  });

  nextStepBtn.addEventListener('click', () => {
    if (currentStep === 3) {
      enforceDurationAndClipPlan(false);
      syncFormFromState();
    }
    if (currentStep < STEPS.length) {
      markStepConfirmed(currentStep);
      setCurrentStep(currentStep + 1);
    } else {
      downloadPackZip();
    }
  });

  document.getElementById('saveLocalBtn').addEventListener('click', saveLocally);
  document.getElementById('saveReviewBtn').addEventListener('click', saveLocally);
  document.getElementById('downloadPdfTopBtn').addEventListener('click', downloadPdf);
  document.getElementById('downloadPdfReviewBtn').addEventListener('click', downloadPdf);
  document.getElementById('downloadPackZipTopBtn').addEventListener('click', downloadPackZip);
  document.getElementById('downloadPackZipBtn').addEventListener('click', downloadPackZip);
  document.getElementById('exportJsonBtn').addEventListener('click', exportJsonFile);

  document.getElementById('newDraftBtn').addEventListener('click', () => {
    clearStoredDrafts();
    state = createDefaultState();
    slugEditedManually = false;
    shotCountManual = false;
    channelGuardrailsManual = false;
    activeCameraCategory = 'All';
    cameraSearchQuery = '';
    if (cameraSearchInput) cameraSearchInput.value = '';
    undoRegenSnapshot = null;
    document.querySelectorAll('details.advanced-details, details.item-advanced').forEach((d) => {
      d.open = false;
    });
    syncFormFromState();
    clearBanner();
    updateSaveIndicator('Started blank draft', false);
    setCurrentStep(1);
  });

  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        state = normalizeState(parsed);
        state.isFinished = Boolean(state.id || isDraftFinished(state));
        slugEditedManually = Boolean(state.packSlug);
        syncFormFromState();
        persistLocalDraft();
        showBanner('success', `Imported ${file.name}.`);
        updateSaveIndicator('Imported draft', false);
      } catch (err) {
        showBanner('error', `Could not import JSON: ${err.message}`);
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  document.getElementById('openSavedBtn').addEventListener('click', () => openSavedModal());
  document.getElementById('closeSavedBtn').addEventListener('click', closeSavedModal);
  savedModal.addEventListener('click', (e) => {
    if (e.target === savedModal) closeSavedModal();
  });
  if (typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && savedModal && !savedModal.hidden) {
        e.preventDefault();
        closeSavedModal();
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        syncSmoothScrollState();
      }
    });
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('wheel', (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;

      let pixelDelta = e.deltaY;
      if (e.deltaMode === 1) pixelDelta *= 36;
      else if (e.deltaMode === 2) pixelDelta *= (window.innerHeight || 800) * 0.85;

      // While modal is open, prevent wheel over backdrop or past modal scroll edges from moving background
      if (savedModal && !savedModal.hidden) {
        const dialog = savedModal.querySelector('.modal-dialog');
        const insideDialog = dialog && e.target && typeof dialog.contains === 'function' && dialog.contains(e.target);
        if (!insideDialog) {
          e.preventDefault();
          return;
        }
        if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && e.deltaY !== 0) {
          const canScrollModal = hasScrollableAncestorForDelta(e.target, pixelDelta)
            || (dialog.scrollHeight > dialog.clientHeight + 1
              && ((pixelDelta > 0 && dialog.scrollTop + dialog.clientHeight < dialog.scrollHeight - 1)
                || (pixelDelta < 0 && dialog.scrollTop > 1)));
          if (!canScrollModal) {
            e.preventDefault();
          }
        }
        return;
      }

      if (isSmoothScrollReduced()) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.deltaY === 0) return;

      if (hasScrollableAncestorForDelta(e.target, pixelDelta)) return;

      e.preventDefault();
      if (!smoothScrollState.rafId) {
        smoothScrollState.currentY = window.scrollY || 0;
        smoothScrollState.targetY = smoothScrollState.currentY;
      }
      const maxY = getMaxScrollY();
      smoothScrollState.targetY = Math.max(0, Math.min(maxY, smoothScrollState.targetY + pixelDelta));
      ensureSmoothScrollTick();
    }, { passive: false });

    window.addEventListener('scroll', () => {
      if (!smoothScrollState.rafId) {
        smoothScrollState.currentY = window.scrollY || 0;
        smoothScrollState.targetY = smoothScrollState.currentY;
        smoothScrollState.lastProgrammaticY = smoothScrollState.currentY;
        return;
      }
      const actualY = window.scrollY || 0;
      if (Math.abs(actualY - smoothScrollState.lastProgrammaticY) > 2) {
        syncSmoothScrollState();
      }
    }, { passive: true });
  }

  const exportAllPacksBtn = document.getElementById('exportAllPacksBtn');
  if (exportAllPacksBtn) {
    exportAllPacksBtn.addEventListener('click', exportAllPacksBackup);
  }
  const importBackupBtn = document.getElementById('importBackupBtn');
  const importBackupInput = document.getElementById('importBackupInput');
  if (importBackupBtn && importBackupInput) {
    importBackupBtn.addEventListener('click', () => importBackupInput.click());
    importBackupInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        await handleImportBackupFile(file);
      } catch (err) {
        const msg = `Could not import backup: ${err.message}`;
        showSavedBackupStatus('error', msg);
        showBanner('error', msg);
      } finally {
        e.target.value = '';
      }
    });
  }

  window.StoryBuilderBackup = {
    buildAllPacksBackupPayload,
    mergeImportedBackup,
    mergeCloudAndLocalPacks,
    getPackFingerprint,
    getBackupDateStamp,
    getScopedPacksKey,
    getScopedDraftKey,
    clearUidCachedStorage,
    bindCloudSyncBridge
  };

  async function triggerGoogleSignIn() {
    const api = cloudSyncApi || window.StoryBuilderCloud;
    if (!api || typeof api.signInWithGoogle !== 'function') {
      const unavailableMsg = 'Google Sign-In SDK is still loading or blocked offline. Guest mode remains ready.';
      setCloudSyncFeedback('error', 'Unavailable', unavailableMsg);
      showBanner('error', unavailableMsg);
      return;
    }
    cloudSyncApi = api;
    try {
      setCloudSyncFeedback('syncing', 'Signing in...', 'Opening Google Sign-In...');
      await api.signInWithGoogle();
    } catch (err) {
      const code = String((err && err.code) || '');
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setCloudSyncFeedback('', 'Local only', 'Sign-in cancelled. Continuing with browser Saved packs.');
      } else {
        const errMsg = `Google Sign-In failed (${err && err.message ? err.message : 'check popup/network settings'}).`;
        setCloudSyncFeedback('error', 'Sign-in error', errMsg);
        showBanner('error', errMsg);
      }
    }
  }

  ['googleSignInBtn', 'navGoogleSignInBtn', 'bannerGoogleSignInBtn'].forEach((btnId) => {
    const btn = document.getElementById(btnId);
    if (btn) btn.addEventListener('click', triggerGoogleSignIn);
  });

  const navAccountPill = document.getElementById('navAccountPill');
  if (navAccountPill) {
    navAccountPill.addEventListener('click', () => openSavedModal());
  }

  const dismissGuestBannerBtn = document.getElementById('dismissGuestBannerBtn');
  if (dismissGuestBannerBtn) {
    dismissGuestBannerBtn.addEventListener('click', () => {
      dismissGuestBannerForSession();
      updateCloudAuthUi();
    });
  }

  const googleSignOutBtn = document.getElementById('googleSignOutBtn');
  if (googleSignOutBtn) {
    googleSignOutBtn.addEventListener('click', async () => {
      const api = cloudSyncApi || window.StoryBuilderCloud;
      const prevUid = activeAccountUid || (cloudUser && cloudUser.uid ? String(cloudUser.uid) : null);
      if (!api || typeof api.signOutUser !== 'function') return;
      try {
        await api.signOutUser();
        await handleAccountTransition(null);
        if (prevUid) clearUidCachedStorage(prevUid);
      } catch (err) {
        setCloudSyncFeedback('error', 'Sign-out error', `Could not sign out: ${err && err.message ? err.message : 'error'}`);
      }
    });
  }

  const importGuestDraftsBtn = document.getElementById('importGuestDraftsBtn');
  if (importGuestDraftsBtn) {
    importGuestDraftsBtn.addEventListener('click', async () => {
      const targetUid = getActiveUid();
      if (!targetUid) return;
      const guestPacks = readBrowserSavedPacks(null);
      if (!guestPacks.length) {
        updateCloudAuthUi();
        return;
      }
      const accountPacks = readBrowserSavedPacks(targetUid);
      const { merged, importedItems, addedCount, renamedCount, skippedCount } = mergeImportedBackup(accountPacks, {
        backupFormat: BACKUP_FORMAT_VERSION,
        packs: guestPacks
      });
      if (!isCurrentScope(targetUid)) return;
      writeBrowserSavedPacks(merged, targetUid);
      if (importedItems.length) {
        await syncMultiplePacksToCloudInBackground(importedItems, targetUid);
      }
      if (!isCurrentScope(targetUid)) return;
      updateCloudAuthUi();
      await openSavedModal({ preserveStatus: true });
      const notes = [];
      if (renamedCount) notes.push(`${renamedCount} renamed`);
      if (skippedCount) notes.push(`${skippedCount} duplicate${skippedCount === 1 ? '' : 's'} skipped`);
      const msg = addedCount > 0
        ? `Imported ${addedCount} guest pack${addedCount === 1 ? '' : 's'} into this account${notes.length ? ` (${notes.join(', ')})` : ''}.`
        : `All guest packs already exist in this account (${notes.join(', ')}).`;
      showSavedBackupStatus('success', msg);
      setCloudSyncFeedback('ok', 'Cloud synced', msg);
    });
  }

  if (window.StoryBuilderCloud) {
    bindCloudSyncBridge(window.StoryBuilderCloud);
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('storybuilder:cloud-ready', (e) => {
      bindCloudSyncBridge((e && e.detail) || window.StoryBuilderCloud);
    });
  }
  updateCloudAuthUi();

  // Initialize
  initTheme();
  initTopicPillars();
  initPresetBars();
  migrateLegacyGuestStorageOnce();
  const restored = loadLocalDraft(null);
  if (restored && state.packSlug) slugEditedManually = true;
  syncFormFromState();
  updateLayoutVisibility();
  detectStorageMode().then(() => refreshSavedCount());
  if (restored) {
    updateSaveIndicator(state.id ? `Draft loaded (${state.id})` : 'Browser draft restored', Boolean(state.id));
  }
})();
