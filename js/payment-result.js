/**
 * Halide Cinema — payment-result.js
 * Reads halide_payment_result from localStorage (written by payment.js),
 * populates the ticket card, payment summary, and hero section.
 * Also handles: copy-ref, download ticket (print), share, book-another.
 */

/* ─────────────────────────── HELPERS ─────────────────────────── */
function qs(sel, ctx = document) { return ctx.querySelector(sel); }
function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function show(el) { if (el) el.hidden = false; }

/* ─────────────────────────── LOAD RESULT DATA ─────────────────── */
(function populateResult() {
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem('halide_payment_result') || '{}');
  } catch (_) {}

  /* ── Hero ── */
  if (data.email) {
    const emailEl = document.getElementById('result-email');
    if (emailEl) emailEl.textContent = data.email;
  }

  if (data.bookingRef) {
    setText('result-booking-ref', data.bookingRef);
    setText('ticket-trans-id', 'Trans. ' + (data.transactionId || '—'));
    setText('res-trans-id', data.transactionId || '—');
  }

  /* ── Ticket card ── */
  if (data.movieTitle)  setText('ticket-movie-title', data.movieTitle);
  if (data.badge)       setText('ticket-badge', data.badge);
  if (data.movieMeta)   setText('ticket-datetime', data.movieMeta);

  if (data.name) {
    setText('ticket-guest', data.name);
    setText('summary-guest-name', data.name);
  }

  if (data.seats && data.seats.length) {
    setText('ticket-seats', data.seats.join(', '));
  } else {
    setText('ticket-seats', '—');
  }

  /* ── Payment summary ── */
  const tickets  = data.ticketCount  || 2;
  const price    = data.ticketPrice  || 15;
  const fee      = data.bookingFee   || 1.5;
  const addons   = data.addonsTotal  || 0;
  const discount = data.discount     || 0;
  const total    = (tickets * price) + fee + addons - discount;

  setText('res-tickets-label', `Tickets (${tickets} × $${price.toFixed(2)})`);
  setText('res-tickets-price', `$${(tickets * price).toFixed(2)}`);
  setText('res-fee-price',     `$${fee.toFixed(2)}`);
  setText('res-total',         `$${total.toFixed(2)}`);

  if (addons > 0) {
    setText('res-addons-price', `$${addons.toFixed(2)}`);
    show(document.getElementById('res-addons-row'));
  }
  if (discount > 0) {
    setText('res-discount-label', `Promo (${data.promoCode || ''})`);
    setText('res-discount-price', `-$${discount.toFixed(2)}`);
    show(document.getElementById('res-discount-row'));
  }

  /* ── Payment method ── */
  const methodMap = { card: 'Credit / Debit Card', jazzcash: 'JazzCash' };
  setText('res-payment-method', methodMap[data.paymentMethod] || 'Card');

  if (data.paidAt) {
    try {
      const d = new Date(data.paidAt);
      setText('res-paid-at', d.toLocaleString('en-PK', {
        dateStyle: 'medium', timeStyle: 'short'
      }));
    } catch (_) {
      setText('res-paid-at', data.paidAt);
    }
  }

  /* ── Save to My Bookings in localStorage ── */
  if (data.bookingRef) {
    try {
      const bookings = JSON.parse(localStorage.getItem('halide_bookings') || '[]');
      const alreadySaved = bookings.some(b => b.bookingRef === data.bookingRef);
      if (!alreadySaved) {
        bookings.push({
          bookingRef:    data.bookingRef,
          movieTitle:    data.movieTitle  || 'Unknown Film',
          movieMeta:     data.movieMeta   || '',
          seats:         data.seats       || [],
          total:         total.toFixed(2),
          paidAt:        data.paidAt      || new Date().toISOString(),
        });
        localStorage.setItem('halide_bookings', JSON.stringify(bookings));

        // Update the bookings count badge
        const countEl = document.getElementById('bookings-count');
        if (countEl) countEl.textContent = bookings.length;
      }
    } catch (_) {}
  }
})();

/* ─────────────────────────── COPY BOOKING REF ─────────────────── */
const copyBtn   = document.getElementById('copy-ref-btn');
const copyLabel = document.getElementById('copy-ref-label');
if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    const ref = document.getElementById('result-booking-ref')?.textContent || '';
    if (navigator.clipboard && ref) {
      navigator.clipboard.writeText(ref).then(() => {
        if (copyLabel) copyLabel.textContent = 'Copied!';
        setTimeout(() => { if (copyLabel) copyLabel.textContent = 'Copy'; }, 2000);
      }).catch(() => {});
    }
  });
}

/* ─────────────────────────── DOWNLOAD TICKET ──────────────────── */
const downloadBtn = document.getElementById('download-ticket-btn');
if (downloadBtn) {
  downloadBtn.addEventListener('click', () => {
    // Open print dialog — user can Save as PDF
    window.print();
  });
}

/* ─────────────────────────── SHARE ────────────────────────────── */
const shareBtn = document.getElementById('share-ticket-btn');
if (shareBtn) {
  shareBtn.addEventListener('click', async () => {
    const ref   = document.getElementById('result-booking-ref')?.textContent || '';
    const title = document.getElementById('ticket-movie-title')?.textContent  || 'Movie';
    const text  = `I just booked "${title}" at Halide Cinema! Ref: ${ref}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Halide Cinema Ticket', text, url: window.location.href });
      } catch (_) {}
    } else {
      // Fallback: copy share text
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text).catch(() => {});
        shareBtn.textContent = 'Link copied!';
        setTimeout(() => {
          shareBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg> Share`;
        }, 2000);
      }
    }
  });
}

/* ─────────────────────────── BOOK ANOTHER ─────────────────────── */
const bookAnotherBtn = document.getElementById('book-another-btn');
if (bookAnotherBtn) {
  bookAnotherBtn.addEventListener('click', () => {
    // Clear checkout and payment drafts so a fresh booking can begin
    localStorage.removeItem('halide_checkout_draft');
    localStorage.removeItem('halide_payment_result');
    window.location.href = '../index.html#now-showing';
  });
}

/* ─────────────────────────── HEADER SEARCH ──────────────────────── */
const searchBtn = document.getElementById('header-search-btn');
if (searchBtn) {
  searchBtn.addEventListener('click', () => {
    window.location.href = '../index.html#now-showing';
  });
}
