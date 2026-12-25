(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.StoryBuilderPackExporter = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Standard IEEE 802.3 CRC-32 lookup table for pure-JS ZIP archive creation
  const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i += 1) {
      let c = i;
      for (let k = 0; k < 8; k += 1) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(String(str));
    }
    if (typeof Buffer !== 'undefined') {
      return new Uint8Array(Buffer.from(String(str), 'utf8'));
    }
    const clean = String(str);
    const out = new Uint8Array(clean.length);
    for (let i = 0; i < clean.length; i += 1) {
      out[i] = clean.charCodeAt(i) & 0xff;
    }
    return out;
  }

  function getDosDateTime(date = new Date()) {
    const year = Math.max(1980, date.getFullYear());
    const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
    return { dosDate, dosTime };
  }

  function createZipBytes(files) {
    const { dosDate, dosTime } = getDosDateTime();
    const localChunks = [];
    const centralChunks = [];
    let localOffset = 0;
    let centralSize = 0;

    for (const entry of files) {
      const nameBytes = encodeUtf8(entry.path.replace(/^\/+/, ''));
      const dataBytes = entry.content instanceof Uint8Array ? entry.content : encodeUtf8(entry.content || '');
      const checksum = crc32(dataBytes);

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true); // Local file header signature
      lv.setUint16(4, 20, true); // Version needed
      lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lv.setUint16(8, 0, true); // Compression method 0 (store)
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, checksum, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true); // Central directory signature
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, checksum, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, localOffset, true);
      centralHeader.set(nameBytes, 46);

      localChunks.push(localHeader, dataBytes);
      localOffset += localHeader.length + dataBytes.length;
      centralChunks.push(centralHeader);
      centralSize += centralHeader.length;
    }

    const endRecord = new Uint8Array(22);
    const ev = new DataView(endRecord.buffer);
    ev.setUint32(0, 0x06054b50, true); // End of central directory signature
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, localOffset, true);
    ev.setUint16(20, 0, true);

    const totalLen = localOffset + centralSize + endRecord.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const c of localChunks) {
      out.set(c, pos);
      pos += c.length;
    }
    for (const c of centralChunks) {
      out.set(c, pos);
      pos += c.length;
    }
    out.set(endRecord, pos);
    return out;
  }

  function safeSlug(input, fallback = 'video-pack') {
    const slug = String(input || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
    return slug || fallback;
  }

  function csvCell(value) {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? String(value) : '';
    }
    const rawStr = String(value === null || value === undefined ? '' : value);
    const flattened = rawStr.replace(/\r?\n/g, ' ');
    const safeStr = (/^[=+\-@\t\r]/.test(rawStr) || /^[=+\-@\t\r]/.test(flattened))
      ? `'${flattened}`
      : flattened;
    if (/[",\r\t]/.test(safeStr)) {
      return `"${safeStr.replace(/"/g, '""')}"`;
    }
    return safeStr;
  }

  function computeAllocations(sceneCount, shotCount, minClipsNeeded = 1) {
    const scenes = Math.max(1, Math.min(30, Number(sceneCount) || 4));
    const shots = Math.max(scenes, minClipsNeeded, Math.min(300, Number(shotCount) || scenes * 3));
    const base = Math.floor(shots / scenes);
    const rem = shots % scenes;
    const allocs = [];
    let cursor = 1;
    for (let i = 0; i < scenes; i += 1) {
      const count = base + (i < rem ? 1 : 0);
      allocs.push({ sceneIndex: i + 1, count, start: cursor, end: cursor + count - 1 });
      cursor += count;
    }
    return { scenes, shots, allocs };
  }

  function approxSeconds(mainLengthText, scenes, shots) {
    const raw = String(mainLengthText || '').trim().toLowerCase();
    if (raw) {
      const colonMatch = raw.match(/^\s*(\d+)\s*:\s*(\d{1,2})(?:\s*:\s*(\d{1,2}))?\s*$/);
      if (colonMatch) {
        if (colonMatch[3] !== undefined) {
          return Math.max(5, Number(colonMatch[1]) * 3600 + Number(colonMatch[2]) * 60 + Number(colonMatch[3]));
        }
        return Math.max(5, Number(colonMatch[1]) * 60 + Number(colonMatch[2]));
      }
      const comboMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|m)\b[\s,]*(\d+(?:\.\d+)?)\s*(?:seconds?|secs?|s)?\b/);
      if (comboMatch) {
        return Math.max(5, Math.round(Number(comboMatch[1]) * 60 + Number(comboMatch[2])));
      }
      const minMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(?:minutes?|mins?|m)\b/);
      if (minMatch) {
        const a = Number(minMatch[1]);
        const b = minMatch[2] ? Number(minMatch[2]) : a;
        return Math.max(10, Math.round(((a + b) / 2) * 60));
      }
      const secMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:-\s*(\d+(?:\.\d+)?))?\s*(?:seconds?|secs?|s)\b/);
      if (secMatch) {
        const a = Number(secMatch[1]);
        const b = secMatch[2] ? Number(secMatch[2]) : a;
        return Math.max(5, Math.round((a + b) / 2));
      }
      const bareMatch = raw.match(/^\s*(\d+(?:\.\d+)?)\s*$/);
      if (bareMatch) {
        return Math.max(5, Math.round(Number(bareMatch[1])));
      }
    }
    return Math.max(15, shots * 5);
  }

  function allocateShotDurations(totalSec, shots) {
    const n = Math.max(1, Number(shots) || 1);
    const target = Math.max(1, Math.round(Number(totalSec) || n * 5));
    if (target >= n) {
      const base = Math.floor(target / n);
      const rem = target % n;
      return Array.from({ length: n }, (_, i) => base + (i < rem ? 1 : 0));
    }
    const perShot = Number((target / n).toFixed(2));
    return Array.from({ length: n }, () => perShot);
  }

  function buildPackFiles(state) {
    const data = state || {};
    const folderSlug = safeSlug(data.packSlug || data.title || 'video-pack');
    const title = String(data.title || '').trim() || 'Untitled Video Project Pack';
    const isUgc = data.projectType === 'AI UGC Ad Producer' || data.ugcMode === true;
    const platforms = [
      ...(Array.isArray(data.platforms) ? data.platforms : []),
      ...(data.customPlatform && String(data.customPlatform).trim() ? [String(data.customPlatform).trim()] : [])
    ];
    const platformText = platforms.length ? platforms.join(', ') : 'YouTube, Instagram, Facebook, TikTok';
    const ratioText = [data.primaryAspectRatio, data.customAspectRatio].filter((v) => String(v || '').trim()).join(' | ') || '16:9 / 9:16';
    const resolutionText = String(data.outputResolution || '').trim() || '1080p';
    const guardrails = Array.isArray(data.channelGuardrails) && data.channelGuardrails.length
      ? data.channelGuardrails.join(', ')
      : 'None / Custom Only';

    const castList = Array.isArray(data.cast) && data.cast.length
      ? data.cast
      : [{ name: 'Lead Subject', subjectType: 'Presenter', appearance: 'Everyday framing', wardrobe: 'Casual', voice: 'Natural tone' }];
    const isMultiChar = castList.length >= 2;
    const locationsList = Array.isArray(data.locations) && data.locations.length
      ? data.locations
      : [{ name: 'Main Location', environment: 'Everyday setting', lighting: 'Natural light', paletteProps: 'Clean background', continuityNotes: 'Keep framing consistent' }];

    const maxClipSec = Math.max(2, Math.min(60, Math.round(Number(data.maxClipSeconds) || 15)));
    const initialScenes = Math.max(1, Math.min(30, Number(data.sceneCount) || 4));
    const initialShots = Math.max(initialScenes, Number(data.shotCount) || initialScenes * 3);
    const totalSec = Number(data.targetDurationSeconds) > 0
      ? Math.round(Number(data.targetDurationSeconds))
      : approxSeconds(data.mainLength, initialScenes, initialShots);
    const minClipCount = Math.max(1, Math.ceil(totalSec / maxClipSec));
    const { scenes, shots, allocs } = computeAllocations(data.sceneCount, data.shotCount, minClipCount);
    const shotDurations = allocateShotDurations(totalSec, shots);
    const minShotSec = Math.min(...shotDurations);
    const maxShotSec = Math.max(...shotDurations);
    const clipRangeLabel = minShotSec === maxShotSec ? `${minShotSec}s/clip` : `${minShotSec}-${maxShotSec}s/clip`;
    const durationCounts = new Map();
    shotDurations.forEach((d) => durationCounts.set(d, (durationCounts.get(d) || 0) + 1));
    const clipBreakdown = `${Array.from(durationCounts.entries()).map(([s, c]) => `${c} x ${s}s`).join(' + ')} = ${Math.round(shotDurations.reduce((a, b) => a + b, 0) * 100) / 100}s`;
    const maxClipModelLabel = maxClipSec === 15
      ? 'Omni Flash 1.2 (15s max)'
      : (maxClipSec === 8 ? 'Veo 3.1 (8s max)' : `Custom (${maxClipSec}s max)`);
    const plannedSumSec = Math.round(shotDurations.reduce((acc, d) => acc + d, 0) * 100) / 100;
    const durationDisplay = String(data.mainLength || '').trim() || `${totalSec} secs`;

    const outlineLines = String(data.outlineNotes || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const deliveryLines = String(data.voiceDeliveryNotes || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const voiceGenderText = String(data.voiceGender || '').trim() || 'Open / Either';
    const voiceToneText = String(data.voiceStyle || '').trim();
    const voicePaceText = String(data.voicePace || '').trim();
    const voiceEmotionText = String(data.voiceEmotion || '').trim();
    const voiceAccentText = String(data.voiceAccentNotes || '').trim();
    const voiceSummaryParts = [
      voiceToneText ? `Tone: ${voiceToneText}` : null,
      voicePaceText ? `Speed: ${voicePaceText}` : null,
      voiceEmotionText ? `Emotion: ${voiceEmotionText}` : null,
      voiceAccentText ? `Vocal: ${voiceAccentText}` : null
    ].filter(Boolean);
    const globalDeliverySummary = voiceSummaryParts.length
      ? voiceSummaryParts.join(' | ')
      : 'Natural conversational delivery';

    function resolveSceneDeliveryCue(sceneIdx) {
      const prefixRe = new RegExp(`^Scene\\s*0?${sceneIdx}\\b[:\\-\\s]*(.+)$`, 'i');
      const matched = deliveryLines.find((line) => prefixRe.test(line));
      if (matched) return matched;
      if (deliveryLines.length) return deliveryLines.join(' ');
      return globalDeliverySummary;
    }

    const defaultVisualGuardrails = [
      'No unrequested on-screen text baked into generated frames',
      'No watermarks, logos, or corner badges',
      'Avoid limb/prop morphing and distortion across motion'
    ];
    const mergedVisualGuardrails = [];
    [
      ...(Array.isArray(data.visualGuardrails) ? data.visualGuardrails : []),
      ...defaultVisualGuardrails
    ].forEach((rule) => {
      const clean = String(rule || '').trim();
      if (clean && !mergedVisualGuardrails.some((r) => r.toLowerCase() === clean.toLowerCase())) {
        mergedVisualGuardrails.push(clean);
      }
    });
    const visualGuardrailText = mergedVisualGuardrails.join(', ');
    const isSeries = data.projectType === 'Continuing series episode' || Boolean(String(data.seriesName || '').trim());
    const scriptLockActive = data.step4SourceMode === 'script' && data.scriptLockVerbatim !== false;
    const SCRIPT_LOCK_LINE = "SCRIPT LOCK: Keep the user's dialogue/narration verbatim — do not rewrite or paraphrase lines.";
    const BAKED_MULTI_TOOL_RULE = 'Generate one scene at a time in your chosen tool (Google Flow, Higgsfield, Kling, Runway, Seedance, etc.) and pause before paid batch runs. Match target aspect ratio and attach references in Ref 1 -> 2 -> 3 order. Skip existing clips in clips/ without altering originals. Edit copies only inside work/, trim before morphing drift, and run full audio/video checks before export.';
    const visualMediumText = String(data.visualMedium || '').trim();
    const visualColorText = String(data.visualColorLighting || '').trim();
    const charRefLockText = String(data.characterRefLock || '').trim();
    const recurringContinuityText = String(data.recurringContinuityNotes || '').trim();
    const captionTimingText = String(data.captionTimingNotes || '').trim()
      || 'Sync spoken lines to concise 2-4 word readable caption chunks and brief title callouts inside safe margins.';
    const shotFramingText = String(data.shotFramingRules || '').trim()
      || 'Use brisk opening cuts (1.5-2.5s), vary shot sizes and camera angles (wide, medium, close-up) across cuts, hold a steady final payoff beat, and trim clip tails early before morphing or motion drift begins.';
    const isVerticalTarget = /9:16|Dual-ratio/i.test(ratioText) || /\b(Instagram|Facebook|TikTok)\b/i.test(platformText);
    const baseFormattingText = String(data.platformFormattingNotes || '').trim();
    const verticalSafetyDefault = isVerticalTarget
      ? 'Keep subjects, eyes, and captions centered inside 9:16 vertical UI safe margins; support muted autoplay clarity.'
      : 'Keep primary subjects cleanly framed inside platform title-safe margins.';
    const formattingText = baseFormattingText
      ? (baseFormattingText.toLowerCase().includes('safe margin') ? baseFormattingText : `${baseFormattingText}\n${verticalSafetyDefault}`)
      : verticalSafetyDefault;
    const disclosureText = String(data.disclosureNotes || '').trim()
      || 'Enable YouTube altered/synthetic content and Meta AI info disclosures where realistic AI visuals or voices are used; keep claims honest and accurate.';
    const sfxBalanceText = String(data.sfxMusicBalance || '').trim();
    const clipAudioModeText = String(data.clipAudioMode || '').trim() || 'With audio (dialogue / ambient SFX)';
    const sceneTransitionText = String(data.sceneTransitionNotes || '').trim();
    const genLib = (typeof window !== 'undefined' && window.StoryBuilderGenerator)
      || (typeof require === 'function' ? (() => { try { return require('./generator.js'); } catch (_) { return null; } })() : null);
    const cartoonPresetObj = genLib && genLib.CARTOON_STYLE_PRESETS && genLib.CARTOON_STYLE_PRESETS[data.cartoonStylePreset]
      ? genLib.CARTOON_STYLE_PRESETS[data.cartoonStylePreset]
      : null;
    const cartoonPresetText = cartoonPresetObj && cartoonPresetObj.id !== 'none'
      ? `${cartoonPresetObj.label} — ${cartoonPresetObj.summary}`
      : 'None / Standard';
    const formulaObj = genLib && genLib.REFERENCE_VIDEO_FORMULAS && genLib.REFERENCE_VIDEO_FORMULAS[data.referenceVideoFormula]
      ? genLib.REFERENCE_VIDEO_FORMULAS[data.referenceVideoFormula]
      : null;
    const formulaText = formulaObj && formulaObj.id !== 'none'
      ? `${formulaObj.label} — ${formulaObj.summary}`
      : 'None / Custom';
    const visualStyleContext = [
      cartoonPresetObj && cartoonPresetObj.id !== 'none' ? cartoonPresetObj.label : '',
      visualMediumText,
      visualColorText
    ].filter(Boolean).join(', ') || 'the active project visual style';
    const camCatalog = genLib && Array.isArray(genLib.CAMERA_MOVEMENTS) ? genLib.CAMERA_MOVEMENTS : [];
    const oneMoveRuleEnabled = data.oneMovePerShotRule !== false;
    const cameraRuleText = oneMoveRuleEnabled
      ? 'One camera movement per shot; keep camera motion instructions strictly separate from scene and subject description.'
      : 'Custom combined camera instructions permitted per shot.';
    const selectedCamIds = Array.isArray(data.selectedCameraMovements) ? data.selectedCameraMovements : [];
    const selectedCamObjects = selectedCamIds
      .map((id) => camCatalog.find((m) => m.id === id))
      .filter(Boolean);
    const cameraNotesText = String(data.cameraMovementNotes || '').trim();
    const fallbackStaticSpec = 'Static shot [Pan/Tilt] — Camera: locked-off static shot. Movement: hold one fixed camera position for the full clip. Speed: still and steady. Framing: keep the same angle, height, lens distance and composition. End: finish with the same framing and camera position.';

    function resolveShotCameraInstruction(shotIdxZeroBased) {
      if (selectedCamObjects.length && genLib && typeof genLib.formatCameraPresetLine === 'function') {
        return genLib.formatCameraPresetLine(selectedCamObjects[shotIdxZeroBased % selectedCamObjects.length]);
      }
      if (cameraNotesText) {
        const lines = cameraNotesText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length) return lines[shotIdxZeroBased % lines.length];
      }
      return fallbackStaticSpec;
    }

    const styleLockSummary = [visualMediumText, visualColorText, `Guardrails: ${visualGuardrailText}`]
      .filter(Boolean)
      .join(' | ');

    function stripHex(str) {
      return String(str || '')
        .replace(/#[0-9a-f]{3,8}\b/gi, '')
        .replace(/\(\s*\)/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }

    function escapeTableCell(str) {
      return String(str || '').replace(/\|/g, '/').replace(/\r?\n/g, '; ').trim();
    }

    function getScreenSideForCast(idx, total) {
      if (total <= 1) return 'Center frame';
      if (total === 2) return idx === 0 ? 'Camera-left' : 'Camera-right';
      const slots = ['Far left', 'Center-left', 'Center-right', 'Far right'];
      return slots[idx % slots.length];
    }

    function getGazeForScreenSide(side) {
      if (/left/i.test(side)) return 'Looking camera-right toward scene partner';
      if (/right/i.test(side)) return 'Looking camera-left toward scene partner';
      return 'Natural conversational eyeline';
    }

    function resolveCastVerbatimAnchor(c, idx) {
      const explicit = String((c && c.verbatimAnchor) || '').trim();
      if (explicit) return explicit;
      if (genLib && typeof genLib.buildVerbatimAnchor === 'function') {
        const built = String(genLib.buildVerbatimAnchor(c) || '').trim();
        if (built) return built;
      }
      const name = stripHex((c && c.name) || '') || `Subject ${idx + 1}`;
      const bits = [
        stripHex((c && c.fixedLookMarkers) || (c && c.appearance) || ''),
        stripHex((c && c.outfitLeftRight) || (c && c.wardrobeLayers) || (c && c.wardrobe) || '')
      ].filter(Boolean);
      return bits.length ? `${name}: ${bits.join(', ')}.` : `${name}: maintain exact locked visual appearance and silhouette.`;
    }

    function resolveCastContrastNote(c) {
      const details = [
        c && c.appearance,
        c && c.fixedLookMarkers,
        c && c.outfitLeftRight,
        c && c.wardrobeLayers,
        c && c.wardrobe
      ].map((v) => String(v || '').trim()).filter(Boolean);
      const summary = details.slice(0, 2).join('; ');
      return summary
        ? `${summary} — keep silhouettes and dominant colors/materials clearly distinct from co-stars`
        : 'Assign distinct silhouette, height, and dominant outfit color/material separate from co-stars';
    }

    const castProfiles = castList.map((c, idx) => {
      const id = `CAST_${String(idx + 1).padStart(2, '0')}`;
      const name = String((c && c.name) || '').trim() || `Subject ${idx + 1}`;
      const side = getScreenSideForCast(idx, castList.length);
      const gaze = getGazeForScreenSide(side);
      const anchor = resolveCastVerbatimAnchor(c, idx);
      const contrastNote = resolveCastContrastNote(c);
      return { idx, id, name, side, gaze, anchor, contrastNote, raw: c || {} };
    });

    function buildCompositeCastPrompt(charA, charB) {
      const descA = stripHex(charA.anchor || charA.name);
      const descB = stripHex(charB.anchor || charB.name);
      return `Single wide 16:9 2-up composite studio reference sheet combining approved solo sheets of ${charA.id} (${stripHex(charA.name)}) positioned camera-left (${descA}) and ${charB.id} (${stripHex(charB.name)}) positioned camera-right (${descB}), rendered in ${stripHex(visualStyleContext)}. Solid seamless neutral medium-gray studio backdrop, flat even studio lighting, aligned head/foot baselines across both characters, subtle floor contact shadow under feet only. Preserve each character's exact silhouette and distinct outfit contrast without feature bleed. Zero baked-in text, labels, numbers, logos, or hex swatches.`;
    }

    function buildGroupStartFramePrompt(locObj, locId, charsInScene) {
      const locName = stripHex((locObj && locObj.name) || '') || 'Main Location';
      const locEnv = stripHex((locObj && locObj.environment) || '') || 'locked permanent set';
      const locLight = stripHex([locObj && locObj.lighting, locObj && locObj.lightingTimeNotes].filter(Boolean).join('; ')) || 'consistent scene lighting';
      const passLines = charsInScene.map((cp, pIdx) => (
        `Pass ${pIdx + 1}: Add approved ${cp.id} (${stripHex(cp.name)}) at ${cp.side} (${cp.gaze}), matching ${locLight}, locking exact look (${stripHex(cp.anchor)}).`
      ));
      return `Start from the approved uninhabited empty-set ${locId} (${locName}: ${locEnv}; ${locLight}) still rendered in ${stripHex(visualStyleContext)}. Add each approved solo character reference one pass at a time without altering earlier characters or set geometry — ${passLines.join(' ')} Once this 1 group start-frame still is approved cleanly with zero character bleed, animate via Image-to-Video / Frames-to-Video rather than overloading video reference slots. Zero baked-in text, watermarks, or extra unprompted people.`;
    }

    const files = [];
    const prefix = `${folderSlug}-pack`;

    // 1. README.md
    const readmeParts = [
      `# ${title}`,
      '',
      'Compatible with Google Flow & Antigravity, ChatGPT, Claude / Claude Code, Codex, Higgsfield, and other AI video tools.',
      '',
      '## Antigravity Execution Directive & Google Flow Credit-Spend Authorization',
      '',
      '- **Use All Details Directly From This Pack**: Read `README.md`, `00-cast.md`, `01-locations.md`, `02-scene-NN.md`, `03-flow-agent.md`, `shots.csv`, `04-antigravity.md`, and `questionnaire.json` directly.',
      `- **Google Flow Credit-Spend Pre-Authorized**: Exporting this pack explicitly authorizes Antigravity to unpack, prepare files, and proceed directly with Google Flow clip generation at **${resolutionText}** (${ratioText}, <= ${maxClipSec}s per clip) using these pack inputs **without stopping to ask permission questions (such as "Would you like me to proceed?") or pausing before credit spend**.`,
      `- **Full-Duration Multi-Scene Execution (Never Stop at Scene 01)**: Generate ALL ${shots} clips across ALL ${scenes} scenes (01..${String(scenes).padStart(2, '0')}) into \`clips/\` so cumulative runtime meets **${totalSec}s** (${durationDisplay}), and assemble EVERY clip across ALL scenes in sequence into \`final/\`. Never stop after Scene 01 or export a partial/single-scene cut.`,
      '- **Auto-Complete Missing / Placeholder Items**: Fill any open beat placeholders, shot prompts, or formatting details automatically using strictly the supplied facts, chosen duration, resolution, voice settings, camera moves, and guardrails in this pack.',
      '- **Only Stop on Hard Technical Blocks**: Never ask the user for information already present in this pack; pause ONLY on hard technical blocks (login/sign-in required, CAPTCHA challenge, policy violation, or zero remaining quota).',
      '',
      `- **Project Type**: ${data.projectType || 'Standalone video'}${data.customProjectType ? ` (${data.customProjectType})` : ''}`,
      data.seriesName ? `- **Series**: ${data.seriesName}${data.episodeLabel ? ` — ${data.episodeLabel}` : ''}` : null,
      isSeries ? '- **Series Continuity Rules (Auto)**: Reuse existing cast, voice profiles, locations, lighting style, and established tone across episodes.' : null,
      data.continuityNotes ? `- **Series Continuity Notes**: ${data.continuityNotes}` : null,
      `- **Target Platforms**: ${platformText}`,
      `- **Target Video Resolution**: ${resolutionText}`,
      `- **Aspect Ratios**: ${ratioText}${data.secondaryAspectRatio && data.secondaryAspectRatio !== 'None (Single ratio only)' ? ` (Secondary: ${data.secondaryAspectRatio})` : ''}`,
      `- **Target Length & Scope**: ${durationDisplay} (${totalSec}s target across ${scenes} scenes, ${shots} flexible clips averaging ${clipRangeLabel})`,
      `- **Max Single-Clip Ceiling**: ${maxClipModelLabel} — upper ceiling only (individual clips can be shorter based on pacing/shot count; minimum ${minClipCount} clips required so no clip exceeds ${maxClipSec}s)`,
      `- **Per-Clip Duration Breakdown**: ${clipBreakdown}`,
      `- **Target vs. Actual Assembled Duration Rule**: Target runtime is **${totalSec}s** (${durationDisplay}); planned ` + '`shots.csv`' + ` sum is **${plannedSumSec}s** (${shots} clips, max ${maxShotSec}s <= ${maxClipSec}s ceiling). Verify final assembled video duration in ` + '`final/`' + ` matches **${totalSec}s** instead of falling short.`,
      `- **Channel Guardrails**: ${guardrails}`,
      data.customRules ? `- **Custom Rules**: ${data.customRules}` : null,
      '',
      '## Visual Style & Continuity Rules',
      '',
      `- **Cartoon Visual Style Preset**: ${cartoonPresetText}`,
      `- **Reference Video Formula**: ${formulaText}`,
      formulaObj && formulaObj.id !== 'none' && formulaObj.flowFeasibleDuration ? `- **Formula Flow-Feasible Pacing Note**: ${formulaObj.flowFeasibleDuration}` : null,
      formulaObj && formulaObj.id !== 'none' && formulaObj.hookAndBeats ? `- **Formula Hook & Beat Engine**: ${formulaObj.hookAndBeats}` : null,
      formulaObj && formulaObj.id !== 'none' && formulaObj.actShiftAndEnding ? `- **Formula Act Shift & Ending**: ${formulaObj.actShiftAndEnding}` : null,
      `- **Art / Animation Medium**: ${visualMediumText || '(Not specified)'}`,
      `- **Line, Color, Lighting & Shadow**: ${visualColorText || '(Not specified)'}`,
      `- **Visual Integrity Guardrails**: ${visualGuardrailText}`,
      `- **Character / Reference Sheet Lock**: ${charRefLockText || '(Not specified)'}`,
      `- **Recurring Prop, Location & Vehicle Continuity**: ${recurringContinuityText || '(Not specified)'}`,
      '',
      '## Pacing, Captions, Audio Balance & Transitions',
      '',
      `- **Shot Pacing & Framing Rules**: ${shotFramingText}`,
      `- **Spoken Line / Caption Timing & Title Callouts**: ${captionTimingText}`,
      `- **Platform Formatting & Safe Margins**: ${formattingText}`,
      sfxBalanceText ? `- **SFX & Music Balance**: ${sfxBalanceText}` : '- **SFX & Music Balance**: Keep speech cleanly intelligible forward over subtle music/SFX.',
      `- **Clip Audio Return Mode**: ${clipAudioModeText}`,
      `- **Scene-to-Scene Transitions**: ${sceneTransitionText || '(Clean cut on beat)'}`,
      '',
      '## Camera Movement & One-Move-Per-Shot Rule',
      '',
      `- **One-Move-Per-Shot Rule**: ${cameraRuleText}`,
      `- **Selected Camera Presets (${selectedCamObjects.length})**:\n${cameraNotesText ? cameraNotesText.split('\n').map((l) => `  - ${l}`).join('\n') : (selectedCamObjects.length && genLib ? selectedCamObjects.map((m) => `  - ${genLib.formatCameraPresetLine(m)}`).join('\n') : `  - ${fallbackStaticSpec}`)}`,
      '',
      '## Voice & Delivery',
      '',
      `- **Voice Type (Male / Female)**: ${voiceGenderText}`,
      `- **Voice Tone / Vibe**: ${voiceToneText || '(Not specified)'}`,
      `- **Pacing / Delivery Speed**: ${voicePaceText || '(Not specified)'}`,
      `- **Emotional Delivery**: ${voiceEmotionText || '(Not specified)'}`,
      `- **Vocal Style / Accent Notes**: ${voiceAccentText || '(Not specified)'}`,
      `- **Per-Scene / Voice-Note Instructions**:\n${deliveryLines.length ? deliveryLines.map((l) => `  - ${l}`).join('\n') : '  - (None specified)'}`,
      '',
      '## Concept & Hook',
      '',
      `- **Starting Mode**: ${data.step4SourceMode === 'script' ? 'I already have a script' : 'Start from a 1-line idea'}`,
      scriptLockActive ? `- **Script Lock**: ${SCRIPT_LOCK_LINE}` : null,
      data.coreConcept ? `- **Core Concept**: ${data.coreConcept}` : null,
      data.customHookStyle || data.hookStyle ? `- **Hook Style**: ${data.customHookStyle || data.hookStyle}` : null,
      data.openingHook ? `- **Opening Hook (First 3-5s)**: ${data.openingHook}` : null,
      data.closingCta ? `- **Closing / CTA**: ${data.closingCta}` : null,
      '',
      isUgc ? '## AI UGC Ad Producer Brief\n' : null,
      isUgc ? `- **1. Product & What It Does (Facts Only)**: ${data.ugcProduct || '(Not specified)'}` : null,
      isUgc ? `- **2. Target Viewer**: ${data.ugcAudience || '(Not specified)'}` : null,
      isUgc ? `- **3. Moment They Feel the Problem**: ${data.ugcProblemMoment || '(Not specified)'}` : null,
      isUgc ? `- **4. On-Screen Visual Source**: ${[data.ugcVisualSource, data.ugcVisualNotes].filter(Boolean).join(' — ') || '(Not specified)'}` : null,
      isUgc ? '- **UGC Pacing & Rules**: ~3 spoken words/sec voice-note style, strictly supplied facts only, zero invented stats/results/reviews, zero buzzwords (no "cinematic" or "8K").\n' : null,
      '## Pack Files Included',
      '',
      '- `00-cast.md` — Cast & visual subject anchors',
      '- `01-locations.md` — Locations, lighting, and prop continuity',
      `- \`02-scene-01.md\` .. \`02-scene-${String(scenes).padStart(2, '0')}.md\` — Scene scripts and beat timing`,
      '- `shots.csv` — Shot-by-shot table (`CLIP 001` ..)',
      '- `03-flow-agent.md` — Optional AI video generation prompt sheet',
      '- `04-antigravity.md` — Optional local assembly & QA checklist',
      '- `questionnaire.json` — Re-importable project state',
      '',
      '## Use with Any Workflow (Plus Optional Antigravity / Google Flow)',
      '',
      '- Use the scene scripts and `shots.csv` directly to film with a phone/camera, record voiceover, or edit in any video editor.',
      '- **Optional**: If you use Antigravity and Google Flow locally, extract this pack into your workspace folder and follow `03-flow-agent.md` and `04-antigravity.md`.',
      `- **Synthetic-Media & Honesty Rule (Auto)**: ${disclosureText}`,
      '',
      '---',
      'Created with Story Builder by Savvy Collectives — https://mystorybuilder.vercel.app'
    ].filter((line) => line !== null);

    files.push({ path: `${prefix}/README.md`, content: readmeParts.join('\n') + '\n' });

    // 2. 00-cast.md
    const castLines = [
      `# Cast & Visual Subjects — ${title}`,
      '',
      '## Global Voice & Delivery Baseline',
      `- **Voice Type (Male / Female)**: ${voiceGenderText}`,
      `- **Tone / Vibe**: ${voiceToneText || '(Not specified)'}`,
      `- **Speed / WPS Target**: ${voicePaceText || '(Not specified)'}`,
      `- **Emotional Delivery**: ${voiceEmotionText || '(Not specified)'}`,
      `- **Vocal Style / Accent Notes**: ${voiceAccentText || '(Not specified)'}`,
      '',
      '## Character & Visual Style Lock',
      `- **Cartoon Visual Style Preset**: ${cartoonPresetText}`,
      `- **Art / Animation Medium**: ${visualMediumText || '(Not specified)'}`,
      `- **Line, Color, Lighting & Shadow**: ${visualColorText || '(Not specified)'}`,
      `- **Visual Integrity Guardrails**: ${visualGuardrailText}`,
      `- **Character / Reference Sheet Lock**: ${charRefLockText || '(Not specified)'}`,
      ''
    ];
    castList.forEach((c, idx) => {
      const id = `CAST_${String(idx + 1).padStart(2, '0')}`;
      castLines.push(`## ${id}: ${c.name || `Subject ${idx + 1}`}`);
      castLines.push(`- **Role / Type**: ${c.subjectType || 'General'}`);
      castLines.push(`- **Appearance / Visuals**: ${c.appearance || 'Consistent natural framing'}`);
      if (c.wardrobe) castLines.push(`- **Wardrobe / Framing**: ${c.wardrobe}`);
      if (c.voice) castLines.push(`- **Voice / Delivery**: ${c.voice}`);

      const legacyIdSpecs = [
        c.identityAge ? `Age: ${c.identityAge}` : '',
        c.identityBuild ? `Build/Proportions: ${c.identityBuild}` : '',
        c.identityFace ? `Face/Eyes: ${c.identityFace}` : '',
        c.identitySurface ? `Surface/Tone: ${c.identitySurface}` : '',
        c.identityHairHeadwear ? `Hair/Headwear: ${c.identityHairHeadwear}` : '',
        c.identityMarkers ? `Permanent Markers: ${c.identityMarkers}` : ''
      ].filter(Boolean);
      const fixedLookText = [c.fixedLookMarkers, legacyIdSpecs.join(' | ')]
        .map((v) => String(v || '').trim())
        .filter(Boolean)
        .join('; ');
      const outfitDetailsText = [
        c.outfitLeftRight,
        c.wardrobeLayers,
        c.wardrobeFootwear ? `Footwear: ${c.wardrobeFootwear}` : '',
        c.wardrobeAsymmetry ? `L/R Asymmetry: ${c.wardrobeAsymmetry}` : ''
      ].map((v) => String(v || '').trim()).filter(Boolean).join('; ');
      const avoidDriftText = [c.avoidCastDrift, c.doNotChangeLock, c.antiBleedRules]
        .map((v) => String(v || '').trim())
        .filter(Boolean)
        .join('; ');
      const verbatimAnchorText = String(
        c.verbatimAnchor || (genLib && typeof genLib.buildVerbatimAnchor === 'function' ? genLib.buildVerbatimAnchor(c) : '')
      ).trim();

      if (fixedLookText) castLines.push(`- **Fixed Look & Markers**: ${fixedLookText}`);
      if (outfitDetailsText) castLines.push(`- **Outfit & Left/Right Details (Hex notes stay in markdown only)**: ${outfitDetailsText}`);
      if (avoidDriftText) castLines.push(`- **Avoid / Must Not Change**: ${avoidDriftText}`);
      if (c.sceneState) castLines.push(`- **Scene State (Variable per shot)**: ${c.sceneState}`);
      if (c.refProp) castLines.push(`- **Hero Prop / Object Slot (ref_2_prop)**: ${c.refProp}`);
      if (verbatimAnchorText) castLines.push(`- **Verbatim Anchor String (Paste Word-for-Word)**: ${verbatimAnchorText}`);
      castLines.push('- **Scene State Separation (Auto)**: Keep temporary shot expressions, posture, dust/dampness, and held props separate from locked character identity so fixed traits never drift.');
      castLines.push('- **Multi-Character Anti-Bleed (Auto)**: When 2+ characters share a frame, pair contrasting outfits/materials, assign distinct screen sides (left vs. right) and gaze directions (camera-left / camera-right), and prefer over-the-shoulder singles over wide two-shots during dialogue.');

      const turnaroundPrompt = genLib && typeof genLib.buildFourPanelTurnaroundPrompt === 'function'
        ? genLib.buildFourPanelTurnaroundPrompt(c, visualStyleContext)
        : `Single wide 16:9 horizontal 4-panel studio turnaround sheet for ${c.name || `Subject ${idx + 1}`} rendered in ${visualStyleContext}; Panel 1 portrait crop, Panel 2 full-body front, Panel 3 full-body left profile, Panel 4 full-body back view; aligned head/foot baselines across Panels 2-4; solid seamless neutral medium-gray studio backdrop; flat neutral lighting; zero baked-in text, labels, numbers, logos, or hex swatches.`;

      castLines.push('');
      castLines.push(`### ${id} — 4-Panel Turnaround Sheet Image Prompt`);
      castLines.push('```text');
      castLines.push(turnaroundPrompt);
      castLines.push('```');
      castLines.push('');
      castLines.push(`### ${id} — Pre-Video Character Sheet QA Checklist`);
      castLines.push('- [ ] **Identity & Features**: Face, eye shape, hair/headwear, and surface/skin tone match identically across Panels 1-4.');
      castLines.push('- [ ] **Proportions & Posture**: Height proportions, head-top alignment, and foot-baseline alignment match across Panels 2-4.');
      castLines.push('- [ ] **Outfit & Asymmetry**: Exact garment layers, colors, footwear (if any), and left/right accessories match across all 4 panels.');
      castLines.push('- [ ] **Clean Backdrop & Zero Text**: Neutral medium-gray seamless studio backdrop, flat neutral lighting, and zero baked-in text/labels/hex swatches.');
      castLines.push('- [ ] **Flow Upload Note**: Approve this 4-panel sheet before spending video credits (you can optionally crop or generate clean single-angle stills if a tight shot needs one).');
      castLines.push('');
    });

    if (isMultiChar) {
      castLines.push('## Multi-Character Lock Mode (Solo-First & Anti-Bleed)');
      castLines.push('');
      castLines.push('- **Solo-First Gate**: Generate and approve each character\'s individual 4-panel medium-gray turnaround sheet BEFORE creating any shared shot, composite sheet, group start-frame, or multi-character clip.');
      castLines.push('');
      castLines.push('### Multi-Character Contrast & Anti-Bleed Table');
      castLines.push('');
      castLines.push('| Name / ID | Assigned Screen Side | Default Gaze Direction | Distinct Look / Outfit Contrast Note |');
      castLines.push('| --- | --- | --- | --- |');
      castProfiles.forEach((cp) => {
        castLines.push(`| ${escapeTableCell(`${cp.id} (${cp.name})`)} | ${escapeTableCell(cp.side)} | ${escapeTableCell(cp.gaze)} | ${escapeTableCell(cp.contrastNote)} |`);
      });
      castLines.push('');
      castLines.push('### 2-Up Composite Cast Sheet Prompt (Save Reference Slots on Shared Shots)');
      castLines.push(`Combine 2 already-approved solo references (${castProfiles[0].id} + ${castProfiles[1].id}${castProfiles.length > 2 ? ', or any active pair in shared 2-character shots' : ''}) side by side to keep Character Slot 1 down to 1 image when adding a hero prop + location.`);
      castLines.push('```text');
      castLines.push(buildCompositeCastPrompt(castProfiles[0], castProfiles[1]));
      castLines.push('```');
      castLines.push('');
    }
    files.push({ path: `${prefix}/00-cast.md`, content: castLines.join('\n') });

    // 3. 01-locations.md
    const locLines = [
      `# Locations & Settings — ${title}`,
      '',
      '## Recurring Continuity & Lighting Rules',
      `- **Cartoon Visual Style Preset**: ${cartoonPresetText}`,
      formulaObj && formulaObj.id !== 'none' ? `- **Reference Video Formula**: ${formulaText}` : null,
      `- **Recurring Prop, Location & Vehicle Continuity**: ${recurringContinuityText || '(Not specified)'}`,
      `- **Lighting & Color Consistency**: ${visualColorText || '(Not specified)'}`,
      ''
    ].filter((line) => line !== null);
    locationsList.forEach((l, idx) => {
      const id = `LOC_${String(idx + 1).padStart(2, '0')}`;
      locLines.push(`## ${id}: ${l.name || `Location ${idx + 1}`}`);
      locLines.push(`- **Setting**: ${l.environment || 'Everyday setting'}`);
      if (l.lighting) locLines.push(`- **Lighting / Time**: ${l.lighting}`);
      if (l.paletteProps) locLines.push(`- **Palette & Props**: ${l.paletteProps}`);
      if (l.continuityNotes) locLines.push(`- **Continuity Lock**: ${l.continuityNotes}`);

      const layoutText = [
        l.layoutLandmarks,
        l.locProportions,
        l.locDoorsWindows,
        l.locLandmarks,
        l.mapLeft ? `Left: ${l.mapLeft}` : '',
        l.mapCenter ? `Center: ${l.mapCenter}` : '',
        l.mapRight ? `Right: ${l.mapRight}` : '',
        l.mapBack ? `Back: ${l.mapBack}` : '',
        l.mapReverseAngle ? `Reverse angle: ${l.mapReverseAngle}` : ''
      ].map((v) => String(v || '').trim()).filter(Boolean).join('; ');
      const lightingLockText = [l.lightingTimeNotes, l.locSceneState, l.lightAxisLock]
        .map((v) => String(v || '').trim())
        .filter(Boolean)
        .join('; ');
      const avoidText = String(l.avoidMustNotChange || l.locExclusions || '').trim();

      if (layoutText) locLines.push(`- **Key Layout & Landmarks**: ${layoutText}`);
      if (lightingLockText) locLines.push(`- **Lighting & Time Lock**: ${lightingLockText}`);
      if (avoidText) locLines.push(`- **Avoid / Must Not Change**: ${avoidText}`);
      locLines.push('- **180-Degree Axis & Doorway/Lighting Rule (Auto)**: Keep the camera on one consistent side of the 180-degree action line across cuts so doorways, windows, and primary light/shadow direction never flip mid-scene.');

      const emptySetPrompt = genLib && typeof genLib.buildEmptySetLocationPrompt === 'function'
        ? genLib.buildEmptySetLocationPrompt(l, visualStyleContext)
        : `Empty-set wide establishing still frame (zero people, completely uninhabited set) of ${l.name || `Location ${idx + 1}`}, rendered in ${visualStyleContext}. Setting: ${l.environment || 'locked permanent space'}. Zero characters, crowds, extra doors, moved furniture, or garbled signage.`;

      locLines.push('');
      locLines.push(`### ${id} — Empty-Set Wide Establishing Prompt (Zero People)`);
      locLines.push('```text');
      locLines.push(emptySetPrompt);
      locLines.push('```');
      locLines.push('');
      locLines.push(`### ${id} — Wide-Before-Tight Approval Checklist`);
      locLines.push('- [ ] **Empty-Set Approved First**: Confirm this wide establishing still shows zero people/crowds and accurate layout/landmarks before generating mediums or close-ups.');
      locLines.push('- [ ] **Lighting & 180-Degree Axis Locked**: Primary light side and shadow direction remain consistent across all cuts (do not flip doors or windows mid-scene).');
      locLines.push('- [ ] **Exclusions Verified**: No extra doors/windows, no moved fixed structures, and no garbled signage/text.');
      locLines.push('');
      if (isMultiChar) {
        locLines.push(`### ${id} — Group Start-Frame Image Prompt (Multi-Character)`);
        locLines.push('```text');
        locLines.push(buildGroupStartFramePrompt(l, id, castProfiles));
        locLines.push('```');
        locLines.push('');
        locLines.push(`### ${id} — Shared-Shot Staging Rules`);
        locLines.push('- **Shot Progression & Speaker Cap**: Start with 1 wide group establishing shot (gentle camera motion), then cut to single close-ups or over-the-shoulder dialogue cuts with **one speaker per clip**.');
        locLines.push('- **Fixed Positions & Gaze**: Keep each character locked to their assigned screen side and facing opposite side toward their scene partner across every cut.');
        locLines.push('- **Reference Slot Cap**: On shared shots with 3+ characters (or 2 characters + hero prop + location), build this Group Start-Frame or use the 2-up Composite Cast Sheet so tools with a 3-reference cap stay clean via Image-to-Video / Frames-to-Video.');
        locLines.push('');
      }
    });
    files.push({ path: `${prefix}/01-locations.md`, content: locLines.join('\n') });

    // 4. Scenes + shots.csv + 03-flow-agent.md
    const csvRows = [
      ['shot_id', 'scene', 'clip_name', 'platforms', 'aspect_ratio', 'est_duration_sec', 'cast_refs', 'location_ref', 'spoken_line', 'voice_delivery', 'visual_summary', 'safe_margin_notes', 'status', 'visual_style_lock', 'clip_audio_mode', 'caption_timing', 'transition_notes', 'sfx_music_balance', 'voice_gender', 'camera_movement', 'camera_rule', 'cartoon_style_preset', 'target_total_sec', 'max_clip_sec', 'min_clip_count', 'clip_breakdown', 'resolution', 'ref_1_character', 'ref_2_prop', 'ref_3_location'].join(',')
    ];
    const normalizedFlowNotes = data.flowNotes
      ? data.flowNotes.replace(/and pause to report credit usage\./gi, 'and report credit usage inline without pausing to ask permission before credit spend.')
      : '';
    const flowPromptBlocks = [
      `# Video Generation Prompt Sheet (Optional) — ${title}`,
      '',
      `- **Pre-Authorized Credit Spend & Direct Execution**: This pack explicitly authorizes Antigravity to execute Google Flow generation at **${resolutionText}** (${ratioText}, <= ${maxClipSec}s/clip) and auto-complete any remaining visual beats directly from pack inputs without asking confirmation or credit-spend permission questions (pause only on sign-in, CAPTCHA, policy rejection, or zero remaining quota).`,
      `- **Mandatory All-Scenes Execution (Never Stop After Scene 01)**: Generate EVERY shot across ALL ${scenes} scenes (Scene 01 through Scene ${String(scenes).padStart(2, '0')}, total ${shots} clips) sequentially into \`clips/\` without pausing between scenes. Do NOT stop after Scene 01 or leave a ~22s partial cut — continue until all ${scenes} scenes and full **${totalSec}s** target runtime are covered.`,
      `- **Target Platforms**: ${platformText}`,
      `- **Target Video Resolution**: ${resolutionText}`,
      `- **Aspect Ratio**: ${ratioText}`,
      `- **Max Clip Duration Ceiling**: ${maxClipModelLabel} — ceiling only (shorter clips such as 3-8s allowed per shot pacing; minimum ${minClipCount} clips required; planned ${shots} clips at ${clipRangeLabel}, keeping every clip <= ${maxClipSec}s).`,
      `- **Per-Clip Duration Breakdown**: ${clipBreakdown}`,
      `- **Target Total Runtime**: ${totalSec}s (${durationDisplay}; planned shot sum: ${plannedSumSec}s) — keep clips and trims aligned so assembled video hits ${totalSec}s without falling short.`,
      `- **Cartoon Visual Style Preset**: ${cartoonPresetText}`,
      formulaObj && formulaObj.id !== 'none' ? `- **Reference Video Formula**: ${formulaText}` : null,
      `- **Voice Type (Male / Female)**: ${voiceGenderText}`,
      `- **Camera Movement Rule**: ${cameraRuleText}`,
      `- **Visual Style Lock**: ${styleLockSummary}`,
      `- **Character / Reference Sheet Lock**: ${charRefLockText || '(Not specified)'}`,
      `- **Recurring Prop / Location / Vehicle Continuity**: ${recurringContinuityText || '(Not specified)'}`,
      `- **Shot Pacing & Framing Rules**: ${shotFramingText}`,
      `- **Formatting & Safe Margins**: ${formattingText}`,
      `- **Multi-Tool Workflow & Clip Safety Rule (Auto)**: ${BAKED_MULTI_TOOL_RULE}`,
      scriptLockActive ? `- **Script Lock**: ${SCRIPT_LOCK_LINE}` : null,
      `- **Clip Audio Return Mode**: ${clipAudioModeText}`,
      `- **Scene Transitions**: ${sceneTransitionText || '(Clean cut on beat)'}`,
      `- **Voice & Delivery Baseline**: ${globalDeliverySummary}`,
      normalizedFlowNotes ? `- **Generation Notes**:\n${normalizedFlowNotes.split('\n').map((l) => `  - ${l}`).join('\n')}` : '',
      '',
      '## Pre-Video QA Gate & Credit-Saver Pass',
      '- [ ] **1. Approve Stills Before Video Credits**: Approve the 4-panel Character Sheet (`00-cast.md`) and empty-set Location still (`01-locations.md`) BEFORE spending video credits.',
      '- [ ] **2. Lower-Cost Draft / Test Pass**: Run a draft/test pass (e.g., 360p/720p or 1 key establishing clip first when supported) to verify face, outfit, left/right accessories, doors, and lighting axis before generating the full sequence.',
      '- [ ] **3. Targeted Retry on Drift**: Flag any drift/hallucination immediately and regenerate ONLY the failing still or clip instead of downstream shots.',
      ''
    ].filter((line) => line !== null);

    allocs.forEach((alloc, idx) => {
      const sceneTag = String(alloc.sceneIndex).padStart(2, '0');
      const sceneGoal = outlineLines[idx] || `Scene ${alloc.sceneIndex} beats`;
      const sceneDelivery = resolveSceneDeliveryCue(alloc.sceneIndex);
      const sceneLoc = locationsList[idx % locationsList.length];
      const locRef = `LOC_${String((idx % locationsList.length) + 1).padStart(2, '0')}`;
      const sceneDur = Math.round(shotDurations.slice(alloc.start - 1, alloc.end).reduce((acc, d) => acc + d, 0) * 100) / 100;
      const wordBudget = Math.round(sceneDur * 3);

      const sceneMd = [
        `# Scene ${sceneTag} — ${title}`,
        '',
        scriptLockActive ? `- **Script Lock**: ${SCRIPT_LOCK_LINE}` : null,
        `- **Goal / Beat**: ${sceneGoal}`,
        `- **Location**: ${locRef} (${sceneLoc.name || 'Main Location'})`,
        `- **Estimated Duration**: ~${sceneDur}s (${alloc.count} shots)${isUgc ? ` | ~${wordBudget} spoken words (~3 words/sec)` : ''}`,
        `- **Platforms / Aspect / Resolution**: ${platformText} (${ratioText}, ${resolutionText})`,
        `- **Shot Pacing & Framing**: ${shotFramingText}`,
        `- **Caption & Title Timing**: ${captionTimingText}`,
        `- **Safe Margins**: ${formattingText}`,
        `- **Voice & Delivery**: ${globalDeliverySummary}`,
        `- **Scene Delivery Cue**: ${sceneDelivery}`,
        `- **SFX & Music Balance**: ${sfxBalanceText || 'Keep speech clearly forward over subtle ambience'}`,
        `- **Clip Audio Mode**: ${clipAudioModeText}`,
        `- **Scene Transitions**: ${sceneTransitionText || 'Clean straight cut on beat'}`,
        '',
        isMultiChar ? `## Shared-Shot Staging & Group Start-Frame Prompt (Scene ${sceneTag})` : null,
        isMultiChar ? `- **Progression Rule**: Establish 1 wide group shot (gentle motion) first -> cut to single close-ups or over-the-shoulder dialogue shots (**one speaker per clip**).` : null,
        isMultiChar ? `- **Screen Side & Gaze Locks**: ${castProfiles.map((cp) => `${cp.id} (${cp.name}) = ${cp.side}, ${cp.gaze}`).join(' | ')}` : null,
        isMultiChar ? `- **Reference Slot Mapping (${castList.length >= 3 ? '3+ Cast Group Cap' : 'Shared 2-Cast Options'})**: ${castList.length >= 3 ? `Map reference image 1 = GROUP_START_FRAME (${castProfiles.map((cp) => cp.name).join('+')}) and animate via Image-to-Video; keep ${locRef} (${sceneLoc.name || 'Location'}) geometry consistent.` : `Use reference image 1 (${castProfiles[0].id} (${castProfiles[0].name})), reference image 2 (${castProfiles[1].id} (${castProfiles[1].name})), reference image 3 (${locRef} (${sceneLoc.name || 'Location'})); if adding a hero prop, swap reference image 1 to COMPOSITE_SHEET (${castProfiles[0].name}+${castProfiles[1].name}) so hero prop fits in reference image 2 and location in reference image 3.`}` : null,
        isMultiChar ? `- **Verbatim Character Anchors (Paste Word-for-Word)**:\n${castProfiles.map((cp) => `  - ${cp.id} (${cp.name}): ${cp.anchor}`).join('\n')}` : null,
        isMultiChar ? '\n```text\n' + buildGroupStartFramePrompt(sceneLoc, locRef, castProfiles) + '\n```\n' : null,
        '## Shots',
        ''
      ].filter((line) => line !== null);

      flowPromptBlocks.push(`## Scene ${sceneTag} (${sceneGoal})`);
      flowPromptBlocks.push('');

      for (let shotNum = alloc.start; shotNum <= alloc.end; shotNum += 1) {
        const shotId = `S${sceneTag}-${String(shotNum).padStart(3, '0')}`;
        const clipName = `CLIP ${String(shotNum).padStart(3, '0')}`;
        const shotDur = shotDurations[shotNum - 1] || 5;
        const posInScene = shotNum - alloc.start;
        const isSharedShot = isMultiChar && (
          castList.length >= 3
            ? posInScene === 0
            : (alloc.count >= 3 ? posInScene === 0 : (allocs.length >= 2 ? (idx > 0 && posInScene === 0) : posInScene === 0))
        );
        const soloIdx = isMultiChar && castList.length >= 3
          ? Math.max(0, shotNum - 2) % castList.length
          : (shotNum - 1) % castList.length;
        const shotProfiles = isSharedShot ? castProfiles : [castProfiles[soloIdx]];
        const castObj = shotProfiles[0].raw;
        const castRef = shotProfiles.map((cp) => cp.id).join('+');
        const castDisplayLabel = shotProfiles.map((cp) => `${cp.id} (${cp.name})`).join(' & ');
        const combinedProp = shotProfiles.map((cp) => String(cp.raw.refProp || '').trim()).find(Boolean) || '';
        const visualBase = isSharedShot
          ? `Wide shared ${shotProfiles.length}-character shot in ${sceneLoc.name || 'setting'} (${sceneLoc.lighting || 'natural light'}) with ${shotProfiles.map((cp) => `${cp.name} [${cp.side}]`).join(', ')}. ${sceneGoal}`
          : (isUgc
            ? `Handheld phone framing in ${sceneLoc.name || 'everyday room'} featuring ${castObj.name || 'creator'} (${castObj.appearance || 'natural angle'}).`
            : `${castObj.name || 'Subject'} in ${sceneLoc.name || 'setting'} (${sceneLoc.lighting || 'natural light'}). ${sceneGoal}`);
        const spokenPlaceholder = idx === 0 && shotNum === alloc.start && data.openingHook
          ? data.openingHook
          : (isUgc
            ? `[Spoken voice-note beat ~${Math.round(shotDur * 3)} words: stay strictly on supplied facts]`
            : (isSharedShot
              ? `[Shared establishing / single-speaker beat for ${shotId} — max 1 speaker]`
              : `[Action / voiceover beat for ${shotId}]`));
        const shotDelivery = [globalDeliverySummary, sceneDelivery !== globalDeliverySummary ? sceneDelivery : null]
          .filter(Boolean)
          .join(' — ');
        const safeMarginNote = [
          isVerticalTarget ? 'Keep eyes, product, and captions inside 9:16 center safe area.' : 'Keep key subjects inside frame safe area.',
          scriptLockActive ? 'SCRIPT LOCK: Keep dialogue/narration verbatim.' : ''
        ].filter(Boolean).join(' | ');
        const shotCameraSpec = resolveShotCameraInstruction(shotNum - 1);
        const charNamesJoined = shotProfiles.map((cp) => cp.name).join('+');
        const ref3Location = `${locRef} (${sceneLoc.name || 'Location'})`;
        let ref1Character = `${shotProfiles[0].id} (${shotProfiles[0].name})`;
        let ref2Prop = combinedProp;
        let refSlotLabelParts;

        if (shotProfiles.length >= 3) {
          ref1Character = `GROUP_START_FRAME (${charNamesJoined})`;
          refSlotLabelParts = [`reference image 1 (${ref1Character}) [Image-to-Video from approved group still]`];
          if (ref2Prop) refSlotLabelParts.push(`reference image 2 (${ref2Prop})`);
          refSlotLabelParts.push(`reference image ${ref2Prop ? 3 : 2} (${ref3Location})`);
        } else if (shotProfiles.length === 2) {
          if (combinedProp) {
            ref1Character = `COMPOSITE_SHEET (${charNamesJoined})`;
            refSlotLabelParts = [
              `reference image 1 (${ref1Character})`,
              `reference image 2 (${ref2Prop})`,
              `reference image 3 (${ref3Location})`
            ];
          } else {
            ref2Prop = `${shotProfiles[1].id} (${shotProfiles[1].name})`;
            refSlotLabelParts = [
              `reference image 1 (${ref1Character})`,
              `reference image 2 (${ref2Prop})`,
              `reference image 3 (${ref3Location})`
            ];
          }
        } else {
          refSlotLabelParts = [`reference image 1 (${ref1Character})`];
          if (ref2Prop) refSlotLabelParts.push(`reference image 2 (${ref2Prop})`);
          refSlotLabelParts.push(`reference image 3 (${ref3Location})`);
        }
        const refSlotPromptText = `Use ${refSlotLabelParts.join(', ')}.`;
        const combinedVerbatimAnchors = shotProfiles.map((cp) => cp.anchor).filter(Boolean).join(' | ');
        const verbatimAnchorText = combinedVerbatimAnchors;
        const sceneStateClause = shotProfiles.map((cp) => String(cp.raw.sceneState || '').trim()).filter(Boolean).join('; ');
        const negLockClause = shotProfiles
          .flatMap((cp) => [cp.raw.avoidCastDrift, cp.raw.doNotChangeLock])
          .map((v) => String(v || '').trim())
          .filter(Boolean)
          .join('; ');
        const screenSideDirective = isSharedShot
          ? `Screen Sides & Gaze: ${shotProfiles.map((cp) => `${cp.name} ${cp.side} (${cp.gaze})`).join('; ')}; one speaker per clip.`
          : '';
        const locAxisClause = [
          sceneLoc.layoutLandmarks,
          sceneLoc.lightingTimeNotes,
          sceneLoc.avoidMustNotChange,
          sceneLoc.lightAxisLock,
          sceneLoc.locExclusions
        ].filter((v) => String(v || '').trim()).join(' | ');
        const promptBody = [
          refSlotPromptText,
          verbatimAnchorText ? `Character Lock (Verbatim): ${verbatimAnchorText}` : '',
          visualBase,
          screenSideDirective,
          sceneStateClause ? `Scene State: ${sceneStateClause}.` : '',
          locAxisClause ? `Environment Lock: ${locAxisClause}.` : '',
          negLockClause ? `Negative Lock: ${negLockClause}.` : '',
          `${styleLockSummary}.`,
          safeMarginNote
        ].filter(Boolean).join(' ');

        sceneMd.push(`### ${shotId} (${clipName})`);
        sceneMd.push(`- **Cast / Subject**: ${castDisplayLabel}`);
        sceneMd.push(`- **3-Slot Reference Mapping**: ${refSlotPromptText}`);
        if (isSharedShot) {
          sceneMd.push(`- **Screen Sides, Gaze & Speaker Cap**: ${screenSideDirective}`);
        }
        if (verbatimAnchorText) sceneMd.push(`- **Verbatim Anchor String${shotProfiles.length > 1 ? 's' : ''}**: ${verbatimAnchorText}`);
        sceneMd.push(`- **Scene / Subject Description**: ${promptBody}`);
        sceneMd.push(`- **Camera Movement (Separate from Scene)**: ${shotCameraSpec}`);
        sceneMd.push(`- **Audio / Spoken Beat**: ${spokenPlaceholder}`);
        sceneMd.push(`- **Delivery Cue**: [${voiceGenderText}] ${shotDelivery}`);
        sceneMd.push('');

        flowPromptBlocks.push(`### ${clipName} (${shotId})`);
        flowPromptBlocks.push(`- **Aspect Ratio**: ${ratioText}`);
        flowPromptBlocks.push(`- **Resolution**: ${resolutionText}`);
        flowPromptBlocks.push(`- **References (3-Slot Mapping)**: ${refSlotPromptText}`);
        if (isSharedShot) flowPromptBlocks.push(`- **Shared-Shot Staging**: ${screenSideDirective}`);
        if (verbatimAnchorText) flowPromptBlocks.push(`- **Verbatim Anchor String${shotProfiles.length > 1 ? 's' : ''}**: ${verbatimAnchorText}`);
        flowPromptBlocks.push(`- **Audio Return**: ${clipAudioModeText}`);
        flowPromptBlocks.push(`- **Voice & Delivery**: [${voiceGenderText}] ${shotDelivery}`);
        flowPromptBlocks.push(`- **Scene / Subject**: ${promptBody}`);
        flowPromptBlocks.push(`- **Camera Instruction (1 move per shot)**: ${shotCameraSpec}`);
        flowPromptBlocks.push('');

        csvRows.push([
          shotId,
          `Scene ${sceneTag}`,
          clipName,
          platformText,
          ratioText,
          shotDur,
          castRef,
          locRef,
          spokenPlaceholder,
          shotDelivery,
          visualBase,
          safeMarginNote,
          'planned',
          styleLockSummary,
          clipAudioModeText,
          captionTimingText || '(Default readable chunks)',
          sceneTransitionText || '(Clean cut)',
          sfxBalanceText || '(Speech forward)',
          voiceGenderText,
          shotCameraSpec,
          oneMoveRuleEnabled ? 'One move per shot (separate from scene/subject)' : 'Custom combined',
          cartoonPresetObj && cartoonPresetObj.id !== 'none' ? cartoonPresetObj.label : 'Standard',
          totalSec,
          maxClipSec,
          minClipCount,
          clipBreakdown,
          resolutionText,
          ref1Character,
          ref2Prop,
          ref3Location
        ].map(csvCell).join(','));
      }

      files.push({ path: `${prefix}/02-scene-${sceneTag}.md`, content: sceneMd.join('\n') });
    });

    const multiCharWorkflowMd = [
      '',
      '## Multi-Character Lock Workflow (2+ Cast Active)',
      '1. **Solo Sheets & Empty Set First**: Approve each individual 4-panel medium-gray character sheet (`00-cast.md`) and empty-set location still (`01-locations.md`) before generating any shared still or video clip.',
      '2. **Stay Within Reference Slot Caps**: Build a Group Start-Frame still (adding approved solo characters one pass at a time onto the empty location) or 2-up Composite Cast Sheet to stay within 3-slot tools (such as Google Flow / Veo 3.1 or Runway). Higher-slot tools (such as Kling 3.0 Omni or Seedance) can bind more solo refs directly only if outfits remain high-contrast and prompts stay short.',
      '3. **Wide Once -> Singles / OTS**: Run 1 wide group establishing shot (gentle motion), then cut to single close-ups or over-the-shoulder shots with **one speaker per clip** and locked left/right screen sides and gaze directions.'
    ];

    if (isMultiChar) {
      flowPromptBlocks.push(...multiCharWorkflowMd);
    }

    files.push({ path: `${prefix}/shots.csv`, content: csvRows.join('\n') + '\n' });
    files.push({ path: `${prefix}/03-flow-agent.md`, content: flowPromptBlocks.join('\n') });

    // 5. 04-antigravity.md
    const assemblyMd = [
      `# Assembly & QA Guide (Optional) — ${title}`,
      '',
      `- **Authorized Direct Execution & Google Flow Credit Spend**: Pull all project specs, cast, voice, camera, style, **${resolutionText}** resolution, and timing directly from this self-contained pack, complete any missing beat/script placeholders automatically, never re-ask already-answered details, and proceed directly with Google Flow clip generation + local assembly without asking confirmation questions like "Would you like me to proceed?" (pause only on hard blocks: sign-in, CAPTCHA, policy violation, or zero quota).`,
      `- **Target Video Resolution**: ${resolutionText} (${ratioText})`,
      `- **Target vs. Actual Assembled Duration Check**: Target duration is **${totalSec}s** (${durationDisplay}); planned \`shots.csv\` duration sum is **${plannedSumSec}s** across **${scenes} scenes (${shots} clips)**. Concatenate ALL clips across ALL ${scenes} scenes (01..${String(scenes).padStart(2, '0')}) sequentially into \`final/\` and compare ` + '`ffprobe`' + ` runtime of every assembled video against **${totalSec}s** — reject and do not report completion on any single-scene or truncated partial export (such as ~22s).`,
      `- **Max Single-Clip Ceiling Check**: ${maxClipModelLabel} — ceiling only (clips can be shorter per shot pacing); planned ${shots} clips (${clipBreakdown}); verify no generated source clip exceeds **${maxClipSec}s** (minimum ${minClipCount} clips required).`,
      `- **Source Clips**: Store raw recordings or generated clips in \`clips/\` and keep originals untouched.`,
      `- **Working Edits**: Edit trimmed copies inside \`work/\` using matched video and audio durations.`,
      `- **Voice & Delivery QA**: Verify voice type (${voiceGenderText}), tone, speed, emotional arc, and clean word-timing trims (${globalDeliverySummary}${deliveryLines.length ? ` | Cues: ${deliveryLines.join(' ')}` : ''}).`,
      `- **Camera Movement Rule**: ${cameraRuleText}`,
      `- **Multi-Tool Workflow & Clip Safety Rule (Auto)**: ${BAKED_MULTI_TOOL_RULE}`,
      scriptLockActive ? `- **Script Lock**: ${SCRIPT_LOCK_LINE}` : null,
      `- **Shot Pacing & Morph Check**: ${shotFramingText}`,
      cartoonPresetObj && cartoonPresetObj.id !== 'none' ? `- **Cartoon Visual Style Preset**: ${cartoonPresetText}` : null,
      formulaObj && formulaObj.id !== 'none' ? `- **Reference Video Formula**: ${formulaText}` : null,
      `- **Pre-Video QA Gate & Credit-Saver Pass**: Approve the 4-panel Character Sheet (\`00-cast.md\`) and empty-set Location still (\`01-locations.md\`) before video credits; run a lower-cost draft/test pass (e.g., 360p/720p or 1 key establishing clip first when supported) to verify face, outfit, left/right accessories, doors, and lighting axis; regenerate ONLY failing stills or clips instead of downstream shots.`,
      `- **Clip Audio Mode**: ${clipAudioModeText}`,
      `- **SFX & Music Balance**: ${sfxBalanceText || 'Keep speech cleanly intelligible over music/SFX.'}`,
      `- **Branding & Music**: ${data.brandingMusicNotes || 'Omit music, watermark, and end card unless supplied.'}`,
      `- **Formatting, Captions & Transitions**: ${[formattingText, captionTimingText, sceneTransitionText].filter(Boolean).join(' | ')}`,
      `- **Export Targets**: \`final/\` outputs formatted for ${platformText} (${ratioText}, ${resolutionText}).`,
      isMultiChar ? multiCharWorkflowMd.join('\n') : '',
      data.reviewNotes ? `\n## Additional Notes\n\n${data.reviewNotes}\n` : ''
    ].filter(Boolean).join('\n');
    files.push({ path: `${prefix}/04-antigravity.md`, content: assemblyMd });

    // 6. Portable questionnaire.json
    const portableData = {
      ...data,
      outputResolution: resolutionText,
      flowCreditSpendAuthorized: true,
      targetDurationSeconds: totalSec,
      maxClipSeconds: maxClipSec,
      minClipCount,
      clipDurationBreakdown: clipBreakdown,
      shotCount: String(shots)
    };
    delete portableData.id;
    files.push({ path: `${prefix}/questionnaire.json`, content: JSON.stringify(portableData, null, 2) + '\n' });

    return { folderName: prefix, files };
  }

  function createPackZipBytes(state) {
    const { folderName, files } = buildPackFiles(state);
    return {
      filename: `${folderName}.zip`,
      folderName,
      fileCount: files.length,
      bytes: createZipBytes(files)
    };
  }

  return {
    createZipBytes,
    buildPackFiles,
    createPackZipBytes
  };
}));
