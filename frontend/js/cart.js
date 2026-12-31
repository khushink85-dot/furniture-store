/**
 * FurniCraft - Luxury Furniture & Interior Lifestyle
 * Shopping Cart Management: cart.js
 */

const COUPONS = {
  'FURNI10': { type: 'percent', value: 10, label: '10% Storewide Welcome Discount' },
  'WELCOME20': { type: 'percent', value: 20, label: '20% VIP New Customer Discount' },
  'SAVE50': { type: 'fixed', value: 50, label: '$50 Flat Holiday Voucher' }
};

function renderCartPage() {
  const tableBody = document.getElementById('cart-items-body');
  const cartContent = document.getElementById('cart-content-container');
  const emptyView = document.getElementById('empty-cart-view');

  if (!tableBody || !cartContent || !emptyView) return;

  const cart = CartService.getCart();

  if (cart.length === 0) {
    cartContent.style.display = 'none';
    emptyView.style.display = 'block';
    return;
  }

  cartContent.style.display = 'grid';
  emptyView.style.display = 'none';

  tableBody.innerHTML = cart.map(item => `
    <tr data-cart-item="${item.id}" data-cart-color="${item.color}">
      <td>
        <div class="cart-item-info">
          <img src="${item.image}" alt="${item.name}" class="cart-item-img">
          <div>
            <h4 class="cart-item-title">${item.name}</h4>
            <span class="cart-item-variant">Shade: <strong>${item.color || 'Standard'}</strong></span>
          </div>
        </div>
      </td>
      <td class="cart-unit-price">$${item.price}</td>
      <td>
        <div class="quantity-picker" style="height: 38px;">
          <button type="button" class="qty-btn" style="width: 32px; height: 38px;" onclick="handleQuantityChange('${item.id}', '${item.color}', -1)"><i class="fa-solid fa-minus" style="font-size: 0.8rem;"></i></button>
          <input type="text" class="qty-input" style="width: 38px;" value="${item.quantity}" readonly>
          <button type="button" class="qty-btn" style="width: 32px; height: 38px;" onclick="handleQuantityChange('${item.id}', '${item.color}', 1)"><i class="fa-solid fa-plus" style="font-size: 0.8rem;"></i></button>
        </div>
      </td>
      <td class="cart-subtotal-price">$${(item.price * item.quantity).toFixed(2)}</td>
      <td>
        <button type="button" class="cart-remove-btn" title="Remove Item" onclick="handleRemoveCartItem('${item.id}', '${item.color}')">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </td>
    </tr>
  `).join('');

  updateCartSummary();
}

function handleQuantityChange(id, color, delta) {
  CartService.updateQuantity(id, color, delta);
  renderCartPage();
}

function handleRemoveCartItem(id, color) {
  CartService.removeItem(id, color);
  renderCartPage();
}

function updateCartSummary() {
  const subtotal = CartService.getSubtotal();
  let discount = 0;
  let shipping = subtotal >= 500 || subtotal === 0 ? 0 : 45;
  const tax = Math.round(subtotal * 0.05 * 100) / 100; // 5% VAT / sales tax

  const appliedCode = localStorage.getItem('furni_coupon');
  const promoNotice = document.getElementById('applied-coupon-notice');

  if (appliedCode && COUPONS[appliedCode]) {
    const coup = COUPONS[appliedCode];
    if (coup.type === 'percent') {
      discount = Math.round(subtotal * (coup.value / 100));
    } else {
      discount = Math.min(subtotal, coup.value);
    }

    if (promoNotice) {
      promoNotice.style.display = 'flex';
      promoNotice.innerHTML = `
        <span><i class="fa-solid fa-tag"></i> <strong>${appliedCode}</strong> applied: -${discount}</span>
        <button type="button" onclick="removeCoupon()" style="color: var(--color-danger); font-size: 0.8rem;">Remove</button>
      `;
    }
  } else {
    if (promoNotice) promoNotice.style.display = 'none';
  }

  const total = Math.max(0, subtotal - discount + shipping + tax);

  // Update DOM numbers
  const subtotalEl = document.getElementById('cart-subtotal');
  const discountRow = document.getElementById('cart-discount-row');
  const discountEl = document.getElementById('cart-discount-val');
  const shippingEl = document.getElementById('cart-shipping');
  const taxEl = document.getElementById('cart-tax');
  const totalEl = document.getElementById('cart-total');

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  
  if (discountRow && discountEl) {
    if (discount > 0) {
      discountRow.style.display = 'flex';
      discountEl.textContent = `-$${discount.toFixed(2)}`;
    } else {
      discountRow.style.display = 'none';
    }
  }

  if (shippingEl) {
    shippingEl.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    if (shipping === 0) shippingEl.style.color = 'var(--color-success)';
  }

  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

function applyCoupon(code) {
  const cleanCode = code.trim().toUpperCase();
  if (COUPONS[cleanCode]) {
    localStorage.setItem('furni_coupon', cleanCode);
    showToast(`Promo code "${cleanCode}" applied!`, 'success');
    updateCartSummary();
  } else {
    showToast('Invalid coupon code. Try "FURNI10"', 'error');
  }
}

function removeCoupon() {
  localStorage.removeItem('furni_coupon');
  showToast('Coupon code removed', 'info');
  updateCartSummary();
}

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();

  const couponForm = document.getElementById('coupon-form');
  const couponInput = document.getElementById('coupon-input');

  if (couponForm && couponInput) {
    couponForm.addEventListener('submit', (e) => {
      e.preventDefault();
      applyCoupon(couponInput.value);
      couponInput.value = '';
    });
  }

  const clearCartBtn = document.getElementById('clear-cart-btn');
  if (clearCartBtn) {
    clearCartBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear your shopping cart?')) {
        CartService.clearCart();
        renderCartPage();
      }
    });
  }
});
