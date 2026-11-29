/**
 * Halide Cinema — payment.js
 * Handles: payment method tabs, card input formatting,
 * CVC tooltip, hold timer, summary population from
 * localStorage (written by checkout.js), form validation
 * and redirect to payment-result.html on success.
 */

/* ─────────────────────────── HELPERS ─────────────────────────── */
function qs(sel, ctx = document) { return ctx.querySelector(sel); }
function qsa(sel, ctx = document) { return [...ctx.querySelectorAll(sel)]; }
function show(el) { if (el) el.hidden = false; }
function hide(el) { if (el) el.hidden = true; }
function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function markError(input, errorEl, msg) {
  input.classList.add('has-error');
  errorEl.textContent = msg;
  show(errorEl);
}
function clearError(input, errorEl) {
  input.classList.remove('has-error');
  hide(errorEl);
}

/* ─────────────────────────── HOLD TIMER ─────────────────────────── */
(function initHoldTimer() {
  const stored = sessionStorage.getItem('halide_hold_expires');
  const timerEl = document.getElementById('hold-timer');
  const card = document.getElementById('hold-timer-card');
  if (!timerEl) return;

  // Default 8 minutes if no value from checkout
  const expiresAt = stored ? parseInt(stored, 10) : (Date.now() + 8 * 60 * 1000);
  if (!stored) sessionStorage.setItem('halide_hold_expires', expiresAt);

  function tick() {
    const remaining = Math.max(0, expiresAt - Date.now());
    const m = Math.floor(remaining / 60000);
    const s = Math.floor((remaining % 60000) / 1000);
    timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    if (remaining <= 0) {
      clearInterval(iv);
      card.classList.add('is-expired');
      return;
    }
    if (remaining <= 120000) card.classList.add('is-warning');
  }
  tick();
  const iv = setInterval(tick, 1000);
})();

/* ─────────────────────────── POPULATE SUMMARY FROM LOCALSTORAGE ─────── */
(function populateSummary() {
  try {
    // Key written by checkout.js via global.js → halide_checkout_draft_v1
    const draft = JSON.parse(localStorage.getItem('halide_checkout_draft_v1') || '{}');

    // Movie info
    if (draft.movieTitle) setText('summary-movie-title', draft.movieTitle);

    // Build meta string from individual fields saved by checkout.js
    const meta = [draft.date, draft.time, draft.screen].filter(Boolean).join(' • ');
    if (meta) setText('summary-movie-meta', meta);

    // Badge: rating • format
    const badge = [draft.rating, draft.format].filter(Boolean).join(' • ');
    if (badge) setText('summary-badge', badge);

    // Poster image (checkout.js saves as "poster")
    const posterSrc = draft.poster || draft.posterSrc;
    if (posterSrc) {
      const img = document.getElementById('summary-poster');
      if (img) { img.src = posterSrc; img.alt = draft.movieTitle || ''; }
    }

    // Guest details
    if (draft.name)  setText('summary-guest-name',  draft.name);
    if (draft.email) setText('summary-guest-email', draft.email);

    // Seats
    if (Array.isArray(draft.seats) && draft.seats.length) {
      setText('summary-guest-seats', draft.seats.join(', '));
    }

    // Pricing — checkout.js uses: ticketPrice, fee, addonsTotal, discount
    const seats    = Array.isArray(draft.seats) ? draft.seats.length : 2;
    const price    = typeof draft.ticketPrice   === 'number' ? draft.ticketPrice   : 15;
    const fee      = typeof draft.fee           === 'number' ? draft.fee           : 1.5;
    const addons   = typeof draft.addonsTotal   === 'number' ? draft.addonsTotal   : 0;
    const discount = typeof draft.discount      === 'number' ? draft.discount      : 0;
    const total    = (seats * price) + fee + addons - discount;

    setText('summary-tickets-label', `Tickets (${seats} × $${price.toFixed(2)})`);
    setText('summary-tickets-price', `$${(seats * price).toFixed(2)}`);
    setText('summary-fee-price',     `$${fee.toFixed(2)}`);
    setText('summary-total',         `$${total.toFixed(2)}`);

    if (addons > 0) {
      setText('summary-addons-label', 'Concessions');
      setText('summary-addons-price', `$${addons.toFixed(2)}`);
      show(document.getElementById('summary-addons-row'));
    }
    if (discount > 0) {
      setText('summary-discount-label', `Promo (${draft.promoCode || ''})`);
      setText('summary-discount-price', `-$${discount.toFixed(2)}`);
      show(document.getElementById('summary-discount-row'));
    }
  } catch (_) {}
})();

/* ─────────────────────────── PAYMENT METHOD TABS ─────────────────── */
const tabs   = qsa('.pm-tab');
const panels = { 'panel-card': qs('#panel-card'), 'panel-jazzcash': qs('#panel-jazzcash') };

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.panel;
    tabs.forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('is-active');
    tab.setAttribute('aria-selected', 'true');
    Object.keys(panels).forEach(id => {
      if (id === target) show(panels[id]);
      else               hide(panels[id]);
    });
  });
});

/* ─────────────────────────── CARD NUMBER FORMATTING ─────────────── */
const cardNumInput = document.getElementById('card-number');
if (cardNumInput) {
  cardNumInput.addEventListener('input', () => {
    let v = cardNumInput.value.replace(/\D/g, '').slice(0, 16);
    cardNumInput.value = v.replace(/(.{4})/g, '$1  ').trim();
  });
}

