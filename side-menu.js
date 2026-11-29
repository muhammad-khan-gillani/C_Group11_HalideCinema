(() => {
  "use strict";

  const normalizedPath = window.location.pathname.replace(/\\/g, "/");
  const isSubpage = /\/pages\//i.test(normalizedPath);
  const prefix = isSubpage ? "../" : "";
  const currentFile = (normalizedPath.split("/").pop() || "index.html").toLowerCase();

  const SIDE_MENU_GROUPS = [
    {
      title: "Main & Browse",
      links: [
        { label: "Home", path: "index.html", file: "index.html" },
        { label: "Movies", path: "pages/movies.html", file: "movies.html" },
        { label: "Movie Details", path: "pages/movie-details.html", file: "movie-details.html" },
        { label: "Search Results", path: "pages/search-results.html", file: "search-results.html" },
        { label: "About Us", path: "about.html", file: "about.html" },
        { label: "Contact Us", path: "contact.html", file: "contact.html" }
      ]
    },
    {
      title: "Cinemas & Showtimes",
      links: [
        { label: "Cinemas", path: "cinemas.html", file: "cinemas.html" },
        { label: "Cinema Details", path: "cinema-details.html", file: "cinema-details.html" },
        { label: "Showtimes", path: "showtimes.html", file: "showtimes.html" }
      ]
    },
    {
      title: "Booking & Payment",
      links: [
        { label: "Seat Selection", path: "seat-selection.html", file: "seat-selection.html" },
        { label: "Booking Summary", path: "booking-summary.html", file: "booking-summary.html" },
        { label: "Seat Confirmation", path: "seat-confirmation.html", file: "seat-confirmation.html" },
        { label: "Checkout", path: "pages/checkout.html", file: "checkout.html" },
        { label: "Payment", path: "pages/payment.html", file: "payment.html" },
        { label: "Payment Result", path: "pages/payment-result.html", file: "payment-result.html" }
      ]
    },
    {
      title: "Bookings & Account",
      links: [
        { label: "My Bookings", path: "my-bookings.html", file: "my-bookings.html" },
        { label: "Sign In", path: "login.html", file: "login.html" },
        { label: "Register", path: "register.html", file: "register.html" }
      ]
    }
  ];

  const FOOTER_LINKS = [
    { label: "Home", path: "index.html" },
    { label: "Cinemas", path: "cinemas.html" },
    { label: "Cinema Details", path: "cinema-details.html" },
    { label: "Showtimes", path: "showtimes.html" },
    { label: "About Us", path: "about.html" },
    { label: "Contact Us", path: "contact.html" },
    { label: "My Bookings", path: "my-bookings.html" },
    { label: "Sign In", path: "login.html" },
    { label: "Register", path: "register.html" }
  ];

  function isActiveLink(item) {
    return Boolean(item.file) && item.file === currentFile;
  }

  function injectStyles() {
    if (document.getElementById("halide-side-menu-styles")) return;
    const style = document.createElement("style");
    style.id = "halide-side-menu-styles";
    style.textContent = `
      /* Replace horizontal top nav with top-right side menu */
      .nav-links,
      .mobile-nav {
        display: none !important;
      }

      .header-actions {
        margin-left: auto;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .header-actions .mobile-menu-btn,
      #mobile-menu-btn {
        display: inline-flex !important;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: auto;
        min-width: 38px;
        height: 38px;
        padding: 0 12px;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 600;
      }

      .halide-side-backdrop {
        position: fixed;
        inset: 0;
        z-index: 998;
        background: rgba(17, 17, 17, 0.45);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease;
      }

      .halide-side-backdrop.open {
        opacity: 1;
        pointer-events: auto;
      }

      .halide-side-menu {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        z-index: 999;
        width: min(320px, 88vw);
        background: #ffffff;
        color: #111111;
        border-left: 1px solid #e5e5e5;
        box-shadow: -8px 0 28px rgba(0, 0, 0, 0.14);
        display: flex;
        flex-direction: column;
        transform: translateX(100%);
        transition: transform 0.22s ease;
        font-family: "Inter", system-ui, -apple-system, sans-serif;
      }

      .halide-side-menu.open {
        transform: translateX(0);
      }

      .halide-side-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        border-bottom: 1px solid #e5e5e5;
      }

      .halide-side-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
        font-size: 0.98rem;
        font-weight: 700;
        color: #111111;
      }

      .halide-side-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #ffcc00;
        display: inline-block;
      }

      .halide-side-close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 6px;
        border: 1px solid #d4d4d4;
        background: #ffffff;
        color: #111111;
        font-size: 1.2rem;
        line-height: 1;
        cursor: pointer;
      }

      .halide-side-close:hover {
        background: #f5f5f5;
        border-color: #111111;
      }

      .halide-side-body {
        flex: 1;
        overflow-y: auto;
        padding: 12px 18px 18px;
      }

      .halide-side-group {
        margin-bottom: 12px;
      }

      .halide-side-group:last-child {
        margin-bottom: 0;
      }

      .halide-side-group-title {
        margin: 0 0 4px;
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #666666;
      }

      .halide-side-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .halide-side-link {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 6px 10px;
        border-radius: 6px;
        border-left: 3px solid transparent;
        color: #222222;
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 500;
        transition: background-color 0.15s ease, color 0.15s ease;
      }

      .halide-side-link:hover {
        background: #f6f6f6;
        color: #000000;
      }

      .halide-side-link.active {
        background: #fff9db;
        border-left-color: #ffcc00;
        color: #000000;
        font-weight: 700;
      }

      .halide-offcanvas-group-title {
        margin: 10px 0 3px;
        padding: 0 8px;
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #666666;
      }

      .halide-offcanvas-group-title:first-child {
        margin-top: 0;
      }

      #halideMenuOffcanvas .halide-nav-link {
        padding: 6px 10px;
        font-size: 0.875rem;
      }

      /* Standardized Home Page Footer across all 18 pages */
      .site-footer {
        border-top: 1px solid #e5e5e5;
        background: #ffffff;
        padding: 20px 0;
        color: #555555;
        font-family: "Inter", system-ui, -apple-system, sans-serif;
        font-size: 0.875rem;
      }

      .footer-inner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .footer-brand {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        color: #111111;
        font-weight: 600;
      }

      .footer-logo {
        width: 72px;
        height: 26px;
        object-fit: cover;
        object-position: center;
        border-radius: 4px;
        border: 1px solid #111111;
      }

      .footer-links {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 18px;
      }

      .footer-links a {
        color: #555555;
        text-decoration: none;
        font-weight: 500;
      }

      .footer-links a:hover {
        color: #111111;
        text-decoration: underline;
      }
    `;
    document.head.appendChild(style);
  }

  function syncFooter() {
    const footer = document.querySelector("footer");
    if (!footer) return;

    footer.className = "site-footer";
    const linksHtml = FOOTER_LINKS.map(
      (item) => `<a href="${prefix}${item.path}">${item.label}</a>`
    ).join("\n        ");

    footer.innerHTML = `
    <div class="container footer-inner">
      <div class="footer-brand">
        <img src="${prefix}assets/halide-logo.png" alt="Halide" class="footer-logo" />
        <span>&copy; 2026 Halide Cinema. All rights reserved.</span>
      </div>
      <div class="footer-links">
        ${linksHtml}
      </div>
    </div>
    `;
  }

  function syncBootstrapOffcanvas() {
    const offcanvasBody = document.querySelector("#halideMenuOffcanvas .offcanvas-body");
    if (!offcanvasBody) return false;

    offcanvasBody.innerHTML = SIDE_MENU_GROUPS.map((group) => {
      const linksHtml = group.links
        .map((item) => {
          const active = isActiveLink(item);
          const cls = active ? "halide-nav-link active" : "halide-nav-link";
          const aria = active ? ' aria-current="page"' : "";
          return `<a class="${cls}" href="${prefix}${item.path}"${aria}>${item.label}</a>`;
        })
        .join("");
      return `<div class="halide-offcanvas-group-title">${group.title}</div>${linksHtml}`;
    }).join("");

    return true;
  }

  function mountSideDrawer() {
    if (document.getElementById("halide-side-menu")) return;

    const backdrop = document.createElement("div");
    backdrop.id = "halide-side-backdrop";
    backdrop.className = "halide-side-backdrop";
    backdrop.setAttribute("aria-hidden", "true");

    const aside = document.createElement("aside");
    aside.id = "halide-side-menu";
    aside.className = "halide-side-menu";
    aside.setAttribute("role", "dialog");
    aside.setAttribute("aria-modal", "true");
    aside.setAttribute("aria-label", "All Halide Cinema pages");
    aside.setAttribute("aria-hidden", "true");

    const groupsHtml = SIDE_MENU_GROUPS.map((group) => {
      const linksHtml = group.links
        .map((item) => {
          const active = isActiveLink(item);
          const cls = active ? "halide-side-link active" : "halide-side-link";
          const aria = active ? ' aria-current="page"' : "";
          return `<a href="${prefix}${item.path}" class="${cls}"${aria}>${item.label}</a>`;
        })
        .join("");
      return `
        <div class="halide-side-group">
          <p class="halide-side-group-title">${group.title}</p>
          <div class="halide-side-list">${linksHtml}</div>
        </div>
      `;
    }).join("");

    aside.innerHTML = `
      <div class="halide-side-header">
        <h2 class="halide-side-title">
          <span class="halide-side-dot" aria-hidden="true"></span>
          <span>All Pages</span>
        </h2>
        <button type="button" class="halide-side-close" id="halide-side-close" aria-label="Close navigation menu">&times;</button>
      </div>
      <div class="halide-side-body">
        ${groupsHtml}
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(aside);

    const existingBtn = document.getElementById("mobile-menu-btn");
    let menuBtn = existingBtn;
    if (existingBtn && existingBtn.parentNode) {
      const cleanBtn = existingBtn.cloneNode(true);
      cleanBtn.setAttribute("aria-label", "Open all pages menu");
      cleanBtn.setAttribute("title", "Menu");
      cleanBtn.setAttribute("aria-controls", "halide-side-menu");
      cleanBtn.setAttribute("aria-expanded", "false");
      existingBtn.parentNode.replaceChild(cleanBtn, existingBtn);
      menuBtn = cleanBtn;
    }

    const closeBtn = document.getElementById("halide-side-close");

    function setOpen(open) {
      aside.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
      aside.setAttribute("aria-hidden", String(!open));
      if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
      if (open && closeBtn) {
        closeBtn.focus();
      }
    }

    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        setOpen(!aside.classList.contains("open"));
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => setOpen(false));
    }

    backdrop.addEventListener("click", () => setOpen(false));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && aside.classList.contains("open")) {
        setOpen(false);
        if (menuBtn) menuBtn.focus();
      }
    });
  }

  function init() {
    injectStyles();
    syncFooter();
    const usedOffcanvas = syncBootstrapOffcanvas();
    if (!usedOffcanvas) {
      mountSideDrawer();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
