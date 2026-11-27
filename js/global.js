(() => {
  "use strict";

  const BOOKINGS_STORAGE_KEY = "halide_cinema_bookings_v1";
  const CHECKOUT_DRAFT_KEY = "halide_checkout_draft_v1";
  const PAYMENT_RESULT_KEY = "halide_payment_result_v1";

  // Automatically resolves root paths whether the current HTML page is in /pages/ or root
  const IS_IN_PAGES_SUBFOLDER = /\/pages\/[^/]*$/.test(window.location.pathname);
  const ROOT_PREFIX = IS_IN_PAGES_SUBFOLDER ? "../" : "";

  function formatMoney(amount) {
    return `$${Number(amount).toFixed(2)}`;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text ?? "");
    return div.innerHTML;
  }

  function getBookings() {
    try {
      const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveBookings(list) {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
    updateBookingsBadge();
  }

  function updateBookingsBadge() {
    const badge = document.getElementById("bookings-count");
    if (badge) {
      badge.textContent = String(getBookings().length);
    }
  }

  function highlightActiveNavLink() {
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links .nav-link, .mobile-nav .nav-link").forEach((link) => {
      const rawHref = (link.getAttribute("href") || "").split("#")[0];
      const targetFile = rawHref.split("/").pop();
      link.classList.toggle("active", Boolean(targetFile) && targetFile === currentFile);
    });
  }

  function openMyBookingsModal() {
    const modal = document.getElementById("my-bookings-modal");
    const body = document.getElementById("my-bookings-body");
    if (!modal || !body) return;

    const bookings = getBookings();
    if (bookings.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <h3>No bookings yet</h3>
          <p>Complete your checkout and payment to see your confirmed tickets here.</p>
          <a href="${ROOT_PREFIX}index.html" class="btn-primary">Browse Movies</a>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="booking-list">
          ${bookings
            .map(
              (b) => `
            <div class="saved-booking-item">
              <div class="saved-booking-info">
                <h4>${escapeHtml(b.movieTitle)} &middot; <span style="font-weight: 500;">${escapeHtml(b.ref)}</span></h4>
                <p>${escapeHtml(b.date)} at ${escapeHtml(b.time)} &bull; ${escapeHtml(b.screen)}</p>
                <p>Seats: <strong>${escapeHtml((b.seats || []).join(", "))}</strong> &bull; Total: <strong>${formatMoney(b.total)}</strong></p>
              </div>
              <button type="button" class="btn-secondary" data-cancel-ref="${escapeHtml(b.ref)}">Cancel</button>
            </div>
          `
            )
            .join("")}
        </div>
      `;

      body.querySelectorAll("[data-cancel-ref]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ref = btn.dataset.cancelRef;
          const updated = getBookings().filter((b) => b.ref !== ref);
          saveBookings(updated);
          openMyBookingsModal();
        });
      });
    }

    modal.hidden = false;
  }

  function initSharedNavigation() {
    highlightActiveNavLink();
    updateBookingsBadge();

    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    const searchBtn = document.getElementById("header-search-btn");
    if (searchBtn) {
      searchBtn.addEventListener("click", () => {
        window.location.href = `${ROOT_PREFIX}index.html#movie-search`;
      });
    }

    const openBookingsBtn = document.getElementById("open-bookings-btn");
    const closeMyBookingsBtn = document.getElementById("close-my-bookings");
    const myBookingsModal = document.getElementById("my-bookings-modal");

    if (openBookingsBtn && myBookingsModal) {
      openBookingsBtn.addEventListener("click", openMyBookingsModal);
    }
    if (closeMyBookingsBtn && myBookingsModal) {
      closeMyBookingsBtn.addEventListener("click", () => {
        myBookingsModal.hidden = true;
      });
    }
    if (myBookingsModal) {
      myBookingsModal.addEventListener("click", (e) => {
        if (e.target === myBookingsModal) myBookingsModal.hidden = true;
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && myBookingsModal && !myBookingsModal.hidden) {
        myBookingsModal.hidden = true;
      }
    });
  }

  window.HalideCinema = {
    BOOKINGS_STORAGE_KEY,
    CHECKOUT_DRAFT_KEY,
    PAYMENT_RESULT_KEY,
    ROOT_PREFIX,
    formatMoney,
    escapeHtml,
    getBookings,
    saveBookings,
    updateBookingsBadge,
    openMyBookingsModal
  };

  document.addEventListener("DOMContentLoaded", initSharedNavigation);
})();