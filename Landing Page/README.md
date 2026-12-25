# Subah Coffee Roasters — Landing Page

A responsive, editorial landing page for **Subah Coffee Roasters**, a fictional small-batch Indian specialty coffee brand based in Indiranagar, Bengaluru. Built with semantic **HTML5**, modern **CSS3**, and lightweight **vanilla JavaScript** (no frameworks or external JS dependencies).

---

## Features

- **Sticky Navigation Bar & Mobile Menu**
  - Fixed/sticky translucent header with brand wordmark, anchor links (`Craft`, `Roasts`, `About`, `Stories`), live **Cart** button with item counter badge, and `Subscribe` CTA.
  - Collapsible, accessible mobile hamburger menu (`<= 768px`) with `aria-expanded`, `aria-controls`, `Escape` key support, and auto-close on navigation.
- **Engaging Hero Section**
  - Expressive headline (*"A better morning begins with better coffee."*) and subheadline (*"Thoughtfully sourced. Slowly roasted. Delivered fresh."*).
  - Subtle CSS-only dot and radial-glow background texture, floating badge (`Freshly roasted in Bengaluru`), prominent CTA button, and 3-stat trust strip.
  - Gentle entrance animations (`fadeUp`, `scaleIn`) respecting `prefers-reduced-motion`.
- **Indian Coffee Origins Strip**
  - Highlights sourcing regions: *Chikmagalur*, *Coorg*, *Araku Valley*, *Wayanad*, and *Nilgiris*.
- **Our Craft (`#craft`)**
  - 3-column feature cards covering direct-trade sourcing, small-batch drum roasting, and 48-hour dispatch.
- **Interactive Signature Roasts (`#roasts`)**
  - Three labeled coffee products with hover image zoom, 5-dot **roast-level indicator**, tasting note pills, **grind-size selector** (`Whole Bean`, `Fine`, `Medium`, `Coarse`), **quantity stepper** (`1–10`), and working **Add to Cart** button.
- **Slide-Over Shopping Cart Drawer**
  - Displays selected items with thumbnails, grind size, quantity controls, item removal, live subtotal in **Indian Rupees (`₹`)**, free-shipping threshold note (`₹999`), and checkout preview feedback.
- **Our Story & Milestone Timeline (`#about`)**
  - Brand story paired with roastery photography, core principles list, and a responsive 4-step milestone timeline (`2019`, `2021`, `2023`, `2026`).
- **Customer Testimonials (`#stories`)**
  - 3-column review cards featuring home brewers across Mumbai, Bengaluru, and Chennai.
- **Weekly Dispatch Newsletter (`#subscribe`)**
  - Styled signup form with client-side email validation and live confirmation message. *(Demo mode — see Production Checklist below to connect a backend.)*
- **Footer & Policy Dialogs**
  - 4-column responsive footer with navigation links, placeholder contact details, social links (`Instagram`, `Spotify`, `Pinterest`), and interactive policy modals (**Privacy Policy**, **Terms & Conditions**, **Shipping & Delivery**, **Refund & Cancellation**).

---

## Product Catalog

| Roast | Origin | Profile | Roast Level | Size | Price |
| --- | --- | --- | --- | --- | --- |
| **Bhor Blend** | Chikmagalur, KA | Light-Medium · Honey, Bergamot, Apricot | 2 / 5 | 250g | ₹549 |
| **Saanjh Reserve** | Coorg · Wayanad | Bestseller · Dark Cocoa, Almond, Fig | 4 / 5 | 250g | ₹649 |
| **Raat Decaf** | Araku Valley, AP | Swiss Water Decaf · Caramel, Orange Zest, Malt | 3 / 5 | 250g | ₹499 |

---

## Project Structure

