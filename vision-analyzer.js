/**
 * CropGuard Vision Analyzer
 * Performs client-side HTML5 Canvas pixel/HSV segmentation, foliage verification,
 * lesion-heatmap rendering, and transparent multi-factor disease scoring.
 * Also supports optional user-supplied Gemini API multimodal verification.
 */
(function (global) {
  'use strict';

  const ANALYSIS_SIZE = 224;

  /**
   * Converts RGB (0..255) to HSV (H: 0..360, S: 0..1, V: 0..1).
   */
  function rgbToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const delta = max - min;

    let h = 0;
    if (delta > 1e-5) {
      if (max === rn) {
        h = 60 * (((gn - bn) / delta) % 6);
      } else if (max === gn) {
        h = 60 * ((bn - rn) / delta + 2);
      } else {
        h = 60 * ((rn - gn) / delta + 4);
      }
    }
    if (h < 0) h += 360;
    const s = max === 0 ? 0 : delta / max;
    const v = max;
    return { h, s, v };
  }

  /**
   * Classifies a single pixel into agronomic tissue classes or background.
   */
  function classifyPixel(r, g, b) {
    const { h, s, v } = rgbToHsv(r, g, b);
    const exG = 2 * g - r - b;

    // Exclude near-pure black shadows, blown-out pure white glare, or cool blue sky
    if (v < 0.08) return 'background';
    if (v > 0.96 && s < 0.05) return 'background';
    if (h > 175 && h < 265 && s > 0.18) return 'background';

    // Powdery / whitish fungal coating on leaf (bright, low saturation, not blown-out background)
    if (v >= 0.58 && v <= 0.95 && s < 0.19) {
      return 'whitePowder';
    }

    // Healthy chlorophyll green (including warm sunlit green leaves where G clearly leads R/B)
    if ((h >= 66 && h <= 165 && s >= 0.16 && v >= 0.16 && g >= r * 0.94) || (exG > 14 && h >= 56 && h <= 170)) {
      return 'healthyGreen';
    }

    // Yellowing / chlorosis (true yellow / pale amber where R approaches or exceeds G)
    if (h >= 36 && h < 66 && s >= 0.24 && v >= 0.30 && r >= g * 0.92) {
      return 'yellowChlorosis';
    }

    // Orange / rust pustules
    if (h >= 12 && h < 38 && s >= 0.36 && v >= 0.28 && r > g * 1.25) {
      return 'orangeRust';
    }

    // Dark brown / black necrotic lesions & blight spots (avoid neutral dark soil/shadow)
    if ((h >= 5 && h < 44 && v >= 0.08 && v < 0.40 && s >= 0.18 && r > b * 1.2) || (v >= 0.08 && v < 0.22 && s >= 0.12 && r > b * 1.15)) {
      return 'brownNecrosis';
    }

    // Gray-olive / water-soaked / Botrytis mold tones
    if (s >= 0.08 && s < 0.26 && v >= 0.25 && v < 0.62) {
      return 'grayMold';
    }

    return 'other';
  }

  /**
   * Scores how well an observed metric fits a [min, max] expected interval.
   */
  function rangeFitScore(value, [min, max]) {
    if (value >= min && value <= max) return 1.0;
    const span = Math.max(0.08, max - min);
    const dist = value < min ? min - value : value - max;
    return Math.max(0, 1 - dist / (span * 1.65));
  }

  /**
   * Runs local canvas pixel segmentation & generates an overlay canvas highlighting detected symptom areas.
   */
  function analyzeImageElement(imgElement) {
    const canvas = document.createElement('canvas');
    canvas.width = ANALYSIS_SIZE;
    canvas.height = ANALYSIS_SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imgElement, 0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);

    const imgData = ctx.getImageData(0, 0, ANALYSIS_SIZE, ANALYSIS_SIZE);
    const data = imgData.data;

    // Overlay buffer
    const overlayCanvas = document.createElement('canvas');
    overlayCanvas.width = ANALYSIS_SIZE;
    overlayCanvas.height = ANALYSIS_SIZE;
    const overlayCtx = overlayCanvas.getContext('2d');
    const overlayImg = overlayCtx.createImageData(ANALYSIS_SIZE, ANALYSIS_SIZE);
    const oData = overlayImg.data;

    const counts = {
      healthyGreen: 0,
      yellowChlorosis: 0,
      brownNecrosis: 0,
      orangeRust: 0,
      whitePowder: 0,
      grayMold: 0,
      other: 0,
      background: 0
    };

    let weightedTotal = 0;
    let lesionTransitions = 0;
    let prevClass = 'background';

    for (let y = 0; y < ANALYSIS_SIZE; y++) {
      for (let x = 0; x < ANALYSIS_SIZE; x++) {
        const idx = (y * ANALYSIS_SIZE + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        const cls = classifyPixel(r, g, b);

        // Center-weighted bias (subject leaf sits near center; outer bokeh/soil background is down-weighted)
        const dx = (x - ANALYSIS_SIZE / 2) / (ANALYSIS_SIZE / 2);
        const dy = (y - ANALYSIS_SIZE / 2) / (ANALYSIS_SIZE / 2);
        const r2 = dx * dx + dy * dy;
        const weight = r2 < 0.42 ? 1.85 : r2 < 0.80 ? 0.95 : 0.35;

        counts[cls] += weight;

        if (cls !== 'background' && cls !== 'other') {
          weightedTotal += weight;
        }
        if (
          x > 0 &&
          cls !== prevClass &&
          cls !== 'background' &&
          prevClass !== 'background'
        ) {
          lesionTransitions++;
        }
        prevClass = cls;

        // Paint semi-transparent diagnostic overlay mask
        oData[idx] = r;
        oData[idx + 1] = g;
        oData[idx + 2] = b;
        oData[idx + 3] = 255;

        if (cls === 'yellowChlorosis') {
          oData[idx] = Math.min(255, Math.round(r * 0.4 + 245 * 0.6));
          oData[idx + 1] = Math.min(255, Math.round(g * 0.4 + 205 * 0.6));
          oData[idx + 2] = Math.round(b * 0.35);
        } else if (cls === 'brownNecrosis') {
          oData[idx] = Math.min(255, Math.round(r * 0.3 + 220 * 0.7));
          oData[idx + 1] = Math.round(g * 0.25 + 45 * 0.7);
          oData[idx + 2] = Math.round(b * 0.25 + 45 * 0.7);
        } else if (cls === 'orangeRust') {
          oData[idx] = Math.min(255, Math.round(r * 0.25 + 255 * 0.75));
          oData[idx + 1] = Math.round(g * 0.3 + 125 * 0.7);
          oData[idx + 2] = Math.round(b * 0.2);
        } else if (cls === 'whitePowder') {
          oData[idx] = Math.round(r * 0.35 + 165 * 0.65);
          oData[idx + 1] = Math.round(g * 0.35 + 220 * 0.65);
          oData[idx + 2] = Math.min(255, Math.round(b * 0.35 + 255 * 0.65));
        } else if (cls === 'grayMold') {
          oData[idx] = Math.round(r * 0.35 + 170 * 0.65);
          oData[idx + 1] = Math.round(g * 0.35 + 120 * 0.65);
          oData[idx + 2] = Math.min(255, Math.round(b * 0.35 + 215 * 0.65));
        }
      }
    }

    overlayCtx.putImageData(overlayImg, 0, 0);

    const totalAll = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    const plantCoverage = weightedTotal / totalAll;
    const denom = Math.max(weightedTotal, 1);

    // Note: whitePowder can come from bright background edges if coverage is low; keep raw ratios clean
    const metrics = {
      plantCoverage,
      healthyGreen: counts.healthyGreen / denom,
      yellowChlorosis: counts.yellowChlorosis / denom,
      brownNecrosis: counts.brownNecrosis / denom,
      orangeRust: counts.orangeRust / denom,
      whitePowder: counts.whitePowder / denom,
      grayMold: counts.grayMold / denom,
      lesionContrast: Math.min(1, lesionTransitions / (ANALYSIS_SIZE * ANALYSIS_SIZE * 0.14))
    };

    return {
      metrics,
      overlayDataUrl: overlayCanvas.toDataURL('image/png')
    };
  }

  /**
   * Ranks candidate diseases based on image visual metrics + selected crop + symptom tags.
   */
  function diagnose({ metrics, selectedCrop = 'auto', selectedTags = [] }) {
    const { DISEASES } = global.CropGuard.DB;

    const lowPlantWarning =
      metrics.plantCoverage < 0.18 || (metrics.healthyGreen < 0.04 && metrics.yellowChlorosis < 0.05 && metrics.brownNecrosis < 0.05);

    const scored = DISEASES.map((disease) => {
      const sig = disease.visualSignature;

      // Weighted visual feature similarity
      const featureWeights = {
        healthyGreen: 1.5,
        yellowChlorosis: 1.4,
        brownNecrosis: 1.7,
        orangeRust: 1.9,
        whitePowder: 1.8,
        grayMold: 1.3,
        lesionContrast: 0.9
      };

      let visualSum = 0;
      let weightTotal = 0;
      for (const [key, w] of Object.entries(featureWeights)) {
        visualSum += rangeFitScore(metrics[key], sig[key]) * w;
        weightTotal += w;
      }
      let score = (visualSum / weightTotal) * 68;

      // Distinctive visual boosters / penalties so dominant signatures separate clearly
      if (disease.id === 'wheat-leaf-rust' && metrics.orangeRust >= 0.07) {
        score += Math.min(20, metrics.orangeRust * 110);
      }
      if (disease.id === 'powdery-mildew' && metrics.whitePowder >= 0.14) {
        score += Math.min(20, metrics.whitePowder * 65);
      }
      if (disease.id === 'healthy') {
        if (metrics.brownNecrosis > 0.11 || metrics.orangeRust > 0.07 || metrics.whitePowder > 0.14 || metrics.yellowChlorosis > 0.22) {
          score -= 30;
        } else if (metrics.healthyGreen >= 0.58 && metrics.brownNecrosis <= 0.08 && metrics.whitePowder <= 0.10 && selectedTags.length === 0) {
          score += 24;
        }
      }
      if (disease.id === 'cotton-leaf-curl' && selectedTags.length === 0 && metrics.yellowChlorosis < 0.20) {
        score -= 14;
      }

      // Crop matching bonus or penalty
      let cropMatch = 'general';
      if (selectedCrop !== 'auto') {
        if (disease.crops.includes(selectedCrop)) {
          score += 18;
          cropMatch = 'exact';
        } else if (disease.crops.includes('auto')) {
          score += 5;
          cropMatch = 'general';
        } else {
          score -= 22;
          cropMatch = 'mismatch';
        }
      }

      // User symptom tag alignment
      let matchedTags = [];
      if (selectedTags.length > 0) {
        matchedTags = selectedTags.filter((t) => disease.tags.includes(t));
        score += matchedTags.length * 9;
        if (disease.id === 'healthy' && selectedTags.length > 0) {
          score -= 24;
        }
      }

      const confidence = Math.max(8, Math.min(97, Math.round(score)));

      // Build human-readable "Why this matched" explanation
      const reasons = [];
      if (cropMatch === 'exact') {
        reasons.push(`Commonly affects ${selectedCrop} crops`);
      }
      if (metrics.orangeRust >= 0.07 && sig.orangeRust[1] >= 0.2) {
        reasons.push(`Detected ${Math.round(metrics.orangeRust * 100)}% rust-orange pustule hues`);
      }
      if (metrics.brownNecrosis >= 0.10 && sig.brownNecrosis[1] >= 0.25) {
        reasons.push(`Detected ${Math.round(metrics.brownNecrosis * 100)}% dark necrotic spotting/lesions`);
      }
      if (metrics.yellowChlorosis >= 0.12 && sig.yellowChlorosis[1] >= 0.25) {
        reasons.push(`Detected ${Math.round(metrics.yellowChlorosis * 100)}% yellow chlorotic halos/tissue`);
      }
      if (metrics.whitePowder >= 0.14 && sig.whitePowder[1] >= 0.2) {
        reasons.push(`Detected ${Math.round(metrics.whitePowder * 100)}% pale powdery surface tones`);
      }
      if (metrics.grayMold >= 0.14 && sig.grayMold[1] >= 0.25) {
        reasons.push(`Detected ${Math.round(metrics.grayMold * 100)}% gray-olive blighted zones`);
      }
      if (disease.id === 'healthy' && metrics.healthyGreen >= 0.65) {
        reasons.push(`Strong chlorophyll green coverage (${Math.round(metrics.healthyGreen * 100)}%)`);
      }
      if (matchedTags.length > 0) {
        reasons.push(`Matches your selected symptom tags (${matchedTags.join(', ')})`);
      }
      if (reasons.length === 0) {
        reasons.push('Partial color profile overlap; verify symptoms visually below');
      }

      return {
        disease,
        confidence,
        cropMatch,
        reasons
      };
    });

    scored.sort((a, b) => b.confidence - a.confidence);

    return {
      lowPlantWarning,
      metrics,
      topMatches: scored.slice(0, 3),
      allRanked: scored
    };
  }

  /**
   * Optional multimodal Gemini API check if the farmer supplies their own API key.
   */
  async function analyzeWithGeminiApi({ apiKey, base64Image, mimeType, selectedCrop, selectedTags }) {
    const prompt = [
      'You are an experienced agricultural extension plant pathologist.',
      `The farmer uploaded a crop photo${selectedCrop && selectedCrop !== 'auto' ? ` (Crop: ${selectedCrop})` : ''}.`,
      selectedTags.length ? `Observed symptoms selected by farmer: ${selectedTags.join(', ')}.` : '',
      'Identify the 1-3 most likely diseases, pests, or abiotic nutrient deficiencies visible in the image.',
      'Be honest if image quality is unclear or if the plant looks healthy.',
      'Provide concise practical response in plain sections: 1) Most Likely Diagnosis & Confidence, 2) Key Visual Clues Observed, 3) Immediate Field Actions, 4) Organic & Chemical Control Options (mention rotating modes of action and reading local labels), 5) Prevention.'
    ]
      .filter(Boolean)
      .join(' ');

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey.trim()
    )}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType || 'image/jpeg',
                  data: base64Image
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 900
        }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API returned ${res.status}: ${errText.slice(0, 180)}`);
    }

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('\n') || '';
    if (!text) {
      throw new Error('No analysis text returned from Gemini API.');
    }
    return text;
  }

  global.CropGuard = global.CropGuard || {};
  global.CropGuard.Analyzer = {
    analyzeImageElement,
    diagnose,
    analyzeWithGeminiApi
  };
})(window);
