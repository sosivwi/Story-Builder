(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.StoryBuilderPdf = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Zero-dependency PDF 1.4 generator using built-in Helvetica / Helvetica-Bold
  // with WinAnsi encoding and exact byte-offset xref calculation.

  const PAGE_W = 612; // US Letter width in pt
  const PAGE_H = 792; // US Letter height in pt
  const MARGIN_X = 50;
  const CONTENT_W = PAGE_W - MARGIN_X * 2; // 512pt
  const TOP_Y = PAGE_H - 52;
  const BOTTOM_Y = 56;

  const HELVETICA_WIDTHS = {
    32: 278, 33: 278, 34: 355, 35: 556, 36: 556, 37: 889, 38: 667, 39: 191,
    40: 333, 41: 333, 42: 389, 43: 584, 44: 278, 45: 333, 46: 278, 47: 278,
    48: 556, 49: 556, 50: 556, 51: 556, 52: 556, 53: 556, 54: 556, 55: 556,
    56: 556, 57: 556, 58: 278, 59: 278, 60: 584, 61: 584, 62: 584, 63: 556,
    64: 1015, 65: 667, 66: 667, 67: 722, 68: 722, 69: 667, 70: 611, 71: 778,
    72: 722, 73: 278, 74: 500, 75: 667, 76: 556, 77: 833, 78: 722, 79: 778,
    80: 667, 81: 778, 82: 722, 83: 667, 84: 611, 85: 722, 86: 667, 87: 944,
    88: 667, 89: 667, 90: 611, 91: 278, 92: 278, 93: 278, 94: 469, 95: 556,
    96: 333, 97: 556, 98: 556, 99: 500, 100: 556, 101: 556, 102: 278, 103: 556,
    104: 556, 105: 222, 106: 222, 107: 500, 108: 222, 109: 833, 110: 556, 111: 556,
    112: 556, 113: 556, 114: 333, 115: 500, 116: 278, 117: 556, 118: 500, 119: 722,
    120: 500, 121: 500, 122: 500, 123: 334, 124: 260, 125: 334, 126: 584
  };

  function sanitizeWinAnsi(input) {
    if (input === null || input === undefined) return '';
    const text = String(input)
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\t/g, '  ')
      .replace(/[\u2018\u2019\u201A]/g, "'")
      .replace(/[\u201C\u201D\u201E]/g, '"')
      .replace(/[\u2013\u2014\u2212]/g, '-')
      .replace(/\u2026/g, '...')
      .replace(/\u2022/g, '-')
      .replace(/\u00A0/g, ' ');

    let out = '';
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      if (code === 10 || (code >= 32 && code <= 126) || (code >= 160 && code <= 255)) {
        out += text[i];
      } else {
        out += '?';
      }
    }
    return out;
  }

  function escapePdfText(text) {
    return text
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function latin1ToBytes(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i += 1) {
      out[i] = str.charCodeAt(i) & 0xff;
    }
    return out;
  }

  function concatUint8Arrays(arrays, totalLen) {
    const out = new Uint8Array(totalLen);
    let offset = 0;
    for (const chunk of arrays) {
      out.set(chunk, offset);
      offset += chunk.length;
    }
    return out;
  }

  function measureTextWidth(text, fontSize, isBold) {
    const boldFactor = isBold ? 1.07 : 1.0;
    let total = 0;
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      const w = HELVETICA_WIDTHS[code] || 560;
      total += w;
    }
    return (total / 1000) * fontSize * boldFactor;
  }

  function wrapText(rawText, maxWidth, fontSize, isBold) {
    const clean = sanitizeWinAnsi(rawText);
    if (!clean) return [];
    const paragraphs = clean.split('\n');
    const lines = [];

    for (const para of paragraphs) {
      const trimmed = para.trimEnd();
      if (!trimmed) {
        lines.push('');
        continue;
      }
      const words = trimmed.split(/\s+/);
      let current = '';

      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (measureTextWidth(candidate, fontSize, isBold) <= maxWidth) {
          current = candidate;
        } else if (!current) {
          let chunk = '';
          for (const ch of word) {
            if (measureTextWidth(chunk + ch, fontSize, isBold) > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          lines.push(current);
          if (measureTextWidth(word, fontSize, isBold) <= maxWidth) {
            current = word;
          } else {
            let chunk = '';
            for (const ch of word) {
              if (measureTextWidth(chunk + ch, fontSize, isBold) > maxWidth && chunk) {
                lines.push(chunk);
                chunk = ch;
              } else {
                chunk += ch;
              }
            }
            current = chunk;
          }
        }
      }
      if (current) lines.push(current);
    }
    return lines;
  }

  function formatTextValue(val, fallback = '(Not specified)') {
    if (Array.isArray(val)) {
      const filtered = val.map((item) => String(item || '').trim()).filter(Boolean);
      return filtered.length ? filtered.join(', ') : fallback;
    }
    const str = String(val === null || val === undefined ? '' : val).trim();
    return str || fallback;
  }

  function buildQuestionnaireSections(data) {
    const placements = Array.isArray(data.placements) && data.placements.length
      ? data.placements.join(', ')
      : '(None selected)';

    const castList = Array.isArray(data.cast) ? data.cast : [];
    const castText = castList.length
      ? castList
          .map((c, idx) => {
            const legacyIdParts = [
              c.identityAge ? `Age: ${c.identityAge}` : '',
              c.identityBuild ? `Build: ${c.identityBuild}` : '',
              c.identityFace ? `Face/Eyes: ${c.identityFace}` : '',
              c.identitySurface ? `Surface/Tone: ${c.identitySurface}` : '',
              c.identityHairHeadwear ? `Hair/Headwear: ${c.identityHairHeadwear}` : '',
              c.identityMarkers ? `Markers: ${c.identityMarkers}` : ''
            ].filter(Boolean);
            const fixedLookSummary = [c.fixedLookMarkers, legacyIdParts.join(' | ')]
              .map((v) => String(v || '').trim())
              .filter(Boolean)
              .join('; ');
            const outfitSummary = [
              c.outfitLeftRight,
              c.wardrobeLayers,
              c.wardrobeFootwear ? `Footwear: ${c.wardrobeFootwear}` : '',
              c.wardrobeAsymmetry ? `L/R Asymmetry: ${c.wardrobeAsymmetry}` : ''
            ].map((v) => String(v || '').trim()).filter(Boolean).join('; ');
            const avoidSummary = [c.avoidCastDrift, c.doNotChangeLock, c.antiBleedRules]
              .map((v) => String(v || '').trim())
              .filter(Boolean)
              .join('; ');
            const parts = [
              `${idx + 1}. ${formatTextValue(c.name, 'Unnamed Subject')} (${formatTextValue(c.subjectType, 'General')})`,
              c.appearance ? `   Appearance / Visuals: ${c.appearance}` : null,
              c.wardrobe ? `   Wardrobe / Framing: ${c.wardrobe}` : null,
              c.voice ? `   Voice / Delivery: ${c.voice}` : null,
              fixedLookSummary ? `   Fixed Look & Markers: ${fixedLookSummary}` : null,
              outfitSummary ? `   Outfit & Left/Right Details: ${outfitSummary}` : null,
              avoidSummary ? `   Avoid / Must Not Change: ${avoidSummary}` : null,
              c.verbatimAnchor ? `   Verbatim Anchor String: ${c.verbatimAnchor}` : null
            ].filter(Boolean);
            return parts.join('\n');
          })
          .join('\n\n')
      : '(No cast or visual subjects added yet)';

    const locationsList = Array.isArray(data.locations) ? data.locations : [];
    const locationsText = locationsList.length
      ? locationsList
          .map((loc, idx) => {
            const layoutSummary = [
              loc.layoutLandmarks,
              loc.locProportions,
              loc.locDoorsWindows,
              loc.locLandmarks,
              loc.mapLeft ? `Left: ${loc.mapLeft}` : '',
              loc.mapCenter ? `Center: ${loc.mapCenter}` : '',
              loc.mapRight ? `Right: ${loc.mapRight}` : '',
              loc.mapBack ? `Back: ${loc.mapBack}` : '',
              loc.mapReverseAngle ? `Reverse angle: ${loc.mapReverseAngle}` : ''
            ].map((v) => String(v || '').trim()).filter(Boolean).join('; ');
            const lightingSummary = [loc.lightingTimeNotes, loc.locSceneState, loc.lightAxisLock]
              .map((v) => String(v || '').trim())
              .filter(Boolean)
              .join('; ');
            const avoidSummary = String(loc.avoidMustNotChange || loc.locExclusions || '').trim();
            const parts = [
              `${idx + 1}. ${formatTextValue(loc.name, 'Unnamed Location')}`,
              loc.environment ? `   Setting: ${loc.environment}` : null,
              loc.lighting ? `   Lighting / Time: ${loc.lighting}` : null,
              loc.paletteProps ? `   Palette & Props: ${loc.paletteProps}` : null,
              loc.continuityNotes ? `   Continuity Lock: ${loc.continuityNotes}` : null,
              layoutSummary ? `   Key Layout & Landmarks: ${layoutSummary}` : null,
              lightingSummary ? `   Lighting & Time Lock: ${lightingSummary}` : null,
              avoidSummary ? `   Avoid / Must Not Change: ${avoidSummary}` : null
            ].filter(Boolean);
            return parts.join('\n');
          })
          .join('\n\n')
      : '(No locations added yet)';

    const projectTypeText = data.customProjectType && String(data.customProjectType).trim()
      ? (data.projectType && data.projectType !== 'Custom / Freeform'
        ? `${data.projectType} - ${String(data.customProjectType).trim()}`
        : String(data.customProjectType).trim())
      : formatTextValue(data.projectType);

    const platformList = Array.isArray(data.platforms) ? [...data.platforms] : [];
    if (data.customPlatform && String(data.customPlatform).trim()) {
      platformList.push(String(data.customPlatform).trim());
    }
    const combinedPlatforms = platformList.length ? platformList.join(', ') : '(None selected)';

    const primaryRatioText = data.customAspectRatio && String(data.customAspectRatio).trim()
      ? (data.primaryAspectRatio
        ? `${data.primaryAspectRatio} | Custom: ${String(data.customAspectRatio).trim()}`
        : String(data.customAspectRatio).trim())
      : formatTextValue(data.primaryAspectRatio);

    const topicPillarText = data.customTopicPillar && String(data.customTopicPillar).trim()
      ? (data.topicPillar && data.topicPillar !== 'Custom / Freeform'
        ? `${data.topicPillar} (${String(data.customTopicPillar).trim()})`
        : String(data.customTopicPillar).trim())
      : formatTextValue(data.topicPillar);

    const hookStyleText = data.customHookStyle && String(data.customHookStyle).trim()
      ? (data.hookStyle && data.hookStyle !== 'Custom hook style'
        ? `${data.hookStyle} (${String(data.customHookStyle).trim()})`
        : String(data.customHookStyle).trim())
      : formatTextValue(data.hookStyle);

    const isUgc = data.projectType === 'AI UGC Ad Producer'
      || data.ugcMode === true
      || Boolean(String(data.ugcProduct || '').trim())
      || Boolean(String(data.ugcAudience || '').trim())
      || Boolean(String(data.ugcProblemMoment || '').trim());

    const ugcVisualText = [data.ugcVisualSource, data.ugcVisualNotes]
      .map((v) => String(v || '').trim())
      .filter(Boolean)
      .join(' - ');

    const isSeries = data.projectType === 'Continuing series episode' || Boolean(String(data.seriesName || '').trim());
    const scriptLockActive = data.step4SourceMode === 'script' && data.scriptLockVerbatim !== false;
    const autoSlug = formatTextValue(data.packSlug, formatTextValue(data.title, 'Auto-generated from title'));
    const isVerticalTarget = /9:16|Dual-ratio/i.test(primaryRatioText) || /\b(Instagram|Facebook|TikTok)\b/i.test(combinedPlatforms);
    const formattingNotesPdf = [
      String(data.platformFormattingNotes || '').trim(),
      isVerticalTarget ? 'Keep subjects and captions centered inside 9:16 safe margins.' : ''
    ].filter(Boolean).join(' ');
    const captionTimingPdf = formatTextValue(
      data.captionTimingNotes,
      'Sync spoken lines to 2-4 word readable caption chunks and brief title callouts inside safe margins.'
    );
    const shotFramingPdf = formatTextValue(
      data.shotFramingRules,
      'Use brisk opening cuts (1.5-2.5s), vary shot sizes and angles across cuts, hold a steady final beat, and trim clip tails before morphing drift.'
    );
    const disclosurePdf = formatTextValue(
      data.disclosureNotes,
      'Enable YouTube altered/synthetic content and Meta AI info disclosures where realistic AI visuals or voices are used; keep claims accurate.'
    );

    const sections = [
      {
        title: '1. Project Type & Series Continuity',
        items: [
          { q: 'Project Type', a: projectTypeText },
          { q: 'Pack Folder Slug', a: autoSlug },
          ...(data.seriesName ? [{ q: 'Series Name', a: String(data.seriesName).trim() }] : []),
          ...(data.episodeLabel ? [{ q: 'Episode Number / Label', a: String(data.episodeLabel).trim() }] : []),
          ...(isSeries ? [{ q: 'Series Continuity (Auto)', a: 'Reuse existing cast, voice profiles, locations, lighting style, and established tone across episodes.' }] : []),
          ...(data.continuityNotes ? [{ q: 'Prior Series Continuity Notes', a: String(data.continuityNotes).trim() }] : [])
        ]
      }
    ];

    if (isUgc) {
      sections.push({
        title: '1B. AI UGC Ad Producer Intake',
        items: [
          { q: 'UGC Ad Producer Mode', a: 'Active (apply ugc-ad-producer & pack-builder rules)' },
          { q: '1. Product & What It Does (Supplied Facts Only)', a: formatTextValue(data.ugcProduct) },
          { q: '2. Target Person / Viewer', a: formatTextValue(data.ugcAudience) },
          { q: '3. Moment They Feel the Problem', a: formatTextValue(data.ugcProblemMoment) },
          { q: '4. What Can Be Shown on Screen', a: ugcVisualText || '(Not specified)' },
          { q: 'UGC Script & Prompt Rules', a: 'Voice-note pacing (~3 spoken words/sec), strictly supplied facts only, zero invented stats/results/reviews, zero buzzwords (no "cinematic" or "8K").' }
        ]
      });
    }

    sections.push(
      {
        title: '2. Target Platforms, Format & Aspect Ratios',
        items: [
          { q: 'Target Platforms', a: combinedPlatforms },
          { q: 'Target Video Resolution', a: formatTextValue(data.outputResolution, '1080p') },
          { q: 'Primary Aspect Ratio', a: primaryRatioText },
          ...(data.secondaryAspectRatio && data.secondaryAspectRatio !== 'None (Single ratio only)'
            ? [{ q: 'Secondary / Adapted Aspect Ratio', a: String(data.secondaryAspectRatio).trim() }]
            : []),
          { q: 'Vertical Safe-Framing & Captions (Auto)', a: formattingNotesPdf },
          { q: 'Spoken Line & Caption Timing (Auto)', a: captionTimingPdf }
        ]
      },
      {
        title: '3. Length, Pacing & Shot Count',
        items: (() => {
          const genLib = (typeof window !== 'undefined' && window.StoryBuilderGenerator)
            || (typeof require === 'function' ? (() => { try { return require('./generator.js'); } catch (_) { return null; } })() : null);
          const maxClipSec = Math.max(2, Math.min(60, Math.round(Number(data.maxClipSeconds) || 15)));
          const totalSec = Number(data.targetDurationSeconds) > 0
            ? Math.round(Number(data.targetDurationSeconds))
            : (genLib && typeof genLib.parseDurationSeconds === 'function' ? genLib.parseDurationSeconds(data.mainLength, data.sceneCount, data.shotCount) : '(Derived on export)');
          const plan = typeof totalSec === 'number' && genLib && typeof genLib.computeClipPlan === 'function'
            ? genLib.computeClipPlan(data.mainLength, data.sceneCount, data.shotCount, maxClipSec)
            : null;
          const minClipsNeeded = typeof totalSec === 'number' ? Math.max(1, Math.ceil(totalSec / maxClipSec)) : '?';
          const effectiveShots = plan ? plan.clipCount : Math.max(Number(data.shotCount) || 1, typeof minClipsNeeded === 'number' ? minClipsNeeded : 1);
          const maxClipLabel = maxClipSec === 15
            ? '15s max (Omni Flash 1.2 default)'
            : (maxClipSec === 8 ? '8s max (Veo 3.1)' : `${maxClipSec}s max (Custom)`);
          return [
            { q: 'Main Video Target Length', a: formatTextValue(data.mainLength) },
            { q: 'Target Duration (Exact Seconds)', a: `${totalSec}s` },
            { q: 'Max Single-Clip Generation Limit', a: `${maxClipLabel} (ceiling only — shorter clips allowed per shot pacing; minimum ${minClipsNeeded} clips required)` },
            { q: 'Minimum Required Clips (ceil(target / max))', a: `${minClipsNeeded} clips` },
            { q: 'Short-Form Cut Target Length', a: formatTextValue(data.shortLength, '(N/A)') },
            { q: 'Estimated Scene Count', a: formatTextValue(data.sceneCount) },
            { q: 'Calculated Clip / Shot Count', a: plan ? `${effectiveShots} clips (${plan.rangeLabel}, <= ${maxClipSec}s ceiling · ${totalSec}s total)` : String(effectiveShots) },
            { q: 'Per-Clip Duration Breakdown', a: plan ? plan.breakdown : formatTextValue(data.clipDurationBreakdown) },
            ...(data.pacingNotes ? [{ q: 'Pacing Feel Notes', a: String(data.pacingNotes).trim() }] : []),
            { q: 'Shot Pacing & Framing Rules (Auto)', a: shotFramingPdf },
            { q: 'Target vs. Assembled Duration Rule', a: `Treat ${maxClipSec}s strictly as an upper ceiling per clip (shorter clips encouraged for pacing), keep every generated clip <= ${maxClipSec}s, and ensure total assembled runtime matches ${totalSec}s instead of falling short.` }
          ];
        })()
      },
      {
        title: '4. Topic, Concept & Outline Notes',
        items: [
          { q: 'Starting Point', a: data.step4SourceMode === 'script' ? 'I already have a script' : 'Start from a 1-line idea' },
          ...(scriptLockActive ? [{ q: 'Script Lock', a: "SCRIPT LOCK: Keep the user's dialogue/narration verbatim — do not rewrite or paraphrase lines." }] : []),
          { q: 'Topic Pillar / Niche', a: topicPillarText },
          ...(data.roughIdea ? [{ q: '1-Line Rough Idea', a: String(data.roughIdea).trim() }] : []),
          ...(data.customHookStyle || (data.hookStyle && !['Auto hook matched to topic', 'Question / Curiosity'].includes(data.hookStyle))
            ? [{ q: 'Hook Style', a: hookStyleText }]
            : []),
          { q: 'Working Video Title', a: formatTextValue(data.title) },
          ...(data.coreConcept ? [{ q: 'Core Topic & Viewer Takeaway', a: String(data.coreConcept).trim() }] : []),
          ...(data.openingHook ? [{ q: 'Opening Hook (First 3-5 Seconds)', a: String(data.openingHook).trim() }] : []),
          { q: data.step4SourceMode === 'script' ? 'Script (Pasted)' : 'Scene-by-Scene Outline & Key Beats', a: formatTextValue(data.outlineNotes) },
          ...(data.closingCta ? [{ q: 'Closing Summary & Call to Action', a: String(data.closingCta).trim() }] : [])
        ]
      },
      {
        title: '5. Style, Guardrails & Post-Production Rules',
        items: [
          {
            q: 'Channel / Content Guardrail Presets',
            a: Array.isArray(data.channelGuardrails) && data.channelGuardrails.length
              ? data.channelGuardrails.join(', ')
              : (data.wellnessGuardrails === true ? 'Health & Wellness' : 'None / Custom Only')
          },
          ...(data.customRules ? [{ q: 'Custom Channel Rules', a: String(data.customRules).trim() }] : []),
          {
            q: 'Cartoon Visual Style Preset',
            a: data.cartoonStylePreset === 'ink-cartoon-shorts'
              ? 'Ink Cartoon Shorts (bold linework, expressive character/framing cadence, clean color contrast, no-text/no-watermark/no-morphing guardrails)'
              : (data.cartoonStylePreset === 'stylized-narrative-cartoon'
                ? 'Stylized Narrative Cartoon (multi-location continuity, recurring character/prop/vehicle consistency, clear caption timing, smooth scene transitions)'
                : 'None / Standard')
          },
          ...(data.referenceVideoFormula && data.referenceVideoFormula !== 'none'
            ? [{
              q: 'Reference Video Formula',
              a: (() => {
                const genLib = (typeof window !== 'undefined' && window.StoryBuilderGenerator)
                  || (typeof require === 'function' ? (() => { try { return require('./generator.js'); } catch (_) { return null; } })() : null);
                const f = genLib && genLib.REFERENCE_VIDEO_FORMULAS && genLib.REFERENCE_VIDEO_FORMULAS[data.referenceVideoFormula];
                return f ? `${f.label} — ${f.summary}` : String(data.referenceVideoFormula);
              })()
            }]
            : []),
          { q: 'Art / Animation Medium', a: formatTextValue(data.visualMedium) },
          { q: 'Visual Integrity Guardrails (Auto)', a: Array.isArray(data.visualGuardrails) && data.visualGuardrails.length ? data.visualGuardrails.join(', ') : 'No unrequested baked-in text, No watermarks or corner badges, Avoid limb/prop morphing drift' },
          ...(data.visualColorLighting ? [{ q: 'Extra Visual / Lighting Notes', a: String(data.visualColorLighting).trim() }] : []),
          { q: 'Music, Watermark & End Card Request', a: formatTextValue(data.brandingMusicNotes, 'None requested (omit unrequested music/watermark/end card)') },
          ...(data.sfxMusicBalance ? [{ q: 'SFX & Music Balance', a: String(data.sfxMusicBalance).trim() }] : []),
          { q: 'Synthetic-Media Disclosure & Accuracy (Auto)', a: disclosurePdf }
        ]
      },
      {
        title: '6. Voice & Delivery',
        items: [
          { q: 'Voice Type (Male / Female)', a: formatTextValue(data.voiceGender, 'Open / Either') },
          { q: 'Voice Tone / Vibe', a: formatTextValue(data.voiceStyle) },
          { q: 'Pacing / Delivery Speed or Words/Sec Target', a: formatTextValue(data.voicePace) },
          { q: 'Emotional Delivery', a: formatTextValue(data.voiceEmotion) },
          { q: 'Vocal Style / Accent Notes', a: formatTextValue(data.voiceAccentNotes) },
          { q: 'Per-Scene / Voice-Note Delivery Instructions', a: formatTextValue(data.voiceDeliveryNotes) }
        ]
      },
      {
        title: '7. Cast & Visual Subjects',
        items: [
          { q: 'Character / Reference Sheet Lock', a: formatTextValue(data.characterRefLock) },
          { q: 'Cast, Presenters & Visual Subjects', a: castText }
        ]
      },
      {
        title: '8. Locations & Settings',
        items: [
          { q: 'Recurring Prop, Location & Vehicle Continuity', a: formatTextValue(data.recurringContinuityNotes) },
          { q: 'Locations, Lighting & Set Details', a: locationsText }
        ]
      },
      {
        title: '9. Camera Movements & Production Notes',
        items: [
          { q: 'One-Move-Per-Shot Camera Rule', a: data.oneMovePerShotRule === false ? 'Disabled (combined camera moves allowed)' : 'Enabled (1 camera movement per shot; keep camera motion separate from scene/subject description)' },
          {
            q: 'Camera Movement Presets (Speed, Framing & End-State)',
            a: formatTextValue(
              data.cameraMovementNotes,
              Array.isArray(data.selectedCameraMovements) && data.selectedCameraMovements.length
                ? data.selectedCameraMovements.join(', ')
                : '(None selected)'
            )
          },
          { q: 'Clip Audio Return Mode', a: formatTextValue(data.clipAudioMode, 'With audio (dialogue / ambient SFX)') },
          { q: 'Scene-to-Scene Transition Notes', a: formatTextValue(data.sceneTransitionNotes) },
          { q: 'Multi-Tool Workflow & Clip Safety (Auto)', a: 'Generate one scene at a time in your chosen tool (Google Flow, Higgsfield, Kling, Runway, Seedance, etc.), match aspect ratio & Ref 1->2->3 order, keep clips/ originals untouched, trim in work/ before morphing drift, and run full A/V QA.' },
          ...(data.flowNotes ? [{ q: 'Legacy Generation Notes', a: String(data.flowNotes).trim() }] : []),
          { q: 'Production or Revision Notes', a: formatTextValue(data.reviewNotes) },
          { q: 'Submission ID & Timestamp', a: `${formatTextValue(data.id, 'Standalone export')} | ${formatTextValue(data.updatedAt || new Date().toISOString())}` }
        ]
      }
    );

    return sections;
  }

  function generateQuestionnairePdfBytes(data) {
    const pages = [];
    let cmds = [];
    let y = TOP_Y;

    function startNewPage() {
      if (cmds.length) pages.push(cmds);
      cmds = [];
      y = TOP_Y;
    }

    function ensureSpace(requiredHeight) {
      if (y - requiredHeight < BOTTOM_Y) {
        startNewPage();
      }
    }

    function drawLine(x1, y1, x2, y2, r, g, b, width = 0.75) {
      cmds.push(`${width.toFixed(2)} w ${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} RG ${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`);
    }

    function drawRect(x, yBottom, w, h, r, g, b) {
      cmds.push(`${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} rg ${x.toFixed(1)} ${yBottom.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
    }

    function drawText(text, x, yPos, fontRef, fontSize, r, g, b) {
      const safe = escapePdfText(sanitizeWinAnsi(text));
      cmds.push(`BT /${fontRef} ${fontSize.toFixed(1)} Tf ${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} rg ${x.toFixed(1)} ${yPos.toFixed(1)} Td (${safe}) Tj ET`);
    }

    const titleText = formatTextValue(data.title, 'Untitled Video Project Pack');
    const titleLines = wrapText(titleText, CONTENT_W - 28, 17, true);
    const platformsSummary = Array.isArray(data.platforms) && data.platforms.length
      ? data.platforms.join(', ')
      : 'No platform selected';
    const ratioSummary = formatTextValue(data.primaryAspectRatio, 'Unspecified ratio');
    const ugcTag = (data.projectType === 'AI UGC Ad Producer' || data.ugcMode === true) ? ' | Mode: AI UGC Ad Producer' : '';
    const subtitleText = `Pack Questionnaire | Platforms: ${platformsSummary} | Ratio: ${ratioSummary}${ugcTag}`;
    const subtitleLines = wrapText(subtitleText, CONTENT_W - 28, 9.5, false);

    const bannerHeight = 26 + titleLines.length * 21 + subtitleLines.length * 13;
    const bannerBottom = y - bannerHeight;
    drawRect(MARGIN_X, bannerBottom, CONTENT_W, bannerHeight, 0.94, 0.96, 0.99);
    drawRect(MARGIN_X, bannerBottom + bannerHeight - 4, CONTENT_W, 4, 0.15, 0.33, 0.83);

    let headerY = bannerBottom + bannerHeight - 22;
    for (const line of titleLines) {
      drawText(line, MARGIN_X + 14, headerY, 'F2', 17, 0.09, 0.11, 0.15);
      headerY -= 21;
    }
    for (const line of subtitleLines) {
      drawText(line, MARGIN_X + 14, headerY, 'F1', 9.5, 0.32, 0.36, 0.44);
      headerY -= 13;
    }

    y = bannerBottom - 20;

    const sections = buildQuestionnaireSections(data);

    for (const section of sections) {
      ensureSpace(68);
      drawText(section.title, MARGIN_X, y, 'F2', 12, 0.15, 0.33, 0.83);
      y -= 6;
      drawLine(MARGIN_X, y, MARGIN_X + CONTENT_W, y, 0.84, 0.87, 0.92, 0.8);
      y -= 16;

      for (const item of section.items) {
        const qLines = wrapText(item.q, CONTENT_W, 9.5, true);
        const isEmptyAnswer = [
          '(Not specified)',
          '(None selected)',
          '(Selected from preset or manual)',
          '(Standalone / N/A)',
          '(N/A)',
          '(New standalone project)',
          '(Single aspect ratio only)',
          '(No cast or visual subjects added yet)',
          '(No locations added yet)'
        ].includes(item.a);
        const aLines = wrapText(item.a, CONTENT_W - 8, 10, false);

        const minBlockHeight = qLines.length * 13 + Math.min(aLines.length, 3) * 14 + 12;
        ensureSpace(minBlockHeight);

        for (const qLine of qLines) {
          ensureSpace(15);
          drawText(qLine, MARGIN_X, y, 'F2', 9.5, 0.22, 0.26, 0.34);
          y -= 13;
        }

        for (const aLine of aLines) {
          ensureSpace(16);
          if (aLine === '') {
            y -= 7;
            continue;
          }
          const color = isEmptyAnswer ? [0.46, 0.50, 0.57] : [0.09, 0.11, 0.15];
          drawText(aLine, MARGIN_X + 8, y, 'F1', 10, color[0], color[1], color[2]);
          y -= 14;
        }

        y -= 8;
      }

      y -= 6;
    }

    if (cmds.length) pages.push(cmds);

    const totalPages = pages.length;
    const pageStreams = pages.map((pageCmds, index) => {
      const footerCredit = sanitizeWinAnsi('Created with Story Builder by Savvy Collectives — https://mystorybuilder.vercel.app');
      const footerCmds = [
        `0.60 w 0.84 0.87 0.92 RG ${MARGIN_X.toFixed(1)} 40.0 m ${(MARGIN_X + CONTENT_W).toFixed(1)} 40.0 l S`,
        `BT /F1 8.5 Tf 0.45 0.49 0.56 rg ${MARGIN_X.toFixed(1)} 27.0 Td (${escapePdfText(footerCredit)}) Tj ET`,
        `BT /F1 8.5 Tf 0.45 0.49 0.56 rg ${(MARGIN_X + CONTENT_W - 55).toFixed(1)} 27.0 Td (${escapePdfText(`Page ${index + 1} of ${totalPages}`)}) Tj ET`
      ];
      return pageCmds.concat(footerCmds).join('\n');
    });

    const objects = [];
    const pageObjectIds = [];

    objects[1] = '';
    objects[2] = '';
    objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';

    let nextId = 5;
    for (const streamText of pageStreams) {
      const pageId = nextId++;
      const contentId = nextId++;
      pageObjectIds.push(pageId);

      const streamBytes = latin1ToBytes(streamText);
      objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
      objects[contentId] = `<< /Length ${streamBytes.length} >>\nstream\n${streamText}\nendstream`;
    }

    objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objects[2] = `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>`;

    const chunks = [];
    const offsets = [0];
    let bytePos = 0;

    function pushStr(str) {
      const bytes = latin1ToBytes(str);
      chunks.push(bytes);
      bytePos += bytes.length;
    }

    pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    for (let id = 1; id < objects.length; id += 1) {
      offsets[id] = bytePos;
      pushStr(`${id} 0 obj\n${objects[id]}\nendobj\n`);
    }

    const xrefPos = bytePos;
    pushStr(`xref\n0 ${objects.length}\n`);
    pushStr('0000000000 65535 f \n');
    for (let id = 1; id < objects.length; id += 1) {
      const offStr = String(offsets[id]).padStart(10, '0');
      pushStr(`${offStr} 00000 n \n`);
    }

    pushStr(`trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`);

    return concatUint8Arrays(chunks, bytePos);
  }

  return {
    buildQuestionnaireSections,
    generateQuestionnairePdfBytes
  };
}));
