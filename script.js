// ==================== SHOPPING CART SYSTEM ====================
class ShoppingCart {
  constructor() {
    this.cart = JSON.parse(localStorage.getItem('vastrabharatCart')) || [];
    this.updateCartCount();
  }

  addItem(productName, price, image, quantity = 1) {
    const existingItem = this.cart.find(item => item.productName === productName);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.cart.push({
        productName,
        price: parseFloat(price),
        image,
        quantity
      });
    }
    
    this.saveCart();
    this.updateCartCount();
    this.showNotification(`${productName} added to cart!`);
  }

  removeItem(productName) {
    this.cart = this.cart.filter(item => item.productName !== productName);
    this.saveCart();
    this.updateCartCount();
  }

  updateQuantity(productName, quantity) {
    const item = this.cart.find(item => item.productName === productName);
    if (item) {
      item.quantity = Math.max(1, quantity);
      this.saveCart();
      this.updateCartCount();
    }
  }

  saveCart() {
    localStorage.setItem('vastrabharatCart', JSON.stringify(this.cart));
  }

  updateCartCount() {
    const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartIcon = document.getElementById('cart-count');
    if (cartIcon) {
      cartIcon.textContent = count;
      cartIcon.style.display = count > 0 ? 'flex' : 'none';
    }
  }

  getTotal() {
    return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.remove(), 3000);
  }

  clear() {
    this.cart = [];
    this.saveCart();
    this.updateCartCount();
  }
}

// ==================== WISHLIST SYSTEM ====================
class Wishlist {
  constructor() {
    this.wishlist = JSON.parse(localStorage.getItem('vastrabharatWishlist')) || [];
    this.updateWishlistUI();
  }

  addItem(productName, price, image) {
    if (!this.wishlist.find(item => item.productName === productName)) {
      this.wishlist.push({
        productName,
        price: parseFloat(price),
        image
      });
      this.saveWishlist();
      this.updateWishlistUI();
      cart.showNotification(`${productName} added to wishlist!`);
    }
  }

  removeItem(productName) {
    this.wishlist = this.wishlist.filter(item => item.productName !== productName);
    this.saveWishlist();
    this.updateWishlistUI();
  }

  isInWishlist(productName) {
    return this.wishlist.some(item => item.productName === productName);
  }

  saveWishlist() {
    localStorage.setItem('vastrabharatWishlist', JSON.stringify(this.wishlist));
  }

  updateWishlistUI() {
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
      const productName = btn.dataset.product;
      const isWishlisted = this.isInWishlist(productName);
      btn.classList.toggle('wishlisted', isWishlisted);
      btn.innerHTML = isWishlisted ? '❤️ Wishlisted' : '🤍 Add to Wishlist';
    });
  }
}

// ==================== SEARCH FUNCTIONALITY ====================
class ProductSearch {
  constructor() {
    this.setupSearchListener();
  }

  setupSearchListener() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => this.performSearch(e.target.value));
    }
  }

  performSearch(query) {
    const stateCards = document.querySelectorAll('.state-card');
    const lowerQuery = query.toLowerCase();
    let matches = 0;

    stateCards.forEach(card => {
      const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const description = card.querySelector('p')?.textContent.toLowerCase() || '';
      
      const isMatch = title.includes(lowerQuery) || description.includes(lowerQuery);
      card.style.display = isMatch ? 'block' : 'none';
      if (isMatch) matches++;
    });

    const noResults = document.getElementById('no-results');
    if (noResults) {
      noResults.style.display = matches === 0 && query ? 'block' : 'none';
    }
  }
}

// ==================== BACK TO TOP BUTTON ====================
class BackToTop {
  constructor() {
    this.createButton();
    this.setupListener();
  }

  createButton() {
    const button = document.createElement('button');
    button.id = 'back-to-top';
    button.innerHTML = '↑ Top';
    button.className = 'back-to-top-btn';
    document.body.appendChild(button);
  }

