"use strict";

const products = [
  {
    id: "smash-classic",
    name: "SMASH CLASSIC",
    description: "Pão brioche, dois smash burgers, cheddar e molho especial.",
    price: 29.90,
    category: "hamburgueres",
    categoryLabel: "Hambúrguer",
    tag: "O clássico",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=720&q=82",
    imageAlt: "Smash burger clássico com queijo cheddar"
  },
  {
    id: "bacon-explosion",
    name: "BACON EXPLOSION",
    description: "Pão brioche, burger artesanal, cheddar e bacon crocante.",
    price: 34.90,
    category: "hamburgueres",
    categoryLabel: "Hambúrguer",
    tag: "Mais pedido",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=720&q=82",
    imageAlt: "Hambúrguer artesanal com bacon e queijo"
  },
  {
    id: "double-trouble",
    name: "DOUBLE TROUBLE",
    description: "Dois burgers, duplo cheddar, cebola caramelizada e molho da casa.",
    price: 39.90,
    category: "hamburgueres",
    categoryLabel: "Hambúrguer",
    tag: "Duplo prazer",
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=720&q=82",
    imageAlt: "Hambúrguer duplo com queijo derretido"
  },
  {
    id: "chicken-crispy",
    name: "CHICKEN CRISPY",
    description: "Frango empanado, alface fresca, queijo e maionese especial.",
    price: 27.90,
    category: "hamburgueres",
    categoryLabel: "Hambúrguer",
    tag: "Crocante",
    image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=720&q=82",
    imageAlt: "Sanduíche de frango crocante com alface"
  },
  {
    id: "batata-house",
    name: "BATATA HOUSE",
    description: "Batata frita dourada, cheddar cremoso e bacon crocante.",
    price: 19.90,
    category: "acompanhamentos",
    categoryLabel: "Acompanhamento",
    tag: "Pra dividir (ou não)",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=720&q=82",
    imageAlt: "Porção de batatas fritas douradas"
  },
  {
    id: "house-lemonade",
    name: "LIMONADA DA CASA",
    description: "Limão espremido na hora, toque de hortelã e gelo.",
    price: 9.90,
    category: "bebidas",
    categoryLabel: "Bebida",
    tag: "Feita na casa",
    image: "https://images.pexels.com/photos/544961/pexels-photo-544961.jpeg?auto=compress&cs=tinysrgb&w=720",
    imageAlt: "Limonada gelada com hortelã"
  }
];

const storageKey = "smash-house-cart";
const productGrid = document.querySelector("#product-grid");
const cartDrawer = document.querySelector("#cart-drawer");
const cartItems = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartCount = document.querySelector(".cart-count");
const cartFab = document.querySelector(".cart-fab");
const drawerBackdrop = document.querySelector(".drawer-backdrop");
const toastRegion = document.querySelector(".toast-region");
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

let activeFilter = "todos";
let cart = loadCart();
let lastFocusedElement = null;

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(savedCart)) throw new TypeError("Formato de carrinho inválido.");
    return savedCart.reduce((validItems, item) => {
      const product = products.find((candidate) => candidate.id === item.id);
      if (product && Number.isInteger(item.quantity) && item.quantity > 0) {
        validItems.push({ id: product.id, quantity: Math.min(item.quantity, 99) });
      }
      return validItems;
    }, []);
  } catch (error) {
    console.warn("Não foi possível recuperar o carrinho salvo.", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch (error) {
    console.warn("Não foi possível salvar o carrinho neste navegador.", error);
    showToast("Não foi possível salvar seu pedido neste navegador.");
  }
}

function renderProducts() {
  const visibleProducts = products.filter((product) => activeFilter === "todos" || product.category === activeFilter);
  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card reveal">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.imageAlt}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
      </div>
      <div class="product-content">
        <div class="product-title-row"><h3 class="product-title">${product.name}</h3><span class="product-price">${currency.format(product.price)}</span></div>
        <p class="product-description">${product.description}</p>
        <div class="product-footer"><span class="product-category">${product.categoryLabel}</span><button class="add-button" type="button" data-add="${product.id}" aria-label="Adicionar ${product.name} ao pedido">Adicionar <span aria-hidden="true">+</span></button></div>
      </div>
    </article>
  `).join("");
  observeReveals();
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);

  cartCount.textContent = String(itemCount);
  cartFab.setAttribute("aria-label", `Abrir carrinho, ${itemCount} ${itemCount === 1 ? "item" : "itens"}`);
  cartItems.innerHTML = cart.map((item) => {
    const product = products.find((candidate) => candidate.id === item.id);
    if (!product) return "";
    return `
      <article class="cart-line">
        <img src="${product.image}" alt="" loading="lazy">
        <div>
          <h3>${product.name}</h3>
          <span class="cart-line-price">${currency.format(product.price * item.quantity)}</span>
          <div class="quantity-control" aria-label="Quantidade de ${product.name}">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Diminuir quantidade de ${product.name}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Aumentar quantidade de ${product.name}">+</button>
          </div>
        </div>
        <button class="remove-item" type="button" data-remove="${product.id}" aria-label="Remover ${product.name} do pedido">×</button>
      </article>
    `;
  }).join("");
  cartEmpty.classList.toggle("is-visible", cart.length === 0);
  cartItems.hidden = cart.length === 0;
  document.querySelector(".subtotal-row strong").textContent = currency.format(subtotal);

  const checkout = document.querySelector(".checkout-button");
  checkout.setAttribute("aria-disabled", String(cart.length === 0));
  if (cart.length > 0) {
    const orderLines = cart.map((item) => {
      const product = products.find((candidate) => candidate.id === item.id);
      return `${item.quantity}x ${product.name} — ${currency.format(product.price * item.quantity)}`;
    });
    const message = `Oi, SMASH HOUSE! Quero fazer este pedido:\n${orderLines.join("\n")}\nSubtotal: ${currency.format(subtotal)}`;
    checkout.href = `https://wa.me/5551999999999?text=${encodeURIComponent(message)}`;
  } else {
    checkout.href = "https://wa.me/5551999999999";
  }
}

