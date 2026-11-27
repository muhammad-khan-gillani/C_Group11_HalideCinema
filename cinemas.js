// cinemas.js - Shared script for Halide Cinema pages (cinemas.html, cinema-details.html, showtimes.html)
// Handles navigation, My Bookings modal, data loading, filters, and page-specific initialization.

// Utility: Load JSON data (mock data for demo purposes)
function loadMockData() {
  // In a real app this would fetch from server or localStorage.
  return {
    cinemas: [
      { id: 1, name: "Halide Cinema Islamabad", city: "Islamabad", address: "Blue Area, Islamabad", img: "assets/cinema1.jpg", auditoriums: [
        { id: 101, name: "Auditorium 1", seats: 120 },
        { id: 102, name: "Auditorium 2", seats: 80 }
      ]},
      { id: 2, name: "Halide Cinema Lahore", city: "Lahore", address: "Liberty Market, Lahore", img: "assets/cinema2.jpg", auditoriums: [
        { id: 201, name: "Auditorium A", seats: 150 },
        { id: 202, name: "Auditorium B", seats: 100 }
      ]},
      { id: 3, name: "Halide Cinema Karachi", city: "Karachi", address: "Clifton, Karachi", img: "assets/cinema3.jpg", auditoriums: [
        { id: 301, name: "Main Hall", seats: 200 }
      ]},
      { id: 4, name: "Halide Cinema Rawalpindi", city: "Rawalpindi", address: "Saddar, Rawalpindi", img: "assets/cinema4.jpg", auditoriums: [
        { id: 401, name: "Hall 1", seats: 90 },
        { id: 402, name: "Hall 2", seats: 70 }
      ]}
    ]
  };
}

// State persistence via localStorage (same keys used across pages)
const BOOKINGS_KEY = "halideBookings";
function getBookings() {
  const raw = localStorage.getItem(BOOKINGS_KEY);
  return raw ? JSON.parse(raw) : [];
}
function saveBooking(booking) {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  updateBookingsBadge();
}
function updateBookingsBadge() {
  const count = getBookings().length;
  document.getElementById("bookings-count").textContent = count;
}

// My Bookings modal logic (shared)
function initBookingsModal() {
  const modal = document.getElementById("my-bookings-modal");
  const openBtn = document.getElementById("open-bookings-btn");
  const closeBtn = document.getElementById("close-my-bookings");
  const body = document.getElementById("my-bookings-body");

  openBtn && openBtn.addEventListener("click", () => {
    renderBookings();
    modal.removeAttribute("hidden");
  });
  closeBtn && closeBtn.addEventListener("click", () => modal.setAttribute("hidden", ""));
  modal && modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.setAttribute("hidden", "");
  });

  function renderBookings() {
    const bookings = getBookings();
    if (!bookings.length) {
      body.innerHTML = "<p>No bookings yet.</p>";
      return;
    }
    const list = bookings.map(b => `
      <div class="booking-item">
        <h4>${b.cinemaName} – ${b.auditorium}</h4>
        <p>${b.date} ${b.time}</p>
        <p>Seats: ${b.seats.join(", ")}</p>
        <p>Promo: ${b.promo || "None"}</p>
      </div>
    `).join("");
    body.innerHTML = `<div class="booking-list">${list}</div>`;
  }
}

// Mobile menu toggle (shared)
function initMobileMenu() {
  const btn = document.getElementById("mobile-menu-btn");
  const nav = document.getElementById("mobile-nav");
  if (!btn || !nav) return;
  btn.addEventListener("click", () => {
    const expanded = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", (!expanded).toString());
    nav.style.display = expanded ? "none" : "block";
  });
}

// Shared navigation init (header/footer active link handling)
function initSharedNav() {
  const current = location.pathname.split("/").pop();
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') === current) link.classList.add('active');
    else link.classList.remove('active');
  });
}

// Page: Cinemas list & filters
function renderCinemasList(data) {
  const grid = document.getElementById("cinemas-grid");
  const countSpan = document.getElementById("cinemas-count");
  const empty = document.getElementById("cinemas-empty");
  if (!grid) return;
  const cards = data.map(cinema => `
    <article class="cinema-card" data-city="${cinema.city}" data-id="${cinema.id}">
      <img src="${cinema.img}" alt="${cinema.name}" class="cinema-img" />
      <h3 class="cinema-name">${cinema.name}</h3>
      <p class="cinema-address">${cinema.address}</p>
      <button class="btn-primary view-details" data-id="${cinema.id}">View Details</button>
    </article>
  `).join("");
  grid.innerHTML = cards;
  countSpan.textContent = `${data.length} locations found`;
  empty.hidden = data.length > 0;

  // Attach detail handlers
  grid.querySelectorAll('.view-details').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      // Store selected cinema in sessionStorage for the details page
      sessionStorage.setItem('selectedCinemaId', id);
      location.href = 'cinema-details.html';
    });
  });
}