```text
landing/
├── index.html              # Semantic HTML5 markup, cart drawer & policy dialog
├── styles.css              # Design system, layout grid/flexbox & responsive rules
├── script.js               # Cart state, grind/qty controls, mobile menu & forms
├── README.md               # Project documentation
└── assets/
    ├── hero-pour-over.jpg  # Hero pour-over coffee photograph
    ├── roast-dawn.jpg      # Labeled Bhor Blend coffee bag
    ├── roast-ember.jpg     # Labeled Saanjh Reserve coffee bag
    ├── roast-nocturne.jpg  # Labeled Raat Decaf coffee bag
    └── about-roastery.jpg  # Drum roaster cooling tray photograph
```

---

## Design System

### Color Palette (`:root` variables in `styles.css`)

| Role | Token | Hex |
| --- | --- | --- |
| Primary background | `--bg-cream` | `#F6F1E9` |
| Alternate section surface | `--bg-sand` | `#ECE3D5` |
| Card surface | `--bg-card` | `#FBF8F3` |
| Dark banner / footer | `--bg-espresso` | `#1E1713` |
| Primary text | `--ink-primary` | `#211915` |
| Muted body text | `--ink-muted` | `#5C4E44` |
| Primary accent / CTA | `--accent-terracotta` | `#B85232` |
| Dark accent / labels | `--accent-terracotta-dark` | `#943E23` |
| Secondary badge accent | `--accent-sage` | `#4E5E4E` |

### Typography

- **Display / Headings:** `Fraunces` (fallback: `Georgia, "Times New Roman", serif`)
- **Body / UI:** `DM Sans` (fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`)
- Loaded via Google Fonts with fluid `clamp()` sizing.

### Responsive Breakpoints

- **Desktop:** `> 980px` (2-column hero/about, 3-column craft/roasts/testimonials, 4-column timeline & footer)
- **Tablet:** `<= 980px` (stacked hero/about/CTA, 2-column grids)
- **Mobile:** `<= 768px` (accessible hamburger menu, single-column cards)
- **Small Mobile:** `<= 520px` (vertical timeline, stacked footer & hero buttons)

---

## How to Run Locally

### Option 1: VS Code + Live Server (Recommended)
1. Open **VS Code**.
2. Click **File → Open Folder…** and select the **`landing`** folder *(not the `assets` subfolder inside it)*.
3. Install the **Live Server** extension by *Ritwick Dey* (if not already installed).
4. Open `index.html` and click **Go Live** at the bottom-right (or right-click `index.html` → **Open with Live Server**).
5. Your browser will open at `http://127.0.0.1:5500/index.html`.

### Option 2: Direct Browser Preview
1. Open the `landing` folder in File Explorer.
2. Double-click **`index.html`** to open it in any web browser.

### Testing Mobile View
Press `F12` in Chrome/Edge, click the device toolbar icon (`Ctrl + Shift + M`), and preview widths such as `375px`, `768px`, and `1280px`.

---

## Tech Stack

- **HTML5** — semantic landmarks, accessible ARIA labels, native `<dialog>` element
- **CSS3** — custom properties, Flexbox, CSS Grid, `backdrop-filter`, keyframe animations
- **Vanilla JavaScript (ES6+)** — DOM-driven cart state, quantity/grind selectors, mobile menu, newsletter validation, and policy modals

---

## Before Publishing Live

This is a static frontend showcase. Before deploying to production, update:

1. **Newsletter backend:** Point `#newsletter-form` in `index.html` to a real service such as Formspree, Mailchimp, or EmailJS.
2. **Checkout / payments:** Connect `#checkout-btn` in `script.js` to a backend and payment gateway (e.g., Razorpay).
3. **Contact details & handles:** Replace `hello@subahcoffee.in`, `+91 98450 01234`, and the base `Instagram`, `Spotify`, and `Pinterest` URLs with live business accounts.
4. **Legal policies & timeline:** Replace the placeholder modal summaries in `script.js` with full legal policies and verify the `2019–2026` milestones match your actual business history.

---

## License

Created as a static web design & frontend layout project. Customize and reuse freely for learning or portfolio use.
