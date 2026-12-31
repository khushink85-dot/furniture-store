/**
 * FurniCraft - Luxury Furniture & Interior Lifestyle
 * Core Utilities, Global State & UI Controller: main.js
 */

const API_BASE_URL = window.location.origin.includes('localhost:5000') || window.location.origin.includes('127.0.0.1:5000')
  ? '/api'
  : 'http://localhost:5000/api';

// Complete curated fallback dataset ensuring 100% functionality even when offline or opened via file://
const FALLBACK_PRODUCTS = [
  {
    _id: "prod-1",
    name: "Nordic Minimalist Fabric Sofa",
    slug: "nordic-minimalist-fabric-sofa",
    description: "Crafted with ergonomic high-density foam cushions and solid kiln-dried ash wood legs, the Nordic Minimalist Sofa brings timeless Scandinavian sophistication into your living sanctuary. Features stain-resistant bouclé upholstery designed for enduring elegance.",
    price: 899,
    originalPrice: 1199,
    category: "sofa",
    room: "Living Room",
    material: "Kiln-dried Hardwood & Textured Bouclé Fabric",
    dimensions: '88"W x 36"D x 32"H',
    colors: [
      { name: "Ivory White", hex: "#F3EFEA" },
      { name: "Slate Grey", hex: "#6D7278" },
      { name: "Moss Green", hex: "#4C5B4C" }
    ],
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 15,
    rating: 4.9,
    reviewsCount: 38,
    isFeatured: true,
    isNewArrival: false
  },
  {
    _id: "prod-2",
    name: "Aalto Velvet Accent Armchair",
    slug: "aalto-velvet-accent-armchair",
    description: "A statement piece engineered for relaxation. The Aalto Armchair pairs sumptuous jewel-toned velvet with brushed brass tapered legs. Curved wingback silhouette contours gracefully to the spine.",
    price: 349,
    originalPrice: 420,
    category: "chair",
    room: "Living Room",
    material: "Premium Velvet & Electroplated Brass Steel",
    dimensions: '31"W x 33"D x 35"H',
    colors: [
      { name: "Ochre Gold", hex: "#D4AF37" },
      { name: "Midnight Navy", hex: "#1D2A44" },
      { name: "Emerald Green", hex: "#1C3B2B" }
    ],
    images: [
      "https://images.unsplash.com/photo-1580481077195-c3a821a58875?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 22,
    rating: 4.8,
    reviewsCount: 42,
    isFeatured: true,
    isNewArrival: true
  },
  {
    _id: "prod-3",
    name: "Arden Solid Walnut Dining Table",
    slug: "arden-solid-walnut-dining-table",
    description: "Seat eight guests comfortably around the warmth of genuine American Walnut. Characterized by subtle beveled edges, organic live grain accents, and a satin non-toxic protective lacquer.",
    price: 1250,
    originalPrice: 1500,
    category: "table",
    room: "Dining Room",
    material: "100% Solid American Black Walnut",
    dimensions: '78"L x 38"W x 30"H',
    colors: [
      { name: "Natural Walnut", hex: "#5C4033" },
      { name: "Caramel Oak", hex: "#8B5A2B" }
    ],
    images: [
      "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 8,
    rating: 5.0,
    reviewsCount: 19,
    isFeatured: true,
    isNewArrival: false
  },
  {
    _id: "prod-4",
    name: "Serena Platform Upholstered King Bed",
    slug: "serena-platform-upholstered-king-bed",
    description: "Transform your bedroom into a 5-star suite. Includes an oversized padded headboard lined in woven linen blend and reinforced engineered slat support system requiring no box spring.",
    price: 1099,
    originalPrice: 1399,
    category: "bed",
    room: "Bedroom",
    material: "Linen-Cotton Blend & Solid Pine Frame",
    dimensions: '82"W x 88"L x 48"H (King)',
    colors: [
      { name: "Sand Beige", hex: "#D6C7B2" },
      { name: "Charcoal Heather", hex: "#3A3D40" }
    ],
    images: [
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1540518614846-7ede433c4ef7?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 11,
    rating: 4.9,
    reviewsCount: 51,
    isFeatured: true,
    isNewArrival: true
  },
  {
    _id: "prod-5",
    name: "Kanso Fluted Oak Sideboard",
    slug: "kanso-fluted-oak-sideboard",
    description: "Featuring tactile vertical reeded panels and soft-closing push-to-open doors, the Kanso Sideboard offers ample storage for tableware, vinyl, or media electronics with internal wire ports.",
    price: 780,
    originalPrice: 950,
    category: "storage",
    room: "Living Room",
    material: "Natural White Oak & Brushed Matte Black Hardware",
    dimensions: '64"W x 18"D x 31"H',
    colors: [
      { name: "White Oak", hex: "#D8C7A5" },
      { name: "Smoked Black Oak", hex: "#2B2825" }
    ],
    images: [
      "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 14,
    rating: 4.7,
    reviewsCount: 23,
    isFeatured: false,
    isNewArrival: true
  },
  {
    _id: "prod-6",
    name: "Lumina Brass Arc Floor Lamp",
    slug: "lumina-brass-arc-floor-lamp",
    description: "An iconic silhouette spanning over lounge seating or reading nooks. Counterbalanced by a genuine white Carrara marble base and frosted dome diffuser for warm ambient radiance.",
    price: 260,
    originalPrice: 320,
    category: "lighting",
    room: "Living Room",
    material: "Solid Carrara Marble & Brushed Brass",
    dimensions: '42"Reach x 78"H',
    colors: [
      { name: "Brushed Brass", hex: "#D4AF37" },
      { name: "Matte Black", hex: "#1A1A1A" }
    ],
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 30,
    rating: 4.8,
    reviewsCount: 64,
    isFeatured: false,
    isNewArrival: false
  },
  {
    _id: "prod-7",
    name: "Verve Ergonomic Mesh Desk Chair",
    slug: "verve-ergonomic-mesh-desk-chair",
    description: "Designed for effortless 10+ hour posture support. 4D adjustable armrests, pneumatic height tilt lock, breathable Korean tensile mesh, and silent rolling dual-caster wheels.",
    price: 420,
    originalPrice: 550,
    category: "chair",
    room: "Home Office",
    material: "Aluminum Alloy & Breathable Korean Mesh",
    dimensions: '26"W x 26"D x 40-44"H',
    colors: [
      { name: "Obsidian Black", hex: "#1A1A1A" },
      { name: "Cloud Grey", hex: "#B0B7BD" }
    ],
    images: [
      "https://images.unsplash.com/photo-1580481077195-c3a821a58875?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 18,
    rating: 4.9,
    reviewsCount: 88,
    isFeatured: false,
    isNewArrival: true
  },
  {
    _id: "prod-8",
    name: "Sylvan Rattan & Ash Nightstand Set",
    slug: "sylvan-rattan-ash-nightstand-set",
    description: "Hand-woven French cane wicker drawer fronts blended with warm ash framing. Features hidden felt-lined top jewelry drawer and integrated cable notch for bedside charging.",
    price: 310,
    originalPrice: 380,
    category: "storage",
    room: "Bedroom",
    material: "Natural Ash Wood & Handwoven Rattan",
    dimensions: '20"W x 18"D x 24"H',
    colors: [
      { name: "Natural Honey", hex: "#C79D67" },
      { name: "Ebonized Black", hex: "#222222" }
    ],
    images: [
      "https://images.unsplash.com/photo-1532323544230-7191fd51bc1b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 25,
    rating: 4.6,
    reviewsCount: 31,
    isFeatured: false,
    isNewArrival: false
  },
  {
    _id: "prod-9",
    name: "Ophelia Cloud Modular Sectional Sofa",
    slug: "ophelia-cloud-modular-sectional-sofa",
    description: "The pinnacle of sink-in comfort. Feather-down channeled blend cushions with modular locking clips allow configuration as an L-shape, U-shape, or extra deep daybed.",
    price: 1850,
    originalPrice: 2200,
    category: "sofa",
    room: "Living Room",
    material: "Down Blend & Belgian Performance Linen",
    dimensions: '118"W x 76"Chaise x 33"H',
    colors: [
      { name: "Chalk White", hex: "#F5F5F0" },
      { name: "Warm Taupe", hex: "#B3A28F" }
    ],
    images: [
      "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 6,
    rating: 5.0,
    reviewsCount: 47,
    isFeatured: true,
    isNewArrival: true
  },
  {
    _id: "prod-10",
    name: "Solstice Round Travertine Coffee Table",
    slug: "solstice-round-travertine-coffee-table",
    description: "Honed Italian travertine stone tabletop resting on three sculptural fluted cylinder pedestals. Sealed for resistance against wine and coffee spills.",
    price: 650,
    originalPrice: 790,
    category: "table",
    room: "Living Room",
    material: "Genuine Italian Roman Travertine",
    dimensions: '38"Diameter x 16"H',
    colors: [
      { name: "Beige Travertine", hex: "#E3DAC9" }
    ],
    images: [
      "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 12,
    rating: 4.8,
    reviewsCount: 16,
    isFeatured: false,
    isNewArrival: false
  },
  {
    _id: "prod-11",
    name: "Bordeaux Leather Recliner & Ottoman",
    slug: "bordeaux-leather-recliner-ottoman",
    description: "Full-grain semi-aniline saddle leather with high-resilience memory foam padding and 360-degree swivel walnut veneer base. Includes matching ergonomic inclined ottoman.",
    price: 920,
    originalPrice: 1100,
    category: "chair",
    room: "Living Room",
    material: "Top-Grain Italian Leather & Walnut Plywood",
    dimensions: '33"W x 35"D x 38"H',
    colors: [
      { name: "Cognac Tan", hex: "#9A5B2D" },
      { name: "Espresso Brown", hex: "#3B2219" }
    ],
    images: [
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1580481077195-c3a821a58875?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 9,
    rating: 4.9,
    reviewsCount: 29,
    isFeatured: true,
    isNewArrival: false
  },
  {
    _id: "prod-12",
    name: "Astral Ceramic Pedestal Table Lamp",
    slug: "astral-ceramic-pedestal-table-lamp",
    description: "Hand-thrown speckled stoneware ceramic base topped with an organic woven linen cone shade. Dimmer rotary knob built seamlessly into the antique brass finial.",
    price: 155,
    originalPrice: 195,
    category: "lighting",
    room: "Bedroom",
    material: "Handcrafted Ceramic & Natural Linen",
    dimensions: '14"W x 22"H',
    colors: [
      { name: "Speckled Sand", hex: "#D9D0C1" },
      { name: "Terracotta Earth", hex: "#C46851" }
    ],
    images: [
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80"
    ],
    stock: 40,
    rating: 4.7,
    reviewsCount: 54,
    isFeatured: false,
    isNewArrival: true
  }
];

// ===================================================
// Cart Storage Service
// ===================================================
const CartService = {
  getCart() {
    try {
      const data = localStorage.getItem('furni_cart');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveCart(cart) {
    localStorage.setItem('furni_cart', JSON.stringify(cart));
    updateNavBadges();
  },

  addItem(product, quantity = 1, selectedColor = null) {
    const cart = this.getCart();
    const color = selectedColor || (product.colors && product.colors.length > 0 ? product.colors[0].name : 'Standard');
    const existingIndex = cart.findIndex(item => item.id === product._id && item.color === color);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        id: product._id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.images && product.images.length > 0 ? product.images[0] : '',
        quantity: quantity,
        color: color
      });
    }

    this.saveCart(cart);
    showToast(`Added "${product.name}" to cart!`, 'success');
  },

  updateQuantity(id, color, delta) {
    let cart = this.getCart();
    const item = cart.find(i => i.id === id && i.color === color);
    if (item) {
      item.quantity += delta;
      if (item.quantity <= 0) {
        cart = cart.filter(i => !(i.id === id && i.color === color));
        showToast('Item removed from cart', 'info');
      }
      this.saveCart(cart);
    }
    return cart;
  },

  removeItem(id, color) {
    let cart = this.getCart();
    cart = cart.filter(i => !(i.id === id && i.color === color));
    this.saveCart(cart);
    showToast('Item removed from cart', 'info');
    return cart;
  },

  clearCart() {
    localStorage.removeItem('furni_cart');
    localStorage.removeItem('furni_coupon');
    updateNavBadges();
  },

  getCount() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + item.quantity, 0);
  },

  getSubtotal() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }
};

// ===================================================
// Wishlist Storage Service
// ===================================================
const WishlistService = {
  getWishlist() {
    try {
      const data = localStorage.getItem('furni_wishlist');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  toggleWishlist(productId) {
    let wishlist = this.getWishlist();
    const index = wishlist.indexOf(productId);
    let added = false;
    if (index > -1) {
      wishlist.splice(index, 1);
      showToast('Removed from wishlist', 'info');
    } else {
      wishlist.push(productId);
      showToast('Saved to wishlist!', 'success');
      added = true;
    }
    localStorage.setItem('furni_wishlist', JSON.stringify(wishlist));
    updateNavBadges();
    return added;
  },

  isWishlisted(productId) {
    const wishlist = this.getWishlist();
    return wishlist.includes(productId);
  },

  getCount() {
    return this.getWishlist().length;
  }
};

// ===================================================
// Toast Notification Helper
// ===================================================
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let icon = 'fa-check-circle';
  if (type === 'error') icon = 'fa-circle-exclamation';
  if (type === 'info') icon = 'fa-circle-info';

  toast.innerHTML = `
    <i class="fa-solid ${icon} toast-icon"></i>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  // Trigger enter animation
  setTimeout(() => toast.classList.add('show'), 10);

  // Auto remove after 3.5s
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// ===================================================
// Badges and Navigation State
// ===================================================
function updateNavBadges() {
  const cartBadges = document.querySelectorAll('.cart-count-badge');
  const cartCount = CartService.getCount();
  cartBadges.forEach(badge => {
    badge.textContent = cartCount;
    badge.style.display = cartCount > 0 ? 'grid' : 'none';
  });

  const wishlistBadges = document.querySelectorAll('.wishlist-count-badge');
  const wishlistCount = WishlistService.getCount();
  wishlistBadges.forEach(badge => {
    badge.textContent = wishlistCount;
    badge.style.display = wishlistCount > 0 ? 'grid' : 'none';
  });
}

function initUserAuthUI() {
  const userBtn = document.getElementById('user-auth-btn');
  if (!userBtn) return;

  const token = localStorage.getItem('furni_token');
  const userJson = localStorage.getItem('furni_user');

  if (token && userJson) {
    try {
      const user = JSON.parse(userJson);
      userBtn.innerHTML = `
        <i class="fa-solid fa-user-check"></i>
        <span>${user.name.split(' ')[0]}</span>
      `;
      userBtn.href = '#';
      userBtn.title = `Logged in as ${user.name} (Click to Logout)`;
      userBtn.onclick = (e) => {
        e.preventDefault();
        if (confirm(`Logged in as ${user.name} (${user.email}). Do you want to log out?`)) {
          localStorage.removeItem('furni_token');
          localStorage.removeItem('furni_user');
          showToast('You have been logged out.', 'info');
          setTimeout(() => window.location.reload(), 800);
        }
      };
    } catch {
      // Fall through
    }
  }
}

// ===================================================
// Mobile Navigation Drawer
// ===================================================
function initMobileMenu() {
  const toggleBtn = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        if (navLinks.classList.contains('active')) {
          icon.className = 'fa-solid fa-xmark';
        } else {
          icon.className = 'fa-solid fa-bars';
        }
      }
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (!toggleBtn.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('active');
        const icon = toggleBtn.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-bars';
      }
    });
  }
}

// ===================================================
// Quick-View Modal Helper
// ===================================================
function openQuickView(product) {
  let modal = document.getElementById('quickview-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'quickview-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  const primaryImg = product.images && product.images[0] ? product.images[0] : '';
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  modal.innerHTML = `
    <div class="modal-content" style="padding: 2.5rem; max-width: 820px;">
      <button class="modal-close-btn" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: center;">
        <div style="border-radius: 12px; overflow: hidden; height: 350px;">
          <img src="${primaryImg}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>
        <div>
          <span style="font-size: 0.75rem; font-weight: 700; color: var(--color-accent-dark); text-transform: uppercase;">${product.category}</span>
          <h3 style="font-family: var(--font-serif); font-size: 1.65rem; margin: 0.35rem 0 0.75rem; color: var(--color-primary);">${product.name}</h3>
          <div style="display: flex; align-items: baseline; gap: 0.75rem; margin-bottom: 1rem;">
            <span style="font-size: 1.5rem; font-weight: 700; color: var(--color-primary); font-family: var(--font-serif);">$${product.price}</span>
            ${product.originalPrice ? `<span style="text-decoration: line-through; color: var(--color-text-light);">$${product.originalPrice}</span>` : ''}
            ${discount > 0 ? `<span class="badge badge-sale">${discount}% OFF</span>` : ''}
          </div>
          <p style="font-size: 0.875rem; color: var(--color-text-muted); line-height: 1.6; margin-bottom: 1.5rem;">${product.description.slice(0, 160)}...</p>
          <div style="display: flex; gap: 1rem;">
            <button class="btn btn-primary" onclick="CartService.addItem(FALLBACK_PRODUCTS.find(p => p._id === '${product._id}') || ${JSON.stringify(product).replace(/"/g, '&quot;')}); closeModal();">
              <i class="fa-solid fa-bag-shopping"></i> Add To Cart
            </button>
            <a href="product-details.html?id=${product._id}" class="btn btn-outline">
              Full Details
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('active');
}

function closeModal() {
  const modal = document.querySelector('.modal-overlay.active');
  if (modal) {
    modal.classList.remove('active');
  }
}

// Global modal background click close
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    closeModal();
  }
});

// Run common initializations on page load
document.addEventListener('DOMContentLoaded', () => {
  updateNavBadges();
  initUserAuthUI();
  initMobileMenu();
});