function applyCinemasFilters(cinemas) {
  const searchInput = document.getElementById('cinema-search');
  const cityPills = document.querySelectorAll('#city-filters .filter-pill');

  function filter() {
    const term = (searchInput && searchInput.value.toLowerCase()) || '';
    const activeCity = Array.from(cityPills).find(p => p.classList.contains('active'))?.dataset.city || 'All';
    const filtered = cinemas.filter(c => {
      const matchTerm = c.name.toLowerCase().includes(term) || c.city.toLowerCase().includes(term) || c.address.toLowerCase().includes(term);
      const matchCity = activeCity === 'All' || c.city === activeCity;
      return matchTerm && matchCity;
    });
    renderCinemasList(filtered);
  }

  searchInput && searchInput.addEventListener('input', filter);
  cityPills.forEach(pill => pill.addEventListener('click', () => {
    cityPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    filter();
  }));

  // Clear button handling
  const clearBtn = document.getElementById('cinema-search-clear');
  clearBtn && clearBtn.addEventListener('click', () => { searchInput.value = ''; filter(); });

  // Reset button (show all)
  const resetBtn = document.getElementById('cinemas-reset-btn');
  resetBtn && resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    cityPills.forEach(p => p.classList.remove('active'));
    document.querySelector('#city-filters .filter-pill[data-city="All"]').classList.add('active');
    renderCinemasList(cinemas);
  });
}

function initCinemasPage() {
  const data = loadMockData().cinemas;
  renderCinemasList(data);
  applyCinemasFilters(data);
}

// Page: Cinema Details (show auditoriums, private hall form, quote calculator)
function renderCinemaDetails(cinema) {
  const root = document.getElementById('cinema-detail-root');
  if (!root) return;
  const auditoriumsHtml = cinema.auditoriums.map(a => `
    <article class="auditorium-card" data-aud-id="${a.id}">
      <h4>${a.name}</h4>
      <p>Seats: ${a.seats}</p>
      <button class="btn-primary view-showtimes" data-aud-id="${a.id}">View Showtimes</button>
    </article>
  `).join('');
  root.innerHTML = `
    <section class="detail-hero container">
      <img src="${cinema.img}" alt="${cinema.name}" class="detail-img" />
      <div class="detail-info">
        <h2>${cinema.name}</h2>
        <p>${cinema.address}</p>
        <p>City: ${cinema.city}</p>
      </div>
    </section>
    <section class="auditoriums container">
      <h3>Auditoriums</h3>
      <div class="auditorium-grid">${auditoriumsHtml}</div>
    </section>
    <section class="private-hall container">
      <h3>Private Hall Inquiry</h3>
      <form id="private-hall-form">
        <label>Desired Date <input type="date" name="date" required /></label>
        <label>Start Time <input type="time" name="start" required /></label>
        <label>End Time <input type="time" name="end" required /></label>
        <button type="submit" class="btn-primary">Request Quote</button>
      </form>
      <div id="quote-result" class="quote-result"></div>
    </section>
  `;

  // Showtimes navigation
  root.querySelectorAll('.view-showtimes').forEach(btn => {
    btn.addEventListener('click', () => {
      const audId = btn.dataset.audId;
      sessionStorage.setItem('selectedAuditoriumId', audId);
      location.href = 'showtimes.html';
    });
  });

  // Private hall quote handling (dummy calculation)
  const form = document.getElementById('private-hall-form');
  form && form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const quote = 2000; // dummy fixed price
    document.getElementById('quote-result').innerHTML = `<p>Estimated price: $${quote}. <button class="btn-primary" id="book-quote">Book Now</button></p>`;
    document.getElementById('book-quote').addEventListener('click', () => {
      saveBooking({
        cinemaName: cinema.name,
        auditorium: 'Private Hall',
        date: data.get('date'),
        time: `${data.get('start')} - ${data.get('end')}`,
        seats: [],
        promo: null
      });
      alert('Quote booked! Check My Bookings.');
    });
  });
}

