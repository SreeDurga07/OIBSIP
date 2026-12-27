(function () {
  'use strict';

  // --- 1. Physics Constants (Absolute Zero Boundaries) ---
  const ABSOLUTE_ZERO = {
    C: -273.15,
    F: -459.67,
    K: 0
  };

  const UNIT_LABELS = {
    C: '°C',
    F: '°F',
    K: 'K'
  };

  // --- 2. DOM Element References ---
  const form = document.getElementById('converterForm');
  const tempInput = document.getElementById('tempInput');
  const inputUnitSuffix = document.getElementById('inputUnitSuffix');
  const unitRadios = document.querySelectorAll('input[name="inputUnit"]');
  const autoConvertToggle = document.getElementById('autoConvertToggle');
  const validationBox = document.getElementById('validationMessage');
  const validationText = document.getElementById('validationText');
  const liveStatusBadge = document.getElementById('liveStatusBadge');

  const resC = document.getElementById('resC');
  const resF = document.getElementById('resF');
  const resK = document.getElementById('resK');
  const resultsContainer = document.getElementById('resultsContainer');
  const formulaDisplay = document.getElementById('formulaDisplay');
  const mercuryColumn = document.getElementById('mercuryColumn');
  const thermalStateTag = document.getElementById('thermalStateTag');
  const presetButtons = document.querySelectorAll('.preset-btn');
  const copyButtons = document.querySelectorAll('.copy-btn');
  const toast = document.getElementById('toast');

  let toastTimer = null;

  // --- 3. Helper Functions ---

  /** Returns the currently selected input unit ('C', 'F', or 'K') */
  function getSelectedUnit() {
    const checked = document.querySelector('input[name="inputUnit"]:checked');
    return checked ? checked.value : 'C';
  }

  /** Formats numbers cleanly to 2 decimal places while avoiding '-0.00' */
  function formatTemp(value) {
    const rounded = Math.abs(value) < 0.005 ? 0 : value;
    return rounded.toFixed(2);
  }

  /** Shows a non-blocking toast message */
  function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
    }, 2200);
  }

  /** Displays an inline validation error and updates input styling */
  function showError(message, shakeInput) {
    validationText.textContent = message;
    validationBox.classList.remove('hidden');
    tempInput.classList.add('border-red-400', 'bg-red-50/40', 'focus:border-red-500', 'focus:ring-red-500/15');
    tempInput.classList.remove('border-slate-300', 'focus:border-blue-500', 'focus:ring-blue-500/15');
    tempInput.setAttribute('aria-invalid', 'true');

    liveStatusBadge.textContent = 'Invalid';
    liveStatusBadge.className = 'text-xs font-medium px-2 py-0.5 rounded-md bg-red-100 text-red-700';

    if (shakeInput) {
      tempInput.classList.remove('input-shake');
      void tempInput.offsetWidth; // trigger reflow to restart animation
      tempInput.classList.add('input-shake');
    }

    // Clear output readouts when invalid
    resC.textContent = '— °C';
    resF.textContent = '— °F';
    resK.textContent = '— K';
    formulaDisplay.innerHTML = '<div class="text-red-500">Enter a valid temperature above Absolute Zero to view formulas.</div>';
  }

  /** Clears inline validation error styling */
  function clearError() {
    validationBox.classList.add('hidden');
    tempInput.classList.remove('border-red-400', 'bg-red-50/40', 'focus:border-red-500', 'focus:ring-red-500/15');
    tempInput.classList.add('border-slate-300', 'focus:border-blue-500', 'focus:ring-blue-500/15');
    tempInput.setAttribute('aria-invalid', 'false');

    liveStatusBadge.textContent = 'Valid';
    liveStatusBadge.className = 'text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700';
  }

  /**
   * Validates raw string input and checks Absolute Zero physics limits.
   * Uses strict regex to reject non-numeric strings (e.g., "abc", "12a", "12..4").
   */
  function validateInput(rawValue, unit) {
    const trimmed = rawValue.trim();

    if (trimmed === '') {
      return { valid: false, error: 'Please enter a temperature value to convert.' };
    }

    // Strict numeric pattern: optional +/- sign, digits with optional decimal part
    const numericPattern = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;
    if (!numericPattern.test(trimmed)) {
      return {
        valid: false,
        error: 'Invalid input: please enter a numeric value only (e.g., -40, 0, 36.6).'
      };
    }

    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return { valid: false, error: 'Number is too large to calculate accurately.' };
    }

    // Absolute Zero edge-case validation (with tiny floating-point tolerance)
    const epsilon = 1e-9;
    if (unit === 'C' && num < ABSOLUTE_ZERO.C - epsilon) {
      return {
        valid: false,
        error: 'Absolute Zero violation: Celsius cannot be lower than −273.15 °C (0 K).'
      };
    }
    if (unit === 'F' && num < ABSOLUTE_ZERO.F - epsilon) {
      return {
        valid: false,
        error: 'Absolute Zero violation: Fahrenheit cannot be lower than −459.67 °F (0 K).'
      };
    }
    if (unit === 'K' && num < ABSOLUTE_ZERO.K - epsilon) {
      return {
        valid: false,
        error: 'Absolute Zero violation: Kelvin cannot be negative (minimum is 0 K).'
      };
    }

    return { valid: true, value: num };
  }

  /** Performs exact conversions to Celsius, Fahrenheit, and Kelvin */
  function convertTemperature(value, fromUnit) {
    let c, f, k;

    if (fromUnit === 'C') {
      c = value;
      f = (c * 9) / 5 + 32;
      k = c + 273.15;
    } else if (fromUnit === 'F') {
      f = value;
      c = ((f - 32) * 5) / 9;
      k = c + 273.15;
    } else {
      k = value;
      c = k - 273.15;
      f = (c * 9) / 5 + 32;
    }

    return { c: c, f: f, k: k };
  }

  /** Updates the visual theme, thermometer mercury level, and thermal state badge */
  function updateVisualFeedback(celsius) {
    const body = document.body;
    body.classList.remove('theme-freezing', 'theme-cool', 'theme-mild', 'theme-warm', 'theme-hot');

    let stateText = '🌤️ Comfortable';
    let badgeClasses = 'text-xs font-semibold px-2.5 py-1 rounded-full ';

    if (celsius <= -273.14) {
      body.classList.add('theme-freezing');
      stateText = '🧊 Absolute Zero';
      badgeClasses += 'bg-sky-100 text-sky-800';
    } else if (celsius <= 0) {
      body.classList.add('theme-freezing');
      stateText = '❄️ Freezing';
      badgeClasses += 'bg-sky-100 text-sky-800';
    } else if (celsius < 18) {
      body.classList.add('theme-cool');
      stateText = '🌬️ Cool';
      badgeClasses += 'bg-teal-100 text-teal-800';
    } else if (celsius <= 28) {
      body.classList.add('theme-mild');
      stateText = '🌤️ Comfortable';
      badgeClasses += 'bg-emerald-100 text-emerald-800';
    } else if (celsius < 45) {
      body.classList.add('theme-warm');
      stateText = '☀️ Warm / Hot';
      badgeClasses += 'bg-orange-100 text-orange-800';
    } else {
      body.classList.add('theme-hot');
      stateText = celsius >= 100 ? '🔥 Boiling / Extreme' : '🔥 Very Hot';
      badgeClasses += 'bg-red-100 text-red-800';
    }

    thermalStateTag.textContent = stateText;
    thermalStateTag.className = badgeClasses;

    // Map Celsius (-50°C to 110°C) smoothly to SVG mercury column height (12px to 104px)
    const clamped = Math.max(-50, Math.min(110, celsius));
    const ratio = (clamped - -50) / (110 - -50);
    const minHeight = 14;
    const maxHeight = 104;
    const barHeight = minHeight + ratio * (maxHeight - minHeight);
    const barY = 120 - barHeight;

    mercuryColumn.setAttribute('height', barHeight.toFixed(1));
    mercuryColumn.setAttribute('y', barY.toFixed(1));
  }

  /** Updates the formula breakdown box so learners can see the math */
  function updateFormulas(inputVal, fromUnit, results) {
    const v = Number(inputVal);
    let lines = [];

    if (fromUnit === 'C') {
      lines.push(`(${v} × 9/5) + 32 = ${formatTemp(results.f)} °F`);
      lines.push(`${v} + 273.15 = ${formatTemp(results.k)} K`);
    } else if (fromUnit === 'F') {
      lines.push(`(${v} − 32) × 5/9 = ${formatTemp(results.c)} °C`);
      lines.push(`${formatTemp(results.c)} + 273.15 = ${formatTemp(results.k)} K`);
    } else {
      lines.push(`${v} − 273.15 = ${formatTemp(results.c)} °C`);
      lines.push(`(${formatTemp(results.c)} × 9/5) + 32 = ${formatTemp(results.f)} °F`);
    }

    formulaDisplay.innerHTML = lines.map(function (line) {
      return '<div>' + line + '</div>';
    }).join('');
  }

  /** Highlights the active input unit card subtly */
  function highlightActiveUnitCard(activeUnit) {
    document.querySelectorAll('[data-unit-card]').forEach(function (card) {
      if (card.getAttribute('data-unit-card') === activeUnit) {
        card.classList.add('ring-2', 'ring-slate-900/10', 'bg-slate-50');
      } else {
        card.classList.remove('ring-2', 'ring-slate-900/10', 'bg-slate-50');
      }
    });
  }

  /** Main execution pipeline: validate -> convert -> render */
  function runConversion(triggerShake) {
    try {
      const unit = getSelectedUnit();
      inputUnitSuffix.textContent = UNIT_LABELS[unit];
      highlightActiveUnitCard(unit);

      const check = validateInput(tempInput.value, unit);
      if (!check.valid) {
        showError(check.error, triggerShake);
        return;
      }

      clearError();
      const results = convertTemperature(check.value, unit);

      resC.textContent = formatTemp(results.c) + ' °C';
      resF.textContent = formatTemp(results.f) + ' °F';
      resK.textContent = formatTemp(results.k) + ' K';

      // Subtle pop animation on update
      resultsContainer.classList.remove('result-pop');
      void resultsContainer.offsetWidth;
      resultsContainer.classList.add('result-pop');

      updateVisualFeedback(results.c);
      updateFormulas(check.value, unit, results);
    } catch (err) {
      showError('An unexpected calculation error occurred. Please check your input.', true);
    }
  }

  // --- 4. Event Listeners ---

  // Convert button / Enter key submit
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    runConversion(true);
  });

  // Real-time validation & optional auto-conversion as the user types
  tempInput.addEventListener('input', function () {
    const unit = getSelectedUnit();
    const check = validateInput(tempInput.value, unit);

    if (!check.valid) {
      showError(check.error, false);
    } else {
      clearError();
      if (autoConvertToggle.checked) {
        runConversion(false);
      }
    }
  });

  // Re-validate / convert immediately when input unit changes
  unitRadios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      inputUnitSuffix.textContent = UNIT_LABELS[getSelectedUnit()];
      runConversion(false);
    });
  });

  // Quick scientific presets
  presetButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const val = btn.getAttribute('data-val');
      const unit = btn.getAttribute('data-unit');
      tempInput.value = val;
      const targetRadio = document.getElementById('unit' + unit);
      if (targetRadio) targetRadio.checked = true;
      runConversion(false);
    });
  });

  // One-click copy buttons (iframe-safe execCommand fallback)
  copyButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.getAttribute('data-copy-target');
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      const text = targetEl.textContent.trim();
      if (text.startsWith('—')) return;

      try {
        const tempArea = document.createElement('textarea');
        tempArea.value = text;
        tempArea.setAttribute('readonly', '');
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand('copy');
        document.body.removeChild(tempArea);
        showToast('Copied ' + text);
      } catch (err) {
        showToast('Value: ' + text);
      }
    });
  });

  // --- 5. Initial Render on Load ---
  runConversion(false);
})();
