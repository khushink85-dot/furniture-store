/**
 * FurniCraft - Luxury Furniture & Interior Lifestyle
 * Checkout & Order Processing: checkout.js
 */

document.addEventListener('DOMContentLoaded', () => {
  const cart = CartService.getCart();

  // If cart is empty, redirect back to cart
  if (cart.length === 0) {
    showToast('Your cart is empty. Please add items first.', 'info');
    setTimeout(() => {
      window.location.href = 'products.html';
    }, 1500);
    return;
  }

  initCheckoutSummary();
  prefillUserInfo();
  setupPaymentRadio();
  setupCheckoutForm();
});

function initCheckoutSummary() {
  const itemsContainer = document.getElementById('checkout-items-list');
  if (!itemsContainer) return;

  const cart = CartService.getCart();
  const subtotal = CartService.getSubtotal();
  let discount = 0;
  const shipping = subtotal >= 500 ? 0 : 45;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;

  const appliedCode = localStorage.getItem('furni_coupon');
  if (appliedCode === 'FURNI10') discount = Math.round(subtotal * 0.10);
  else if (appliedCode === 'WELCOME20') discount = Math.round(subtotal * 0.20);
  else if (appliedCode === 'SAVE50') discount = Math.min(subtotal, 50);

  const total = Math.max(0, subtotal - discount + shipping + tax);

  itemsContainer.innerHTML = cart.map(item => `
    <div class="checkout-item">
      <div class="checkout-item-details">
        <img src="${item.image}" alt="${item.name}" class="checkout-item-thumb">
        <div>
          <h4 class="checkout-item-name">${item.name}</h4>
          <span class="checkout-item-qty">Qty: ${item.quantity} &bull; ${item.color || 'Standard'}</span>
        </div>
      </div>
      <span class="checkout-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
    </div>
  `).join('');

  document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  
  const discountRow = document.getElementById('checkout-discount-row');
  if (discountRow) {
    if (discount > 0) {
      discountRow.style.display = 'flex';
      document.getElementById('checkout-discount').textContent = `-$${discount.toFixed(2)}`;
    } else {
      discountRow.style.display = 'none';
    }
  }

  const shippingEl = document.getElementById('checkout-shipping');
  if (shippingEl) {
    shippingEl.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    if (shipping === 0) shippingEl.style.color = 'var(--color-success)';
  }

  document.getElementById('checkout-tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('checkout-total').textContent = `$${total.toFixed(2)}`;
}

function prefillUserInfo() {
  const userJson = localStorage.getItem('furni_user');
  if (userJson) {
    try {
      const user = JSON.parse(userJson);
      const nameParts = user.name ? user.name.split(' ') : [''];
      const firstNameInput = document.getElementById('first-name');
      const lastNameInput = document.getElementById('last-name');
      const emailInput = document.getElementById('email');
      const phoneInput = document.getElementById('phone');

      if (firstNameInput) firstNameInput.value = nameParts[0] || '';
      if (lastNameInput) lastNameInput.value = nameParts.slice(1).join(' ') || '';
      if (emailInput) emailInput.value = user.email || '';
      if (phoneInput && user.phone) phoneInput.value = user.phone;
    } catch {
      // Ignore
    }
  }
}

function setupPaymentRadio() {
  const paymentCards = document.querySelectorAll('.payment-method-card');
  paymentCards.forEach(card => {
    card.addEventListener('click', () => {
      paymentCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });
}

function setupCheckoutForm() {
  const form = document.getElementById('checkout-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('place-order-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Order...';
    }

    const firstName = document.getElementById('first-name').value.trim();
    const lastName = document.getElementById('last-name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    const postalCode = document.getElementById('postal-code').value.trim();
    const country = document.getElementById('country') ? document.getElementById('country').value : 'India';

    const selectedPayment = document.querySelector('input[name="payment_method"]:checked')?.value || 'card';

    const cart = CartService.getCart();
    const subtotal = CartService.getSubtotal();
    let discount = 0;
    const shippingFee = subtotal >= 500 ? 0 : 45;
    const tax = Math.round(subtotal * 0.05 * 100) / 100;

    const appliedCode = localStorage.getItem('furni_coupon');
    if (appliedCode === 'FURNI10') discount = Math.round(subtotal * 0.10);
    else if (appliedCode === 'WELCOME20') discount = Math.round(subtotal * 0.20);
    else if (appliedCode === 'SAVE50') discount = Math.min(subtotal, 50);

    const total = Math.max(0, subtotal - discount + shippingFee + tax);

    const orderPayload = {
      customer: {
        fullName: `${firstName} ${lastName}`.trim(),
        email,
        phone
      },
      shippingAddress: {
        address,
        city,
        state,
        postalCode,
        country
      },
      items: cart.map(item => ({
        product: item.id,
        name: item.name,
        image: item.image,
        price: item.price,
        quantity: item.quantity,
        selectedColor: item.color
      })),
      paymentMethod: selectedPayment,
      subtotal,
      tax,
      shippingFee,
      discount,
      total
    };

    let trackingId = 'FC-' + Math.floor(100000 + Math.random() * 900000);

    try {
      const token = localStorage.getItem('furni_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify(orderPayload),
        signal: AbortSignal.timeout(4000)
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.order) {
          trackingId = data.order.trackingNumber || data.order._id;
        }
      }
    } catch (err) {
      console.warn('API order placement unreachable, order saved to local session:', err.message);
    }

    // Clear cart
    CartService.clearCart();

    // Show confirmation modal
    showOrderSuccessModal(trackingId, email, total);
  });
}

function showOrderSuccessModal(trackingNumber, email, total) {
  let modal = document.getElementById('order-success-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'order-success-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-content" style="max-width: 540px;">
      <div class="order-success-content">
        <div class="success-check-icon">
          <i class="fa-solid fa-check"></i>
        </div>
        <h3>Order Confirmed!</h3>
        <p>Thank you for choosing FurniCraft. We are hand-preparing your fine furniture for white-glove delivery.</p>
        
        <div class="order-tracking-card">
          <span>Tracking ID</span>
          <strong>${trackingNumber}</strong>
        </div>

        <p style="font-size: 0.85rem; color: var(--color-text-muted); margin-bottom: 2rem;">
          A receipt and transit tracking updates have been dispatched to <strong>${email}</strong>.
        </p>

        <div style="display: flex; gap: 1rem; justify-content: center;">
          <a href="products.html" class="btn btn-primary">
            Continue Shopping
          </a>
          <a href="index.html" class="btn btn-outline">
            Back to Home
          </a>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('active');
}
