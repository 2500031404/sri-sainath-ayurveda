// Sri Sainath Ayurveda Pharmacy
const WHATSAPP_NUMBER = "919885123129"; // Country code + number, digits only.

const products = {
  "rummnil": {
    name: "Rummnil Capsules",
    price: 330
  },
  "ss-oil": {
    name: "SS Oil",
    price: 330
  }
};

const cart = {};
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const checkoutButton = document.getElementById("checkoutButton");
const checkoutForm = document.getElementById("checkoutForm");
const toast = document.getElementById("toast");
const shippingReminder = document.getElementById("shippingReminder");
const whatsappMessage = document.getElementById("whatsappMessage");
checkoutForm.action = `https://wa.me/${WHATSAPP_NUMBER}`;

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);
}

function translate(text) {
  return window.siteTranslate(text);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("active");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("active");
  cartDrawer.setAttribute("aria-hidden", "true");
}

function addToCart(id) {
  if (!products[id]) return;
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  showToast(translate(`${products[id].name} added to your cart`));
}

function changeQuantity(id, amount) {
  if (!cart[id]) return;
  cart[id] += amount;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  renderCart();
}

function getWhatsAppCheckoutMessage(entries) {
  const lines = entries.map(([id, quantity]) => {
    const product = products[id];
    return `• ${translate(product.name)} x ${quantity} (${formatPrice(product.price)} ${translate("each")})`;
  });
  const total = entries.reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
  return [
    translate("Namaste Sri Sainath Ayurveda Pharmacy,"),
    "",
    translate("I would like to enquire about / order these products:"),
    ...lines,
    "",
    `${translate("Estimated total:")} ${formatPrice(total)}`,
    `${translate("Your name")}: ${document.getElementById("customerName").value.trim()}`,
    `${translate("Contact phone")}: ${document.getElementById("customerPhone").value.trim()}`,
    `${translate("Delivery address")}: ${document.getElementById("deliveryAddress").value.trim()}`,
    "",
    translate("Please confirm availability and delivery."),
    translate("Thank you.")
  ].join("\n");
}

function renderCart() {
  const entries = Object.entries(cart);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  cartCount.textContent = itemCount;
  cartItems.innerHTML = "";
  checkoutButton.disabled = itemCount < 5;

  if (itemCount < 5) {
    const remaining = 5 - itemCount;
    const reminder = remaining === 1
      ? translate("Add one more item to meet the minimum of 5 items for shipping.")
      : translate("Add {count} more items to meet the minimum of 5 items for shipping.").replace("{count}", remaining);
    shippingReminder.textContent = reminder;
    shippingReminder.className = "shipping-reminder";
  } else {
    shippingReminder.textContent = translate("Minimum shipping quantity reached.");
    shippingReminder.className = "shipping-reminder reached";
  }

  if (entries.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-cart";
    emptyMessage.textContent = translate("Your cart is empty. Explore our products to get started.");
    cartItems.replaceChildren(emptyMessage);
    cartTotal.textContent = "—";
    return;
  }

  let total = 0;
  let hasUnknownPrice = false;

  entries.forEach(([id, quantity]) => {
    const product = products[id];
    if (product.price === null) hasUnknownPrice = true;
    else total += product.price * quantity;

    const item = document.createElement("div");
    item.className = "cart-item";
    const productName = translate(product.name);
    const priceText = product.price === null
      ? translate("Price to be confirmed")
      : `${formatPrice(product.price)} ${translate("each")}`;

    item.innerHTML = `
      <div>
        <strong>${productName}</strong>
        <small>${priceText}</small>
        <div class="quantity-controls">
          <button type="button" aria-label="${translate("Decrease quantity")}" data-action="decrease" data-id="${id}">−</button>
          <span>${quantity}</span>
          <button type="button" aria-label="${translate("Increase quantity")}" data-action="increase" data-id="${id}">+</button>
          <button type="button" class="remove-item" data-action="remove" data-id="${id}">${translate("Remove")}</button>
        </div>
      </div>
      <small>${product.price === null ? translate("TBC") : formatPrice(product.price * quantity)}</small>
    `;
    cartItems.appendChild(item);
  });

  cartTotal.textContent = hasUnknownPrice ? translate("To be confirmed") : formatPrice(total);
}

document.querySelectorAll(".add-button").forEach(button => {
  button.addEventListener("click", () => addToCart(button.dataset.id));
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeItem(id);
});

document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
checkoutForm.addEventListener("submit", () => {
  const entries = Object.entries(cart);
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  if (itemCount < 5) return;
  whatsappMessage.value = getWhatsAppCheckoutMessage(entries);
});

function updateContactWhatsApp() {
  const language = document.documentElement.lang;
  const message = language === "te"
    ? "నమస్తే, శ్రీ సాయినాథ్ ఆయుర్వేద ఫార్మసీ ఉత్పత్తుల గురించి మరింత తెలుసుకోవాలనుకుంటున్నాను."
    : language === "hi"
      ? "नमस्ते, मैं श्री साईनाथ आयुर्वेद फार्मेसी के उत्पादों के बारे में और जानना चाहता/चाहती हूँ।"
      : "Namaste, I would like to know more about Sri Sainath Ayurveda Pharmacy products.";
  document.getElementById("contactWhatsApp").href =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

updateContactWhatsApp();

const reviewForm = document.getElementById("reviewForm");
const reviewFormStartedAt = Date.now();
reviewForm.action = `https://wa.me/${WHATSAPP_NUMBER}`;
reviewForm.addEventListener("submit", event => {
  const status = document.getElementById("reviewFormStatus");
  const honeypot = document.getElementById("reviewWebsite");
  const review = document.getElementById("reviewText").value.trim();
  if (honeypot.value.trim() || Date.now() - reviewFormStartedAt < 2500) {
    event.preventDefault();
    status.textContent = translate("Please wait a moment and check your review.");
    return;
  }
  if (!review) {
    event.preventDefault();
    status.textContent = translate("Please write your review before sending.");
    return;
  }
  document.getElementById("reviewWhatsAppMessage").value = [
    translate("Namaste Sri Sainath Ayurveda Pharmacy,"),
    "",
    translate("I would like to share my feedback:"),
    review
  ].join("\n");
  status.textContent = "";
});

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

// Show configured prices on the product cards.
document.querySelectorAll("[data-price]").forEach((element, index) => {
  const productId = index === 0 ? "rummnil" : "ss-oil";
  const price = products[productId].price;
  element.textContent = price === null
    ? translate("Price to be confirmed")
    : `${translate("MRP")} ${formatPrice(price)}`;
});

renderCart();
document.addEventListener("site-language-change", () => {
  document.querySelectorAll("[data-price]").forEach((element, index) => {
    const productId = index === 0 ? "rummnil" : "ss-oil";
    element.textContent = `${translate("MRP")} ${formatPrice(products[productId].price)}`;
  });
  renderCart();
  updateContactWhatsApp();
});

const scrollRevealElements = document.querySelectorAll(
  ".trust-strip, .about-section, .products-heading, .product-card, .quote-band, .stores-heading, .store-card, .reviews-section, .contact-section"
);
scrollRevealElements.forEach((element, index) => {
  element.classList.add("scroll-reveal");
  if (index % 3 === 1) element.classList.add("reveal-left");
  if (index % 3 === 2) element.classList.add("reveal-right");
});
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px" });
  scrollRevealElements.forEach(element => revealObserver.observe(element));
} else {
  scrollRevealElements.forEach(element => element.classList.add("visible"));
}
