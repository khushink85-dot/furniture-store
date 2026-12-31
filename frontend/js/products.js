/**
 * FurniCraft - Luxury Furniture & Interior Lifestyle
 * Products Catalog, Filtering & Product Detail Page Controller: products.js
 */

let allProductsList = [];
let currentCategory = 'all';
let currentRoom = 'all';
let currentMaxPrice = 2500;
let currentSort = 'featured';
let searchQuery = '';

// ===================================================
// Fetch Products (API with local fallback)
// ===================================================
async function fetchProducts(params = {}) {
  try {
    const query = new URLSearchParams(params).toString();
    const url = `${API_BASE_URL}/products${query ? '?' + query : ''}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.products && data.products.length > 0) {
        return data.products;
      }
    }
  } catch (err) {
    console.warn('API fetchProducts unreachable, using fallback dataset:', err.message);
  }
  return FALLBACK_PRODUCTS;
}

async function fetchProductById(id) {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.product) {
        return data.product;
      }
    }
  } catch (err) {
    console.warn('API fetchProductById unreachable, using fallback dataset:', err.message);
  }
  return FALLBACK_PRODUCTS.find(p => p._id === id || p.slug === id) || FALLBACK_PRODUCTS[0];
}

// ===================================================
// Render Product Card HTML
// ===================================================
function createProductCardHTML(product) {
  const isWish = WishlistService.isWishlisted(product._id);
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const primaryImg = product.images && product.images.length > 0 ? product.images[0] : '';

  return `
    <article class="product-card" data-id="${product._id}">
      <div class="product-thumb">
        <a href="product-details.html?id=${product._id}">
          <img src="${primaryImg}" alt="${product.name}" loading="lazy">
        </a>
        <div class="product-badges">
          ${discount > 0 ? `<span class="badge badge-sale">-${discount}%</span>` : ''}
          ${product.isNewArrival ? `<span class="badge badge-new">New</span>` : ''}
        </div>
        <div class="product-action-icons">
          <button class="action-icon-btn ${isWish ? 'active' : ''}" title="Save to Wishlist" onclick="toggleCardWishlist(this, '${product._id}')">
            <i class="fa-${isWish ? 'solid' : 'regular'} fa-heart"></i>
          </button>
          <button class="action-icon-btn" title="Quick View" onclick="handleCardQuickView('${product._id}')">
            <i class="fa-solid fa-eye"></i>
          </button>
        </div>
        <div class="product-quick-add">
          <button class="btn btn-primary btn-sm btn-full" onclick="handleCardQuickAdd('${product._id}')">
            <i class="fa-solid fa-bag-shopping"></i> Quick Add
          </button>
        </div>
      </div>
      <div class="product-body">
        <span class="product-category">${product.category}</span>
        <h3 class="product-title">
          <a href="product-details.html?id=${product._id}">${product.name}</a>
        </h3>
        <div class="product-rating">
          <i class="fa-solid fa-star"></i>
          <span>${product.rating ? product.rating.toFixed(1) : '4.8'}</span>
          <span class="count">(${product.reviewsCount || 24})</span>
        </div>
        <div class="product-price-row">
          <span class="current-price">$${product.price}</span>
          ${product.originalPrice ? `<span class="original-price">$${product.originalPrice}</span>` : ''}
        </div>
      </div>
    </article>
  `;
}

// Global card action handlers
window.toggleCardWishlist = function (btn, productId) {
  const isAdded = WishlistService.toggleWishlist(productId);
  const icon = btn.querySelector('i');
  if (isAdded) {
    btn.classList.add('active');
    icon.className = 'fa-solid fa-heart';
  } else {
    btn.classList.remove('active');
    icon.className = 'fa-regular fa-heart';
  }
};

window.handleCardQuickAdd = function (productId) {
  const product = allProductsList.find(p => p._id === productId) || FALLBACK_PRODUCTS.find(p => p._id === productId);
  if (product) {
    CartService.addItem(product, 1);
  }
};

window.handleCardQuickView = function (productId) {
  const product = allProductsList.find(p => p._id === productId) || FALLBACK_PRODUCTS.find(p => p._id === productId);
  if (product) {
    openQuickView(product);
  }
};

// ===================================================
// Homepage Featured Products Grid
// ===================================================
async function initFeaturedProducts() {
  const container = document.getElementById('featured-products-grid');
  if (!container) return;

  container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem;"><i class="fa-solid fa-circle-notch fa-spin fa-2x"></i></div>';
  allProductsList = await fetchProducts();
  const featured = allProductsList.filter(p => p.isFeatured).slice(0, 8);

  if (featured.length === 0) {
    container.innerHTML = allProductsList.slice(0, 8).map(createProductCardHTML).join('');
  } else {
    container.innerHTML = featured.map(createProductCardHTML).join('');
  }
}

// ===================================================
// Catalog Page Logic & Filtering
// ===================================================
async function initCatalogPage() {
  const grid = document.getElementById('catalog-products-grid');
  if (!grid) return;

  // Read URL query params if any (e.g. ?category=sofa or ?q=dining)
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('category')) currentCategory = urlParams.get('category').toLowerCase();
  if (urlParams.get('room')) currentRoom = urlParams.get('room');
  if (urlParams.get('q')) searchQuery = urlParams.get('q');

  const searchInput = document.getElementById('catalog-search-input');
  if (searchInput && searchQuery) {
    searchInput.value = searchQuery;
  }

  grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 4rem;"><i class="fa-solid fa-circle-notch fa-spin fa-2x"></i></div>';
  allProductsList = await fetchProducts();

  setupCatalogFilters();
  renderFilteredCatalog();
}

function setupCatalogFilters() {
  // Category buttons
  const catButtons = document.querySelectorAll('[data-filter-category]');
  catButtons.forEach(btn => {
    if (btn.getAttribute('data-filter-category') === currentCategory) {
      btn.classList.add('active');
    }
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      catButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.getAttribute('data-filter-category');
      renderFilteredCatalog();
    });
  });

  // Room buttons
  const roomButtons = document.querySelectorAll('[data-filter-room]');
  roomButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      roomButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentRoom = btn.getAttribute('data-filter-room');
      renderFilteredCatalog();
    });
  });

  // Price range slider
  const priceSlider = document.getElementById('price-range-slider');
  const priceMaxLabel = document.getElementById('price-max-label');
  if (priceSlider) {
    priceSlider.addEventListener('input', (e) => {
      currentMaxPrice = Number(e.target.value);
      if (priceMaxLabel) priceMaxLabel.textContent = `$${currentMaxPrice}`;
      renderFilteredCatalog();
    });
  }

  // Sort dropdown
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderFilteredCatalog();
    });
  }

  // Search input
  const searchInput = document.getElementById('catalog-search-input');
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        searchQuery = e.target.value.trim().toLowerCase();
        renderFilteredCatalog();
      }, 250);
    });
  }

  // Reset filters
  const resetBtn = document.getElementById('reset-filters-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      currentCategory = 'all';
      currentRoom = 'all';
      currentMaxPrice = 2500;
      searchQuery = '';
      currentSort = 'featured';

      catButtons.forEach(b => b.classList.remove('active'));
      document.querySelector('[data-filter-category="all"]')?.classList.add('active');
      roomButtons.forEach(b => b.classList.remove('active'));
      document.querySelector('[data-filter-room="all"]')?.classList.add('active');

      if (priceSlider) priceSlider.value = 2500;
      if (priceMaxLabel) priceMaxLabel.textContent = '$2500';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';

      renderFilteredCatalog();
    });
  }
}

function renderFilteredCatalog() {
  const grid = document.getElementById('catalog-products-grid');
  const countEl = document.getElementById('catalog-results-count');
  if (!grid) return;

  let filtered = [...allProductsList];

  // Category filter
  if (currentCategory && currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category.toLowerCase() === currentCategory.toLowerCase());
  }

  // Room filter
  if (currentRoom && currentRoom !== 'all') {
    filtered = filtered.filter(p => p.room && p.room.toLowerCase().includes(currentRoom.toLowerCase()));
  }

  // Max price filter
  filtered = filtered.filter(p => p.price <= currentMaxPrice);

  // Search query filter
  if (searchQuery) {
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(searchQuery) ||
      p.description.toLowerCase().includes(searchQuery) ||
      (p.material && p.material.toLowerCase().includes(searchQuery))
    );
  }

  // Sorting
  if (currentSort === 'price_asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'price_desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (currentSort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (currentSort === 'name_asc') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  // Update counter
  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${allProductsList.length} items`;
  }

  // Render items or empty state
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-catalog">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h3>No matching furniture found</h3>
        <p>Try relaxing your filters or searching for different keywords.</p>
        <button class="btn btn-outline" onclick="document.getElementById('reset-filters-btn').click()">Clear All Filters</button>
      </div>
    `;
  } else {
    grid.innerHTML = filtered.map(createProductCardHTML).join('');
  }
}

// ===================================================
// Product Details Page
// ===================================================
async function initProductDetailsPage() {
  const detailContainer = document.getElementById('product-detail-content');
  if (!detailContainer) return;

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'prod-1';

  detailContainer.innerHTML = '<div style="text-align: center; padding: 6rem;"><i class="fa-solid fa-circle-notch fa-spin fa-2x"></i></div>';

  const product = await fetchProductById(productId);
  allProductsList = await fetchProducts();

  document.title = `${product.name} | FurniCraft Luxury`;

  // Update Breadcrumbs
  const breadcrumbCategory = document.getElementById('breadcrumb-category');
  const breadcrumbTitle = document.getElementById('breadcrumb-title');
  if (breadcrumbCategory) breadcrumbCategory.textContent = product.category;
  if (breadcrumbTitle) breadcrumbTitle.textContent = product.name;

  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  let selectedColor = product.colors && product.colors.length > 0 ? product.colors[0].name : 'Default';
  let quantity = 1;

  detailContainer.innerHTML = `
    <div class="product-detail-grid">
      <!-- Gallery Column -->
      <div class="gallery-container">
        <div class="gallery-main-img">
          <img id="main-detail-img" src="${product.images[0]}" alt="${product.name}">
        </div>
        ${product.images.length > 1 ? `
          <div class="gallery-thumbnails">
            ${product.images.map((img, idx) => `
              <div class="thumbnail-item ${idx === 0 ? 'active' : ''}" onclick="changeDetailImage(this, '${img}')">
                <img src="${img}" alt="${product.name} view ${idx + 1}">
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <!-- Info Column -->
      <div class="product-detail-info">
        <span class="detail-category">${product.category} &bull; ${product.room || 'Living Room'}</span>
        <h1 class="detail-title">${product.name}</h1>
        
        <div class="detail-rating">
          <div>
            ${Array.from({ length: 5 }).map((_, i) => `<i class="fa-${i < Math.floor(product.rating) ? 'solid' : 'regular'} fa-star"></i>`).join('')}
          </div>
          <span>${product.rating.toFixed(1)} (${product.reviewsCount} customer reviews)</span>
        </div>

        <div class="detail-price-box">
          <span class="detail-price">$${product.price}</span>
          ${product.originalPrice ? `<span class="detail-original-price">$${product.originalPrice}</span>` : ''}
          ${discount > 0 ? `<span class="detail-discount-tag">${discount}% OFF</span>` : ''}
        </div>

        <p class="detail-description">${product.description}</p>

        <!-- Color Swatches -->
        ${product.colors && product.colors.length > 0 ? `
          <div class="detail-options-group">
            <span class="options-label">Finish / Shade: <span id="selected-color-label">${selectedColor}</span></span>
            <div class="color-swatches">
              ${product.colors.map((c, i) => `
                <button type="button" class="color-swatch-btn ${i === 0 ? 'active' : ''}" 
                  style="background-color: ${c.hex};" 
                  title="${c.name}" 
                  onclick="selectDetailColor(this, '${c.name}')">
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Actions -->
        <div class="detail-actions-row">
          <div class="quantity-picker">
            <button type="button" class="qty-btn" onclick="updateDetailQty(-1)"><i class="fa-solid fa-minus"></i></button>
            <input type="text" id="detail-qty-val" class="qty-input" value="1" readonly>
            <button type="button" class="qty-btn" onclick="updateDetailQty(1)"><i class="fa-solid fa-plus"></i></button>
          </div>

          <button type="button" class="btn btn-primary" id="detail-add-to-cart-btn">
            <i class="fa-solid fa-bag-shopping"></i> Add To Cart
          </button>

          <button type="button" class="wishlist-toggle-btn" id="detail-wishlist-btn" title="Add to Wishlist">
            <i class="fa-${WishlistService.isWishlisted(product._id) ? 'solid' : 'regular'} fa-heart"></i>
          </button>
        </div>

        <!-- Highlight Boxes -->
        <div class="detail-highlights">
          <div class="highlight-box">
            <i class="fa-solid fa-truck-fast"></i>
            <div>
              <strong>Free White-Glove Delivery</strong>
              <p style="font-size: 0.75rem; color: var(--color-text-muted);">Delivered and assembled inside your room</p>
            </div>
          </div>
          <div class="highlight-box">
            <i class="fa-solid fa-shield-halved"></i>
            <div>
              <strong>10-Year Frame Warranty</strong>
              <p style="font-size: 0.75rem; color: var(--color-text-muted);">Crafted to stand the test of time</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabbed Specifications & Care -->
    <div class="product-tabs-section">
      <div class="tabs-nav">
        <button class="tab-link active" onclick="switchDetailTab(this, 'tab-specs')">Specifications</button>
        <button class="tab-link" onclick="switchDetailTab(this, 'tab-shipping')">Delivery & Assembly</button>
        <button class="tab-link" onclick="switchDetailTab(this, 'tab-reviews')">Customer Reviews (${product.reviewsCount})</button>
      </div>

      <div id="tab-specs" class="tab-pane active">
        <table class="specs-table">
          <tbody>
            <tr>
              <td>Dimensions</td>
              <td>${product.dimensions || '88"W x 36"D x 32"H'}</td>
            </tr>
            <tr>
              <td>Material Composition</td>
              <td>${product.material || 'Solid Kiln-Dried Hardwood & Performance Fabric'}</td>
            </tr>
            <tr>
              <td>Room Suitability</td>
              <td>${product.room || 'Living Room, Lounge'}</td>
            </tr>
            <tr>
              <td>Care Instructions</td>
              <td>Vacuum regularly using a soft brush attachment. Blot spills promptly with a dry cloth.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div id="tab-shipping" class="tab-pane">
        <div style="max-width: 720px; line-height: 1.8; color: var(--color-text-muted);">
          <p style="margin-bottom: 1rem;">Every piece is handcrafted and packaged with edge protection to ensure pristine delivery. Our logistics team handles unboxing, inspection, and placement in your desired room.</p>
          <ul style="list-style: disc; margin-left: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem;">
            <li>Standard dispatched transit time: 3 - 5 business days</li>
            <li>Free returns within 30 days of receiving your item</li>
            <li>Carbon-neutral shipping certified</li>
          </ul>
        </div>
      </div>

      <div id="tab-reviews" class="tab-pane">
        <div style="max-width: 720px;">
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem;">
            <span style="font-size: 3rem; font-weight: 700; font-family: var(--font-serif);">${product.rating.toFixed(1)}</span>
            <div>
              <div style="color: #EAB308; font-size: 1.2rem;">
                <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
              </div>
              <span style="font-size: 0.875rem; color: var(--color-text-muted);">Based on ${product.reviewsCount} verified reviews</span>
            </div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 1.5rem;">
            <div style="background-color: var(--color-surface); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--color-border-light);">
              <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                <strong>Alexandra Miller</strong>
                <span style="font-size: 0.8rem; color: var(--color-text-muted);">Verified Buyer &bull; 2 weeks ago</span>
              </div>
              <div style="color: #EAB308; font-size: 0.85rem; margin-bottom: 0.5rem;">
                <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
              </div>
              <p style="font-size: 0.9rem; color: var(--color-text-main);">The craftsmanship exceeded my expectations. Cushions are firm yet plush, and the wood finish matches our Scandinavian interior impeccably.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Related Products -->
    <div style="margin-top: 5rem;">
      <div class="section-header" style="margin-bottom: 2.5rem; text-align: left;">
        <span class="section-subtitle">Complete The Look</span>
        <h2 class="section-title">Similar Curations</h2>
      </div>
      <div class="products-grid" id="related-products-grid"></div>
    </div>
  `;

  // Hook image thumbnails
  window.changeDetailImage = function (thumb, src) {
    document.querySelectorAll('.thumbnail-item').forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');
    document.getElementById('main-detail-img').src = src;
  };

  // Hook color selection
  window.selectDetailColor = function (btn, colorName) {
    document.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedColor = colorName;
    document.getElementById('selected-color-label').textContent = colorName;
  };

  // Hook quantity picker
  window.updateDetailQty = function (delta) {
    quantity = Math.max(1, quantity + delta);
    document.getElementById('detail-qty-val').value = quantity;
  };

  // Hook Add To Cart
  document.getElementById('detail-add-to-cart-btn').addEventListener('click', () => {
    CartService.addItem(product, quantity, selectedColor);
  });

  // Hook Wishlist Toggle
  const wishBtn = document.getElementById('detail-wishlist-btn');
  wishBtn.addEventListener('click', () => {
    const isAdded = WishlistService.toggleWishlist(product._id);
    const icon = wishBtn.querySelector('i');
    icon.className = `fa-${isAdded ? 'solid' : 'regular'} fa-heart`;
  });

  // Hook Tab switcher
  window.switchDetailTab = function (btn, paneId) {
    document.querySelectorAll('.tab-link').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(paneId).classList.add('active');
  };

  // Render related products
  const relatedGrid = document.getElementById('related-products-grid');
  if (relatedGrid) {
    const related = allProductsList
      .filter(p => p._id !== product._id && p.category === product.category)
      .slice(0, 4);
    if (related.length === 0) {
      relatedGrid.innerHTML = allProductsList.filter(p => p._id !== product._id).slice(0, 4).map(createProductCardHTML).join('');
    } else {
      relatedGrid.innerHTML = related.map(createProductCardHTML).join('');
    }
  }
}

// Auto init based on presence of DOM elements
document.addEventListener('DOMContentLoaded', () => {
  initFeaturedProducts();
  initCatalogPage();
  initProductDetailsPage();
});