/* ─────────────────────────── EXPIRY FORMATTING ──────────────────── */
const expiryInput = document.getElementById('card-expiry');
if (expiryInput) {
  expiryInput.addEventListener('input', () => {
    let v = expiryInput.value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 3) v = v.slice(0, 2) + ' / ' + v.slice(2);
    expiryInput.value = v;
  });
}

/* ─────────────────────────── CVC TOOLTIP ────────────────────────── */
const cvcHintBtn = document.getElementById('cvc-hint-btn');
const cvcTooltip = document.getElementById('cvc-tooltip');
if (cvcHintBtn && cvcTooltip) {
  cvcHintBtn.addEventListener('click', () => {
    cvcTooltip.hidden = !cvcTooltip.hidden;
  });
  document.addEventListener('click', (e) => {
    if (!cvcHintBtn.contains(e.target) && !cvcTooltip.contains(e.target)) {
      hide(cvcTooltip);
    }
  });
}

/* ─────────────────────────── CARD FORM VALIDATION ───────────────── */
function validateCardForm() {
  let valid = true;
  const errorBanner = document.getElementById('payment-error-banner');

  // Cardholder
  const holderInput = document.getElementById('card-holder');
  const holderError = document.getElementById('card-holder-error');
  if (!holderInput.value.trim()) {
    markError(holderInput, holderError, 'Please enter the name as it appears on your card.');
    valid = false;
  } else { clearError(holderInput, holderError); }

  // Card number
  const numInput = document.getElementById('card-number');
  const numError = document.getElementById('card-number-error');
  const rawNum = numInput.value.replace(/\s/g, '');
  if (rawNum.length < 13 || rawNum.length > 19 || !/^\d+$/.test(rawNum)) {
    markError(numInput, numError, 'Please enter a valid card number.');
    valid = false;
  } else { clearError(numInput, numError); }

  // Expiry
  const expInput = document.getElementById('card-expiry');
  const expError = document.getElementById('card-expiry-error');
  const expMatch = expInput.value.match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!expMatch) {
    markError(expInput, expError, 'Enter expiry as MM / YY.');
    valid = false;
  } else {
    const mm = parseInt(expMatch[1], 10);
    const yy = parseInt(expMatch[2], 10) + 2000;
    const now = new Date();
    if (mm < 1 || mm > 12 || yy < now.getFullYear() || (yy === now.getFullYear() && mm < now.getMonth() + 1)) {
      markError(expInput, expError, 'This card appears to be expired.');
      valid = false;
    } else { clearError(expInput, expError); }
  }

  // CVC
  const cvcInput = document.getElementById('card-cvc');
  const cvcError = document.getElementById('card-cvc-error');
  if (!/^\d{3,4}$/.test(cvcInput.value.trim())) {
    markError(cvcInput, cvcError, 'CVC must be 3 or 4 digits.');
    valid = false;
  } else { clearError(cvcInput, cvcError); }

  if (!valid) show(errorBanner);
  else        hide(errorBanner);
  return valid;
}

/* ─────────────────────────── JAZZCASH VALIDATION ────────────────── */
function validateJazzCashForm() {
  let valid = true;
  const errorBanner = document.getElementById('payment-error-banner');
  const phoneInput  = document.getElementById('jc-phone');
  const phoneError  = document.getElementById('jc-phone-error');

  const cleaned = phoneInput.value.replace(/\s/g, '');
  if (!/^(03\d{9}|3\d{9})$/.test(cleaned)) {
    markError(phoneInput, phoneError, 'Enter a valid Pakistani mobile number, e.g. 03001234567.');
    valid = false;
  } else { clearError(phoneInput, phoneError); }

  if (!valid) show(errorBanner);
  else        hide(errorBanner);
  return valid;
}

/* ─────────────────────────── SIMULATE PAYMENT ───────────────────── */
function simulatePayment(method, btn, btnTextEl) {
  btn.classList.add('is-loading');
  btn.disabled = true;
  if (btnTextEl) btnTextEl.textContent = 'Processing…';

  setTimeout(() => {
    // Read draft using the correct key written by checkout.js via global.js
    const draft = JSON.parse(localStorage.getItem('halide_checkout_draft_v1') || '{}');
    const ref = 'HC' + Math.random().toString(36).slice(2, 8).toUpperCase();

    // Write result using the correct key expected by global.js + payment-result.js
    localStorage.setItem('halide_payment_result_v1', JSON.stringify({
      ...draft,
      paymentMethod: method,
      transactionId: 'TP' + Math.random().toString(36).slice(2, 10).toUpperCase(),
      bookingRef: ref,
      paidAt: new Date().toISOString(),
      success: true,
    }));
    sessionStorage.removeItem('halide_hold_expires');
    window.location.href = 'payment-result.html';
  }, 1800);
}

/* ─────────────────────────── FORM SUBMIT: CARD ──────────────────── */
const cardForm = document.getElementById('card-payment-form');
if (cardForm) {
  cardForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateCardForm()) {
      qs('.pm-tab.is-active')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const btn     = document.getElementById('pay-btn');
    const btnText = document.getElementById('pay-btn-text');
    simulatePayment('card', btn, btnText);
  });
}

/* ─────────────────────────── FORM SUBMIT: JAZZCASH ──────────────── */
const jcForm = document.getElementById('jazzcash-payment-form');
if (jcForm) {
  jcForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateJazzCashForm()) return;
    const btn = document.getElementById('jc-pay-btn');
    simulatePayment('jazzcash', btn, btn.querySelector('span'));
  });
}

/* ─────────────────────────── HEADER SEARCH ──────────────────────── */
const searchBtn = document.getElementById('header-search-btn');
if (searchBtn) {
  searchBtn.addEventListener('click', () => {
    window.location.href = '../index.html#now-showing';
  });
}
