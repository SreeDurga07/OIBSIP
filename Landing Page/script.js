/* ==========================================================================
   Subah Coffee Roasters — Interactive Storefront & UI Controls
   Vanilla JavaScript (no external dependencies)
   ========================================================================== */

(() => {
  "use strict";

  const formatINR = (amount) =>
    "₹" + Number(amount).toLocaleString("en-IN");

  /* ------------------------------------------------------------------------
     1. Accessible Mobile Hamburger Menu
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");

  const closeMenu = () => {
    if (!menuToggle || !siteNav) return;
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      siteNav.classList.toggle("is-open", !expanded);
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  /* ------------------------------------------------------------------------
     2. Product Card Quantity Steppers & Add to Cart
     ------------------------------------------------------------------------ */
  const cartState = []; // [{ key, id, name, price, img, grind, qty }]

  const cartTrigger = document.getElementById("cart-trigger");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartBackdrop = document.getElementById("drawer-backdrop");
  const cartClose = document.getElementById("cart-close");
  const cartCountEl = document.getElementById("cart-count");
  const cartItemsEl = document.getElementById("cart-items");
  const cartSubtotalEl = document.getElementById("cart-subtotal");
  const checkoutBtn = document.getElementById("checkout-btn");
  const checkoutStatus = document.getElementById("checkout-status");

  const openCart = () => {
    closeMenu();
    cartDrawer.hidden = false;
    cartBackdrop.hidden = false;
    cartTrigger.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    cartClose.focus();
  };

  const closeCart = () => {
    cartDrawer.hidden = true;
    cartBackdrop.hidden = true;
    cartTrigger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
    checkoutStatus.textContent = "";
    cartTrigger.focus();
  };

  const renderCart = () => {
    const totalItems = cartState.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cartState.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.textContent = String(totalItems);
    cartSubtotalEl.textContent = formatINR(subtotal);
    checkoutBtn.disabled = cartState.length === 0;

    if (cartState.length === 0) {
      cartItemsEl.innerHTML =
        '<p class="cart-empty">Your cart is empty. Pick a roast and grind size to get started.</p>';
      return;
    }

    cartItemsEl.innerHTML = cartState
      .map(
        (item) => `
        <div class="cart-item" data-cart-key="${item.key}">
          <img src="${item.img}" alt="${item.name}" class="cart-item-img" />
          <div>
            <p class="cart-item-title">${item.name}</p>
            <p class="cart-item-meta">${item.grind} &middot; 250g</p>
            <div class="cart-item-controls">
              <button type="button" class="cart-mini-btn" data-cart-action="dec" aria-label="Decrease quantity of ${item.name}">&minus;</button>
              <span>${item.qty}</span>
              <button type="button" class="cart-mini-btn" data-cart-action="inc" aria-label="Increase quantity of ${item.name}">+</button>
              <button type="button" class="cart-remove-btn" data-cart-action="remove">Remove</button>
            </div>
          </div>
          <p class="cart-item-price">${formatINR(item.price * item.qty)}</p>
        </div>
      `
      )
      .join("");
  };

  document.querySelectorAll(".roast-card").forEach((card) => {
    const qtyInput = card.querySelector(".qty-input");
    const grindSelect = card.querySelector(".option-select");
    const addBtn = card.querySelector(".btn--cart");

    card.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const delta = Number(btn.dataset.qtyChange);
        const current = Number(qtyInput.value) || 1;
        const next = Math.min(10, Math.max(1, current + delta));
        qtyInput.value = String(next);
      });
    });

    addBtn.addEventListener("click", () => {
      const id = card.dataset.productId;
      const name = card.dataset.productName;
      const price = Number(card.dataset.productPrice);
      const img = card.dataset.productImg;
      const grind = grindSelect.value;
      const qty = Math.min(10, Math.max(1, Number(qtyInput.value) || 1));
      const key = `${id}__${grind}`;

      const existing = cartState.find((item) => item.key === key);
      if (existing) {
        existing.qty += qty;
      } else {
        cartState.push({ key, id, name, price, img, grind, qty });
      }

      renderCart();

      const originalLabel = addBtn.textContent;
      addBtn.textContent = "Added!";
      addBtn.classList.add("is-added");
      setTimeout(() => {
        addBtn.textContent = originalLabel;
        addBtn.classList.remove("is-added");
      }, 1000);

      openCart();
    });
  });

  if (cartItemsEl) {
    cartItemsEl.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-cart-action]");
      if (!btn) return;
      const row = btn.closest(".cart-item");
      const key = row.dataset.cartKey;
      const index = cartState.findIndex((item) => item.key === key);
      if (index === -1) return;

      const action = btn.dataset.cartAction;
      if (action === "inc") {
        cartState[index].qty += 1;
      } else if (action === "dec") {
        cartState[index].qty -= 1;
        if (cartState[index].qty <= 0) cartState.splice(index, 1);
      } else if (action === "remove") {
        cartState.splice(index, 1);
      }

      renderCart();
    });
  }

  cartTrigger?.addEventListener("click", openCart);
  cartClose?.addEventListener("click", closeCart);
  cartBackdrop?.addEventListener("click", closeCart);

  checkoutBtn?.addEventListener("click", () => {
    const subtotal = cartState.reduce((sum, item) => sum + item.price * item.qty, 0);
    checkoutStatus.textContent =
      `Order preview confirmed (${formatINR(subtotal)}). Connect a payment gateway like Razorpay to accept live orders.`;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!cartDrawer.hidden) closeCart();
      closeMenu();
    }
  });

  /* ------------------------------------------------------------------------
     3. Newsletter Subscription Feedback
     ------------------------------------------------------------------------ */
  const newsletterForm = document.getElementById("newsletter-form");
  const emailInput = document.getElementById("email-input");
  const newsletterFeedback = document.getElementById("newsletter-feedback");

  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = emailInput.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        newsletterFeedback.textContent = "Please enter a valid email address.";
        newsletterFeedback.classList.add("is-error");
        emailInput.focus();
        return;
      }

      newsletterFeedback.classList.remove("is-error");
      newsletterFeedback.textContent =
        "Thank you for joining! (Demo mode — connect Formspree or Mailchimp to save subscribers.)";
      newsletterForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     4. Footer Policy Modal Dialog
     ------------------------------------------------------------------------ */
  const policyContent = {
    privacy: {
      title: "Privacy Policy",
      body:
        "We respect your privacy. Email addresses and order details are only used to fulfill coffee dispatches and send harvest updates you opt into. We never sell or rent customer data. Replace this summary with your full legal policy before launching.",
    },
    terms: {
      title: "Terms & Conditions",
      body:
        "All prices are listed in Indian Rupees (₹) inclusive of applicable taxes. Roasted-to-order coffee is prepared weekly in small batches. Replace this placeholder text with your complete business terms before going live.",
    },
    shipping: {
      title: "Shipping & Delivery",
      body:
        "Orders are roasted every Tuesday and dispatched within 48 hours from Bengaluru. Free shipping applies on orders above ₹999; standard delivery typically takes 2–5 business days across India.",
    },
    refunds: {
      title: "Refund & Cancellation Policy",
      body:
        "Unroasted orders can be cancelled or modified before Tuesday roast cutoff. If a bag arrives damaged or incorrect, write to hello@subahcoffee.in within 7 days of delivery for a replacement or refund.",
    },
  };

  const policyDialog = document.getElementById("policy-dialog");
  const policyTitle = document.getElementById("policy-dialog-title");
  const policyBody = document.getElementById("policy-dialog-body");
  const policyClose = document.getElementById("policy-close");

  document.querySelectorAll(".footer-policy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = policyContent[btn.dataset.policy];
      if (!entry || !policyDialog) return;
      policyTitle.textContent = entry.title;
      policyBody.textContent = entry.body;
      policyDialog.showModal();
    });
  });

  policyClose?.addEventListener("click", () => policyDialog.close());
  policyDialog?.addEventListener("click", (event) => {
    if (event.target === policyDialog) policyDialog.close();
  });
})();