  setupListener() {
    const btn = document.getElementById('back-to-top');
    
    window.addEventListener('scroll', () => {
      btn.style.display = window.scrollY > 300 ? 'block' : 'none';
    });

    btn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

// ==================== QUANTITY SELECTOR ====================
function setupQuantitySelectors() {
  document.querySelectorAll('.quantity-input').forEach(input => {
    const minusBtn = input.previousElementSibling;
    const plusBtn = input.nextElementSibling;

    minusBtn?.addEventListener('click', () => {
      input.value = Math.max(1, parseInt(input.value) - 1);
    });

    plusBtn?.addEventListener('click', () => {
      input.value = parseInt(input.value) + 1;
    });
  });
}

// ==================== CART PAGE FUNCTIONALITY ====================
function displayCart() {
  const cartContainer = document.getElementById('cart-items');
  const cartTotal = document.getElementById('cart-total');
  
  if (!cartContainer) return;

  if (cart.cart.length === 0) {
    cartContainer.innerHTML = '<p class="empty-cart">Your cart is empty. <a href="index.html">Continue Shopping</a></p>';
    if (cartTotal) cartTotal.textContent = '₹0';
    return;
  }

  cartContainer.innerHTML = cart.cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.productName}">
      <div class="item-details">
        <h4>${item.productName}</h4>
        <p>Price: ₹${item.price}</p>
      </div>
      <div class="item-quantity">
        <button class="qty-btn" onclick="cart.updateQuantity('${item.productName}', ${item.quantity - 1})">-</button>
        <input type="number" value="${item.quantity}" min="1" disabled>
        <button class="qty-btn" onclick="cart.updateQuantity('${item.productName}', ${item.quantity + 1})">+</button>
      </div>
      <p class="item-subtotal">₹${(item.price * item.quantity).toFixed(2)}</p>
      <button class="remove-btn" onclick="cart.removeItem('${item.productName}'); displayCart();">Remove</button>
    </div>
  `).join('');

  if (cartTotal) {
    cartTotal.textContent = `₹${cart.getTotal().toFixed(2)}`;
  }
}

// ==================== PRODUCT CARD SETUP ====================
function setupProductCards() {
  document.querySelectorAll('.model-card').forEach(card => {
    if (card.querySelector('.quantity-wrapper')) return; // Already setup

    const productName = card.querySelector('.product-name')?.textContent || 'Product';
    const price = card.querySelector('.new-price')?.textContent.replace('₹', '') || '0';
    const image = card.querySelector('img')?.src || '';

    const buyBtn = card.querySelector('.buy-btn');
    const cartBtn = card.querySelector('.cart-btn');

    if (cartBtn) {
      cartBtn.addEventListener('click', () => {
        const quantity = card.querySelector('.quantity-input')?.value || 1;
        cart.addItem(productName, price, image, parseInt(quantity));
      });
    }

    if (buyBtn) {
      buyBtn.addEventListener('click', () => {
        const quantity = card.querySelector('.quantity-input')?.value || 1;
        cart.addItem(productName, price, image, parseInt(quantity));
        cart.showNotification('Proceeding to checkout...');
        // Redirect to checkout in future
      });
    }
  });
}

// ==================== WISHLIST BUTTON SETUP ====================
function setupWishlistButtons() {
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productName = btn.dataset.product;
      const price = btn.dataset.price;
      const image = btn.dataset.image;

      if (wishlist.isInWishlist(productName)) {
        wishlist.removeItem(productName);
        cart.showNotification(`${productName} removed from wishlist`);
      } else {
        wishlist.addItem(productName, price, image);
      }
    });
  });
}

// ==================== IMAGE FALLBACK HANDLER ====================
function setupImageFallbacks() {
  const fallbackImage = window.location.pathname.includes('/states/') ? '../Images/handloom.jpeg' : 'Images/handloom.jpeg';

  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = 'true';
        img.src = fallbackImage;
      }
    });
  });
}

// ==================== INITIALIZE ON PAGE LOAD ====================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize global objects
  window.cart = new ShoppingCart();
  window.wishlist = new Wishlist();

  // Setup features
  new ProductSearch();
  new BackToTop();
  setupQuantitySelectors();
  setupProductCards();
  setupWishlistButtons();
  displayCart();
  setupImageFallbacks();

  // Update UI
  wishlist.updateWishlistUI();
  cart.updateCartCount();
});

// ==================== SMOOTH SCROLL ANIMATION ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