function initCinemaDetailsPage() {
  const id = sessionStorage.getItem('selectedCinemaId');
  if (!id) {
    document.getElementById('cinema-detail-root').innerHTML = '<p>No cinema selected.</p>';
    return;
  }
  const cinema = loadMockData().cinemas.find(c => c.id == id);
  if (!cinema) {
    document.getElementById('cinema-detail-root').innerHTML = '<p>Cinema not found.</p>';
    return;
  }
  renderCinemaDetails(cinema);
}

// Page: Showtimes (date filter, seat map, promo code, booking)
function renderShowtimes(cinema, auditorium) {
  const root = document.getElementById('showtimes-root');
  if (!root) return;
  // Dummy showtimes data
  const dates = [
    { date: '2026-12-01', times: ['10:00', '13:00', '16:00', '19:00'] },
    { date: '2026-12-02', times: ['11:00', '14:00', '17:00', '20:00'] }
  ];
  const showtimesHtml = dates.map(d => `
    <section class="date-section">
      <h4>${d.date}</h4>
      <div class="time-grid">
        ${d.times.map(t => `<button class="btn-primary time-slot" data-date="${d.date}" data-time="${t}">${t}</button>`).join('')}
      </div>
    </section>
  `).join('');
  root.innerHTML = `
    <section class="showtime-hero container">
      <h2>${cinema.name} – ${auditorium.name}</h2>
      <p>${cinema.address}</p>
    </section>
    <section class="filters container">
      <label>Promo Code <input type="text" id="promo-code" placeholder="HALIDE15" /></label>
    </section>
    <section class="dates container">${showtimesHtml}</section>
    <section class="seat-map container" id="seat-map" hidden>
      <h3>Select Seats</h3>
      <div class="seats-grid"></div>
      <button class="btn-primary" id="confirm-booking">Confirm Booking</button>
    </section>
  `;

  // Time slot click -> show seat map
  root.querySelectorAll('.time-slot').forEach(btn => {
    btn.addEventListener('click', () => {
      const date = btn.dataset.date;
      const time = btn.dataset.time;
      sessionStorage.setItem('selectedShowDate', date);
      sessionStorage.setItem('selectedShowTime', time);
      // Generate simple seat map (e.g., 10 rows x 12 columns = 120 seats)
      const seatMapDiv = document.getElementById('seat-map');
      const grid = seatMapDiv.querySelector('.seats-grid');
      const total = 60; // smaller for demo
      let seatsHtml = '';
      for (let i = 1; i <= total; i++) {
        seatsHtml += `<button class="seat" data-seat="${i}">${i}</button>`;
      }
      grid.innerHTML = seatsHtml;
      seatMapDiv.hidden = false;
    });
  });

  // Seat selection toggle
  document.getElementById('seat-map')?.addEventListener('click', e => {
    if (e.target.classList.contains('seat')) {
      e.target.classList.toggle('selected');
    }
  });

  // Confirm booking
  document.getElementById('confirm-booking')?.addEventListener('click', () => {
    const selected = Array.from(document.querySelectorAll('.seat.selected')).map(s => s.dataset.seat);
    if (!selected.length) { alert('Select at least one seat.'); return; }
    const promo = document.getElementById('promo-code').value.trim();
    const booking = {
      cinemaName: cinema.name,
      auditorium: auditorium.name,
      date: sessionStorage.getItem('selectedShowDate'),
      time: sessionStorage.getItem('selectedShowTime'),
      seats: selected,
      promo: promo || null
    };
    saveBooking(booking);
    alert('Booking saved! Check My Bookings.');
    // Reset UI
    document.getElementById('seat-map').hidden = true;
  });
}

function initShowtimesPage() {
  const cinemaId = sessionStorage.getItem('selectedCinemaId');
  const audId = sessionStorage.getItem('selectedAuditoriumId');
  if (!cinemaId || !audId) {
    document.getElementById('showtimes-root').innerHTML = '<p>No cinema or auditorium selected.</p>';
    return;
  }
  const data = loadMockData();
  const cinema = data.cinemas.find(c => c.id == cinemaId);
  const auditorium = cinema.auditoriums.find(a => a.id == audId);
  renderShowtimes(cinema, auditorium);
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initSharedNav();
  initMobileMenu();
  initBookingsModal();
  updateBookingsBadge();

  const page = location.pathname.split('/').pop();
  if (page === 'cinemas.html' || page === '' || page === 'index.html') {
    initCinemasPage();
  } else if (page === 'cinema-details.html') {
    initCinemaDetailsPage();
  } else if (page === 'showtimes.html') {
    initShowtimesPage();
  }
});