function addToCart(productId) {
  const product = products.find((candidate) => candidate.id === productId);
  if (!product) return;
  const item = cart.find((entry) => entry.id === productId);
  if (item) item.quantity = Math.min(item.quantity + 1, 99);
  else cart.push({ id: productId, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`<strong>${product.name}</strong> entrou no seu pedido.`);
}

function changeQuantity(productId, amount) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  renderCart();
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = message;
  toastRegion.append(toast);
  window.setTimeout(() => {
    toast.remove();
  }, 3200);
}

function openCart() {
  lastFocusedElement = document.activeElement;
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartFab.setAttribute("aria-expanded", "true");
  drawerBackdrop.hidden = false;
  document.body.classList.add("drawer-open");
  document.querySelector(".drawer-close").focus();
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartFab.setAttribute("aria-expanded", "false");
  drawerBackdrop.hidden = true;
  document.body.classList.remove("drawer-open");
  if (lastFocusedElement) lastFocusedElement.focus();
}

function observeReveals() {
  const elements = document.querySelectorAll(".reveal:not(.is-visible)");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  elements.forEach((element) => revealObserver.observe(element));
}

const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 })
  : null;

productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) addToCart(addButton.dataset.add);
});

document.querySelector(".filter-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-button").forEach((filterButton) => {
    const isActive = filterButton === button;
    filterButton.classList.toggle("is-active", isActive);
    filterButton.setAttribute("aria-pressed", String(isActive));
  });
  renderProducts();
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) changeQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
  if (removeButton) {
    cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
    saveCart();
    renderCart();
  }
});

cartFab.addEventListener("click", openCart);
document.querySelector(".drawer-close").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.querySelector(".continue-shopping").addEventListener("click", () => {
  closeCart();
  document.querySelector("#cardapio").scrollIntoView({ behavior: "smooth" });
});
document.querySelector(".checkout-button").addEventListener("click", (event) => {
  if (cart.length === 0) event.preventDefault();
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

function closeMobileNav() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  primaryNav.classList.remove("is-open");
  document.body.classList.remove("nav-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
  primaryNav.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("nav-open", isOpen);
});

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMobileNav();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (cartDrawer.classList.contains("is-open")) closeCart();
    if (primaryNav.classList.contains("is-open")) closeMobileNav();
  }
  if (event.key === "Tab" && cartDrawer.classList.contains("is-open")) {
    const focusable = [...cartDrawer.querySelectorAll("a[href], button:not([disabled])")];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

document.addEventListener("error", (event) => {
  if (event.target instanceof HTMLImageElement) {
    const image = event.target;
    image.hidden = true;
    image.closest(".product-image-wrap, .hero-image-frame, .manifesto-image-wrap")?.classList.add("image-unavailable");
  }
}, true);

renderProducts();
renderCart();
observeReveals();
document.querySelector("#footer-year").textContent = String(new Date().getFullYear());
