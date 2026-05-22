/* ═══════════════════════════════════════════════
   STAKKZ — GLOBAL JS
   Cart, Search, Nav, Wishlist, Toast, Filters
   ═══════════════════════════════════════════════ */

// ── STATE ──────────────────────────────────────
const STAKKZ = {
  cart: JSON.parse(localStorage.getItem('stakkz_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('stakkz_wishlist') || '[]'),

  saveCart() { localStorage.setItem('stakkz_cart', JSON.stringify(this.cart)); },
  saveWishlist() { localStorage.setItem('stakkz_wishlist', JSON.stringify(this.wishlist)); },

  addToCart(product) {
    const existing = this.cart.find(i => i.id === product.id && i.color === product.color);
    if (existing) { existing.qty++; }
    else { this.cart.push({ ...product, qty: 1 }); }
    this.saveCart();
    this.updateCartBadge();
    renderCartItems();
    showToast('Added to bag');
  },

  removeFromCart(id, color) {
    this.cart = this.cart.filter(i => !(i.id === id && i.color === color));
    this.saveCart();
    this.updateCartBadge();
    renderCartItems();
  },

  updateQty(id, color, delta) {
    const item = this.cart.find(i => i.id === id && i.color === color);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) this.removeFromCart(id, color);
    else { this.saveCart(); renderCartItems(); }
    this.updateCartBadge();
  },

  toggleWishlist(id) {
    const idx = this.wishlist.indexOf(id);
    if (idx > -1) { this.wishlist.splice(idx, 1); return false; }
    else { this.wishlist.push(id); return true; }
    this.saveWishlist();
  },

  updateCartBadge() {
    const total = this.cart.reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll('.cart-badge').forEach(b => {
      b.textContent = total;
      b.style.display = total > 0 ? 'flex' : 'none';
    });
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = `(${total})`;
    });
  },

  cartTotal() {
    return this.cart.reduce((s, i) => s + i.price * i.qty, 0);
  }
};

// ── NAV SCROLL ──────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.querySelector('.primary-nav');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
});

// ── SEARCH ──────────────────────────────────────
function openSearch() {
  document.getElementById('searchOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => document.querySelector('.search-overlay input')?.focus(), 50);
}
function closeSearch() {
  document.getElementById('searchOverlay')?.classList.remove('open');
  document.body.style.overflow = '';
}

// ── CART ────────────────────────────────────────
function openCart() {
  document.getElementById('cartBackdrop')?.classList.add('open');
  document.getElementById('cartDrawer')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  document.getElementById('cartBackdrop')?.classList.remove('open');
  document.getElementById('cartDrawer')?.classList.remove('open');
  document.body.style.overflow = '';
}

function renderCartItems() {
  const body = document.getElementById('cartBody');
  const foot = document.getElementById('cartFoot');
  if (!body) return;

  if (STAKKZ.cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        <p>Your bag is empty</p>
        <a href="shop-men.html">Continue Shopping</a>
      </div>`;
    if (foot) foot.innerHTML = `<button class="btn-checkout" onclick="window.location='checkout.html'">Checkout</button><p class="cart-note">Complimentary shipping over $500</p>`;
    return;
  }

  body.innerHTML = STAKKZ.cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">
        <div class="img-placeholder" style="background:${item.bgColor || 'var(--cream)'}">
          ${item.svg || ''}
        </div>
      </div>
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>${item.color} · ${item.size || 'One Size'}</p>
        <div class="cart-item-actions">
          <div class="cart-qty">
            <button onclick="STAKKZ.updateQty('${item.id}','${item.color}',-1)">−</button>
            <span>${item.qty}</span>
            <button onclick="STAKKZ.updateQty('${item.id}','${item.color}',1)">+</button>
          </div>
          <strong>$${(item.price * item.qty).toLocaleString()}</strong>
        </div>
        <button class="cart-remove" onclick="STAKKZ.removeFromCart('${item.id}','${item.color}')">Remove</button>
      </div>
    </div>
  `).join('');

  if (foot) foot.innerHTML = `
    <div class="cart-subtotal">
      <span>Subtotal</span>
      <strong>$${STAKKZ.cartTotal().toLocaleString()}</strong>
    </div>
    <button class="btn-checkout" onclick="window.location='checkout.html'">Proceed to Checkout</button>
    <p class="cart-note">Complimentary shipping on orders over $500</p>
  `;
}

// ── TOAST ────────────────────────────────────────
let toastTimer;
function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast show' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.className = 'toast', 2600);
}

// ── FILTERS ─────────────────────────────────────
function toggleFilterGroup(el) {
  el.classList.toggle('collapsed');
  const opts = el.nextElementSibling;
  if (opts) opts.style.display = el.classList.contains('collapsed') ? 'none' : 'flex';
}

function clearFilters() {
  document.querySelectorAll('.filter-opt input').forEach(i => i.checked = false);
}

// ── SWATCHES ─────────────────────────────────────
document.addEventListener('click', e => {
  if (e.target.classList.contains('swatch')) {
    const group = e.target.closest('.color-swatches');
    if (group) group.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
    e.target.classList.add('active');
    e.stopPropagation();
  }
});

// ── WISHLIST TOGGLE ──────────────────────────────
function toggleWish(btn, productId) {
  const added = STAKKZ.toggleWishlist(productId);
  STAKKZ.saveWishlist();
  btn.classList.toggle('active', added);
  showToast(added ? 'Added to wishlist' : 'Removed from wishlist', added ? 'gold' : '');
}

// ── PRODUCT GRID TOGGLE ──────────────────────────
function setGrid(cols, btn) {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  grid.className = 'product-grid' + (cols === 2 ? ' two-col' : '');
  document.querySelectorAll('.grid-toggle button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ── LOAD MORE ────────────────────────────────────
function loadMore(btn) {
  const orig = btn.textContent;
  btn.textContent = 'Loading…'; btn.disabled = true;
  setTimeout(() => {
    btn.textContent = orig; btn.disabled = false;
    const fill = document.querySelector('.progress-fill');
    const label = document.querySelector('.progress-label');
    if (fill) { const w = Math.min(parseFloat(fill.style.width || 15) + 25, 100); fill.style.width = w + '%'; }
    if (label) label.textContent = label.textContent.replace(/\d+/, n => +n + 9);
    showToast('9 more items loaded');
  }, 1000);
}

// ── KEYBOARD ─────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeSearch(); closeCart(); }
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); }
});

// ── INIT ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  STAKKZ.updateCartBadge();
  renderCartItems();

  // Intersection observer for scroll animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
});
