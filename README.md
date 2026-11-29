# Halide Cinema — Checkout & Payment Flow (Member 5)

**Branch:** `i263106`  
**Contributor:** Junaid Rehman (Member 5)  
**Module:** Booking Checkout, Payment Processing & Ticket Confirmation  

---

## Overview

This module implements the complete 3-page **Checkout & Payment** user journey for **Halide Cinema**, built using pure HTML5, CSS3, and Vanilla JavaScript. It follows the high-contrast Swiss/editorial light-mode design language (`#FFCC00` Yellow, `#111111` Black, `#FFFFFF` White) established across the project and supports responsive layouts across desktop, laptop, tablet, and mobile viewports.

---

## Project Structure

```text
C_Group11_HalideCinema/
├── assets/
│   └── images/
│       └── halide-logo.png        # Brand logo & favicon
├── css/
│   ├── global.css                 # Shared design tokens, navbar, footer, modals & breakpoints
│   ├── checkout.css               # Checkout page layout, hold timer, add-ons & summary card
│   ├── payment.css                # Payment method tabs, card/JazzCash forms & tooltips
│   └── payment-result.css         # Confirmation badge, perforated digital ticket & receipt
├── js/
│   ├── global.js                  # Shared storage keys, currency formatter, nav & bookings modal
│   ├── checkout.js                # Screening switcher, promo codes, validation & draft persistence
│   ├── payment.js                 # Card/JazzCash formatting, validation & simulated transaction
│   └── payment-result.js          # Ticket hydration, print/PDF export, Web Share & booking save
└── pages/
    ├── checkout.html              # Step 1: Guest details, delivery options & order summary
    ├── payment.html               # Step 2: Payment method selection (Card / JazzCash)
    └── payment-result.html        # Step 3: Payment confirmation & digital cinema ticket