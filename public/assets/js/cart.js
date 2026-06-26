document.addEventListener('DOMContentLoaded', () => {
  // 1. Cart State
  let cart = JSON.parse(localStorage.getItem('chick_n_buns_cart')) || [];

  // 2. Inject Cart DOM Elements Dynamically
  const injectCartDOM = () => {
    // If elements already exist, do not inject again
    if (document.getElementById('cart-drawer')) return;

    // Create Overlay
    const overlay = document.createElement('div');
    overlay.id = 'cart-overlay';
    document.body.appendChild(overlay);

    // Create Drawer
    const drawer = document.createElement('div');
    drawer.id = 'cart-drawer';
    drawer.innerHTML = `
      <div class="cart-header">
        <h2>Your Orders</h2>
        <button class="cart-close-btn">&times;</button>
      </div>
      <div class="cart-items-list"></div>
      <div class="cart-footer">
        <div class="cart-total-row">
          <span class="cart-total-label">Total Amount:</span>
          <span class="cart-total-value">₹0</span>
        </div>
        <div class="cart-checkout-btns">
          <button class="btn-cart-whatsapp">
            <svg viewBox="0 0 24 24"><path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 001.333 4.982L2 22l5.233-1.372a9.994 9.994 0 004.781 1.218h.004c5.502 0 9.993-4.473 9.994-9.985A9.97 9.97 0 0012.012 2zm5.718 13.962c-.243.686-1.22 1.258-1.684 1.348-.46.09-1.014.16-3.003-.662-2.545-1.054-4.163-3.642-4.29-3.812-.127-.17-.935-1.247-.935-2.378 0-1.13.59-1.685.8-.19.21-.05.474-.08.683-.08.204 0 .48-.08.75.568.283.686.965 2.355 1.048 2.525.083.17.138.367.028.59-.11.225-.165.367-.33.568-.166.19-.346.425-.496.57-.16.15-.328.315-.14.64 1.13 1.94 2.82 3.197 3.73 3.6 1.48.65.25.105.77-.492.203-.23.23.08.35.348-.12.268-.268.568.568 1.468-.14.394-.654.542-1.077.568z"/></svg>
            WhatsApp Checkout
          </button>
          <a href="tel:+919801351304" class="btn-cart-call">
            <svg viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
            Call to Confirm
          </a>
        </div>
      </div>
    `;
    document.body.appendChild(drawer);

    // Create Trigger Button
    const trigger = document.createElement('div');
    trigger.id = 'cart-trigger';
    trigger.innerHTML = `
      <svg viewBox="0 0 24 24"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.9 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>
      <span class="cart-badge" style="display: none;">0</span>
    `;
    document.body.appendChild(trigger);
  };

  injectCartDOM();

  // 3. Select DOM Elements
  const cartOverlay = document.getElementById('cart-overlay');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartTrigger = document.getElementById('cart-trigger');
  const cartCloseBtn = document.querySelector('.cart-close-btn');
  const cartItemsList = document.querySelector('.cart-items-list');
  const cartTotalValue = document.querySelector('.cart-total-value');
  const cartBadge = document.querySelector('.cart-badge');
  const whatsappBtn = document.querySelector('.btn-cart-whatsapp');

  // 4. Toggle Drawer Visibility
  const openCart = () => {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
  };

  const closeCart = () => {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
  };

  cartTrigger.addEventListener('click', openCart);
  cartCloseBtn.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  // 5. Update Cart Local Caching & UI Renders
  const saveCart = () => {
    localStorage.setItem('chick_n_buns_cart', JSON.stringify(cart));
    updateCartUI();
  };

  const updateCartUI = () => {
    cartItemsList.innerHTML = '';
    let total = 0;
    let itemCount = 0;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `<div class="cart-empty-msg">Your cart is empty.<br>Go to Menu to add delicious food!</div>`;
      cartTotalValue.textContent = '₹0';
      cartBadge.style.display = 'none';
      cartBadge.textContent = '0';
      return;
    }

    cart.forEach((item, index) => {
      const itemPrice = parseInt(item.price.replace(/[^\d]/g, ''), 10);
      const itemSubtotal = itemPrice * item.quantity;
      total += itemSubtotal;
      itemCount += item.quantity;

      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      itemEl.innerHTML = `
        <img src="${item.image || 'assets/images/burger-banner.jpg'}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${item.price}</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn dec-qty" data-index="${index}">&minus;</button>
          <span class="qty-val">${item.quantity}</span>
          <button class="qty-btn inc-qty" data-index="${index}">&plus;</button>
        </div>
        <button class="cart-item-remove" data-index="${index}">
          <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
        </button>
      `;
      cartItemsList.appendChild(itemEl);
    });

    cartTotalValue.textContent = `₹${total}`;
    
    // Update Badge
    cartBadge.textContent = itemCount;
    cartBadge.style.display = 'flex';

    // Trigger premium visual pulse feedback on cart trigger
    cartTrigger.classList.remove('pulse-active');
    void cartTrigger.offsetWidth; // Force browser layout reflow to restart keyframe
    cartTrigger.classList.add('pulse-active');
    setTimeout(() => {
      cartTrigger.classList.remove('pulse-active');
    }, 500);

    // Hook up Event Listeners on dynamic buttons
    document.querySelectorAll('.dec-qty').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.target.getAttribute('data-index'), 10);
        if (cart[index].quantity > 1) {
          cart[index].quantity--;
        } else {
          cart.splice(index, 1);
        }
        saveCart();
      });
    });

    document.querySelectorAll('.inc-qty').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.target.getAttribute('data-index'), 10);
        cart[index].quantity++;
        saveCart();
      });
    });

    document.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Find closest button or svg path target index
        const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
        cart.splice(index, 1);
        saveCart();
      });
    });
  };

  // 6. Add Food Item to Cart
  const addItemToCart = (name, price, image, autoOpen = true) => {
    const existingIndex = cart.findIndex(item => item.name === name);
    if (existingIndex > -1) {
      cart[existingIndex].quantity++;
    } else {
      cart.push({
        name,
        price,
        image,
        quantity: 1
      });
    }
    saveCart();
    if (autoOpen) {
      openCart(); // Show drawer automatically
    }
  };

  // Flying Cart Drop Animation Helper
  const triggerCartDrop = (button) => {
    const btnRect = button.getBoundingClientRect();
    const cartTrigger = document.getElementById('cart-trigger');
    if (!cartTrigger) return;
    const cartRect = cartTrigger.getBoundingClientRect();

    const startX = btnRect.left + btnRect.width / 2;
    const startY = btnRect.top + btnRect.height / 2;
    const endX = cartRect.left + cartRect.width / 2;
    const endY = cartRect.top + cartRect.height / 2;

    const flyer = document.createElement('div');
    flyer.className = 'cart-flyer-item';
    
    // Copy item image if available
    const card = button.closest('.menu-print-card, .glass-panel, .menu-item');
    const img = card ? card.querySelector('img') : null;
    if (img) {
      flyer.innerHTML = `<img src="${img.src}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
    } else {
      flyer.innerHTML = `<div style="width: 100%; height: 100%; background: var(--accent-gold); border-radius: 50%; box-shadow: 0 0 15px var(--accent-gold);"></div>`;
    }

    flyer.style.cssText = `
      position: fixed;
      left: ${startX - 20}px;
      top: ${startY - 20}px;
      width: 40px;
      height: 40px;
      z-index: 10000;
      pointer-events: none;
      transition: transform 0.85s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.85s ease;
      filter: drop-shadow(0 10px 20px rgba(0,0,0,0.45));
    `;

    document.body.appendChild(flyer);

    // Force layout reflow
    void flyer.offsetWidth;

    // Apply translate to cart trigger with spin and shrink
    flyer.style.transform = `translate(${endX - startX}px, ${endY - startY}px) scale(0.12) rotate(720deg)`;
    flyer.style.opacity = '0.35';

    // Once flight completes
    setTimeout(() => {
      flyer.remove();
      
      // Pulse cart button
      cartTrigger.classList.remove('pulse-active');
      void cartTrigger.offsetWidth; // force reflow
      cartTrigger.classList.add('pulse-active');
      
      // Spawn golden particle canvas splash at cart icon location if registered
      if (typeof window.spawnCartSplash === 'function') {
        window.spawnCartSplash(endX, endY);
      }

      setTimeout(() => {
        cartTrigger.classList.remove('pulse-active');
      }, 500);
    }, 850);
  };

  // 7. Click Listener Delegation (Add to Cart actions with Flying Particle drop)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart-btn');
    if (btn) {
      e.preventDefault();
      const name = btn.getAttribute('data-name');
      const price = btn.getAttribute('data-price');
      const image = btn.getAttribute('data-image');
      
      // Add to cart quietly (without immediately opening drawer)
      addItemToCart(name, price, image, false);
      
      // Fire flying animation
      triggerCartDrop(btn);
      
      // Open cart drawer after flying animation finishes
      setTimeout(() => {
        openCart();
      }, 950);
    }
  });

  // 8. Generate and trigger WhatsApp Prefilled message checkout
  whatsappBtn.addEventListener('click', () => {
    if (cart.length === 0) return;

    let message = `*CHICK'N'BUN'S - NEW ORDER*\n`;
    message += `==========================\n\n`;
    
    let total = 0;
    cart.forEach(item => {
      const itemPrice = parseInt(item.price.replace(/[^\d]/g, ''), 10);
      const subtotal = itemPrice * item.quantity;
      total += subtotal;
      message += `• *${item.quantity}x* ${item.name} (${item.price} each) - *₹${subtotal}*\n`;
    });

    message += `\n==========================\n`;
    message += `*Total Amount:* ₹${total}\n\n`;
    message += `Please confirm my order and share estimated delivery/pickup time!`;

    const encodedMessage = encodeURIComponent(message);
    const waUrl = `https://wa.me/919801351304?text=${encodedMessage}`;
    
    // Open WhatsApp
    window.open(waUrl, '_blank');
  });

  // Initial Run
  updateCartUI();
});
