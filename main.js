/* ==================== CONFIGURATION ==================== */
const CONFIG = {
  STORAGE_KEYS: {
    LOGGED_IN: 'loggedIn',
    USERNAME: 'username',
    EMAIL: 'email',
    PROFILE_PIC: 'profilePic',
    PRODUCTS: 'products',
    CART: 'cart',
    USERS: 'users'
  },
  DEFAULT_PROFILE_PIC: './illustration/profile.png',
  MAX_IMAGE_SIZE_KB: 5000,
  STORAGE_QUOTA_ERROR_MSG: 'Failed to save. Storage quota may be exceeded. Try a smaller image.',
  IMAGE_PLACEHOLDERS: {
    clothing: './illustration/tshirt.png',
    shoes: './illustration/shoes.png',
    uniform: './illustration/uniform.png',
    gadgets: './illustration/laptop.png',
    default: './illustration/logo.png'
  }
};

const DEFAULT_PRODUCTS = [
  {
    name: 'iPhone',
    category: 'gadgets',
    image: './illustration/laptop.png',
    condition: 'Brand New',
    description: 'A high-quality smartphone with great features.',
    price: 5000,
    userAdded: true,
    seller: 'System',
    sellerEmail: 'system@campuscart.com',
    status: 'available'
  },
  {
    name: 'Black Tshirt',
    category: 'clothing',
    image: './illustration/tshirt.png',
    condition: 'Brand New',
    description: 'Classic black t-shirt, comfortable cotton fabric.',
    price: 600,
    userAdded: true,
    seller: 'System',
    sellerEmail: 'system@campuscart.com',
    status: 'available'
  },
  {
    name: 'Black Shoes',
    category: 'shoes',
    image: './illustration/shoes.png',
    condition: 'Brand New',
    description: 'Stylish black shoes for everyday wear.',
    price: 1000,
    userAdded: true,
    seller: 'System',
    sellerEmail: 'system@campuscart.com',
    status: 'available'
  },
  {
    name: 'ICCT Uniform',
    category: 'uniform',
    image: './illustration/uniform.png',
    condition: 'Brand New',
    description: 'Complete ICCT school uniform, perfect condition.',
    price: 700,
    userAdded: true,
    seller: 'System',
    sellerEmail: 'system@campuscart.com',
    status: 'available'
  }
];

/* ==================== GLOBAL STATE ==================== */
let products = [];
let cart = [];
let currentCategory = 'all';
let orderHistory = [];

/* ==================== UTILITY FUNCTIONS ==================== */
function alertStorageError(context = '') {
  const fullMsg = context ? `${CONFIG.STORAGE_QUOTA_ERROR_MSG} ${context}` : CONFIG.STORAGE_QUOTA_ERROR_MSG;
  alert(fullMsg);
}

function encodeProductName(name) {
  return encodeURIComponent(name);
}

function decodeProductName(encoded) {
  return decodeURIComponent(encoded);
}

function isProductOwner(product) {
  if (!product) return false;
  const userEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  return product.sellerEmail === userEmail;
}

function safeJSONParse(item, defaultValue = null) {
  try {
    const stored = localStorage.getItem(item);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (e) {
    console.error(`Error parsing ${item}:`, e);
    return defaultValue;
  }
}

function getCategoryPlaceholder(category) {
  return CONFIG.IMAGE_PLACEHOLDERS[category] || CONFIG.IMAGE_PLACEHOLDERS.default;
}

function validateImage(file) {
  if (!file) return { valid: false, error: 'No file selected' };
  
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'Please select an image file (JPEG, PNG)' };
  }
  
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: `Image is too large (${(file.size / 1024 / 1024).toFixed(2)}MB). Maximum allowed: 5MB` 
    };
  }
  
  return { valid: true };
}

function initEmailHistory() {
  if (!localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL_HISTORY)) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.EMAIL_HISTORY, '[]');
  }
}

function addToEmailHistory(email) {
  if (!email) return;
  
  const history = safeJSONParse(CONFIG.STORAGE_KEYS.EMAIL_HISTORY, []);
  if (!history.includes(email)) {
    history.push(email);
    localStorage.setItem(CONFIG.STORAGE_KEYS.EMAIL_HISTORY, JSON.stringify(history));
    console.log(`Added ${email} to email history (for reference only)`);
  }
}

function setupImageErrorHandlers() {
  document.querySelectorAll('img').forEach(img => {
    if (!img.hasAttribute('data-error-handled')) {
      img.setAttribute('data-error-handled', 'true');
      
      img.addEventListener('error', function() {
        console.log('Image failed to load:', this.src);
        
        if (this.classList.contains('profile-pic') || this.closest('#profile')) {
          this.src = 'https://via.placeholder.com/140x140?text=User';
        } 
        else if (this.classList.contains('team-member-circle') || this.closest('.team-member-circle')) {
          this.src = 'https://via.placeholder.com/180?text=Team';
        }
        else if (this.classList.contains('hero-img')) {
          this.src = 'https://via.placeholder.com/280x200?text=Campus+Cart';
        }
        else if (this.closest('.card') || this.closest('#userProductsList')) {
          const category = this.closest('.card')?.querySelector('.category')?.textContent || 'default';
          this.src = getCategoryPlaceholder(category);
        }
        else {
          this.src = 'https://via.placeholder.com/200?text=Image+Not+Found';
        }
        
        this.onerror = null;
      });
    }
  });
}

/* ==================== AUTHENTICATION ==================== */
initEmailHistory();

(function checkAuth() {
  const publicPages = ['index.html', 'signup.html', 'success.html', 'forgot-password.html'];
  const currentPage = window.location.pathname.split('/').pop() || 'home.html';
  
  const isLoggedIn = localStorage.getItem(CONFIG.STORAGE_KEYS.LOGGED_IN) === "true";
  
  if (!isLoggedIn && !publicPages.includes(currentPage)) {
    window.location.href = "index.html";
  }
  
  if (isLoggedIn && publicPages.includes(currentPage)) {
    if (currentPage !== 'success.html') {
      window.location.href = "home.html";
    }
  }
})();

function loadProfile() {
  const usernameEl = document.getElementById('username');
  const emailEl = document.getElementById('email');
  const profilePicEl = document.getElementById('profilePic');
  
  if (usernameEl) {
    usernameEl.innerText = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME) || "Username";
  }
  
  if (emailEl) {
    emailEl.innerText = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL) || "email@example.com";
  }
  
  if (profilePicEl) {
    const savedPic = localStorage.getItem(CONFIG.STORAGE_KEYS.PROFILE_PIC);
    profilePicEl.src = savedPic || CONFIG.DEFAULT_PROFILE_PIC;
  }
}

function toggleProfile() {
  const profile = document.getElementById('profile');
  if (profile) {
    profile.classList.toggle('active');
    if (profile.classList.contains('active') && typeof loadUserProducts === 'function') {
      loadUserProducts();
    }
  }
}

function toggleCart() {
  document.getElementById('cart')?.classList.toggle('active');
}

function enterEditMode() {
  console.log('Entering edit mode');
  
  document.getElementById('viewMode').style.display = 'none';
  document.getElementById('editMode').style.display = 'block';
  document.querySelector('.edit-btn-top').style.display = 'none';
  document.getElementById('myProducts').style.display = 'none';
  
  document.getElementById('editUsername').value = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME) || '';
  document.getElementById('editEmail').value = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL) || '';
  
  const emailField = document.getElementById('editEmail');
  if (emailField) {
    emailField.readOnly = true;
    emailField.style.backgroundColor = '#f0f0f0';
    emailField.style.cursor = 'not-allowed';
  }
}

function cancelEdit() {
  const viewMode = document.getElementById('viewMode');
  const editMode = document.getElementById('editMode');
  const editBtn = document.querySelector('.edit-btn-top');
  const myProducts = document.getElementById('myProducts');
  
  if (viewMode) viewMode.style.display = 'block';
  if (editMode) editMode.style.display = 'none';
  if (editBtn) editBtn.style.display = 'block';
  if (myProducts) myProducts.style.display = 'block';
}

function saveProfile() {
  const newUsername = document.getElementById('editUsername').value.trim();
  const currentEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  
  if (!newUsername) {
    alert('Please enter a username.');
    return;
  }
  
  console.log('Saving profile - New username:', newUsername);
  console.log('Current email:', currentEmail);
  
  const users = safeJSONParse(CONFIG.STORAGE_KEYS.USERS, []);
  const userIndex = users.findIndex(u => u.email === currentEmail);
  
  if (userIndex !== -1) {
    users[userIndex].username = newUsername;
    localStorage.setItem(CONFIG.STORAGE_KEYS.USERS, JSON.stringify(users));
    console.log('Updated users array:', users[userIndex]);
  } else {
    console.log('User not found in users array, creating entry');
    users.push({
      username: newUsername,
      email: currentEmail,
      password: 'placeholder',
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(CONFIG.STORAGE_KEYS.USERS, JSON.stringify(users));
  }
  
  localStorage.setItem(CONFIG.STORAGE_KEYS.USERNAME, newUsername);
  
  updateUserProductsUsername(currentEmail, newUsername);
  
  loadProfile();
  cancelEdit();
  
  if (typeof loadUserProducts === 'function') {
    loadUserProducts();
  }
  if (typeof display === 'function') {
    display(products);
  }
  if (typeof updateCartDisplay === 'function') {
    updateCartDisplay();
  }
  
  alert('Profile updated successfully!');
  console.log('New username set to:', localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME));
}

function updateUserProductsUsername(email, newUsername) {
  if (typeof products !== 'undefined' && products) {
    let updated = false;
    products.forEach(product => {
      if (product.sellerEmail === email) {
        product.seller = newUsername;
        updated = true;
      }
    });
    if (updated && typeof saveProducts === 'function') {
      saveProducts();
      console.log('Updated products with new username');
    }
  }
}

function previewImage(event) {
  const file = event.target.files[0];
  if (!file) return;

  const validation = validateImage(file);
  if (!validation.valid) {
    alert(validation.error);
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.PROFILE_PIC, e.target.result);
    document.getElementById('profilePic').src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function logout() {
  try {
    try {
      const { auth } = await import('./firebase-config.js');
      const { signOut } = await import("https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js");
      await signOut(auth);
      console.log('Firebase logout successful');
    } catch (firebaseError) {
      console.log('Firebase logout not needed or not available');
    }
    
    localStorage.removeItem(CONFIG.STORAGE_KEYS.LOGGED_IN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USERNAME);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.EMAIL);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.PROFILE_PIC);
    localStorage.removeItem('userId');
    
    window.location.href = "index.html";
  } catch (error) {
    console.error('Logout error:', error);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.LOGGED_IN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USERNAME);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.EMAIL);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.PROFILE_PIC);
    localStorage.removeItem('userId');
    window.location.href = "index.html";
  }
}

function viewAllUsers() {
  const users = safeJSONParse(CONFIG.STORAGE_KEYS.USERS, []);
  console.log("=== REGISTERED USERS ===");
  users.forEach((user, index) => {
    console.log(`${index + 1}. ${user.username} | ${user.email}`);
  });
  return users;
}

function checkProfileState() {
  console.log('=== PROFILE STATE ===');
  console.log('localStorage username:', localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME));
  console.log('localStorage email:', localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL));
  
  const users = safeJSONParse(CONFIG.STORAGE_KEYS.USERS, []);
  const currentEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const user = users.find(u => u.email === currentEmail);
  console.log('User in users array:', user);
  
  return { currentUser: user, username: localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME) };
}

function migrateProductsToEmail() {
  if (!products || !Array.isArray(products)) return;
  
  let migrated = false;
  const users = safeJSONParse(CONFIG.STORAGE_KEYS.USERS, []);
  
  products.forEach(product => {
    if (!product.sellerEmail && product.seller) {
      if (product.seller === 'System') {
        product.sellerEmail = 'system@campuscart.com';
      } else {
        const user = users.find(u => u.username === product.seller);
        if (user) {
          product.sellerEmail = user.email;
        } else {
          product.sellerEmail = product.seller + '@temp.com';
        }
      }
      migrated = true;
    }
  });
  
  if (migrated && typeof saveProducts === 'function') {
    saveProducts();
    console.log('Products migrated to use email');
  }
}

function checkMyProducts() {
  const myEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const myUsername = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME);
  
  console.log('%c=== YOUR INFO ===', 'color: blue; font-weight: bold');
  console.log('Username:', myUsername);
  console.log('Current Email:', myEmail);
  
  console.log('%c=== ALL PRODUCTS ===', 'color: purple; font-weight: bold');
  products.forEach((p, i) => {
    console.log(`${i}. ${p.name} | Seller: ${p.seller} | SellerEmail: ${p.sellerEmail || 'NOT SET'}`);
  });
  
  console.log('%c=== PRODUCTS YOU OWN (CURRENT EMAIL ONLY) ===', 'color: green; font-weight: bold');
  const myProducts = products.filter(p => p.sellerEmail === myEmail);
  myProducts.forEach(p => {
    console.log(`- ${p.name} (${p.seller}) - Email: ${p.sellerEmail}`);
  });
  
  if (myProducts.length === 0) {
    console.log('%cNo products found with your current email!', 'color: red');
  }
  
  return myProducts;
}

function fixMyProducts() {
  const myEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const myUsername = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME);
  
  let fixed = 0;
  products.forEach(product => {
    if (product.seller === myUsername && product.sellerEmail !== myEmail) {
      console.warn(`Product ${product.name} has mismatched data`);
      fixed++;
    }
  });
  
  if (fixed > 0) {
    console.log(`Found ${fixed} products with mismatched data. They remain with original email.`);
  } else {
    console.log('No products needed fixing.');
  }
  
  if (typeof loadUserProducts === 'function') {
    loadUserProducts();
  }
  if (typeof display === 'function') {
    display(products);
  }
}

/* ==================== PRODUCT FUNCTIONS ==================== */
function loadProducts() {
  products = safeJSONParse(CONFIG.STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
  
  products.forEach(product => {
    if (!product.status) {
      product.status = 'available';
    }
  });
  
  migrateProductsToEmail();
  display(products);
  loadUserProducts();
}

function display(productList) {
  const productsContainer = document.getElementById('products');
  if (!productsContainer) return;

  if (!productList || productList.length === 0) {
    productsContainer.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 50px; color: #999;">No products found</div>';
    return;
  }

  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const cartItems = window.cart || [];

  let html = '';

  productList.forEach(product => {
    const isInCart = cartItems.some(item => item.name === product.name);
    const isOwnProduct = product.sellerEmail === currentUserEmail;
    const isSold = product.status === 'sold';
    const encodedName = encodeProductName(product.name);

    let buttonText = 'Add to Cart';
    let buttonStyle = 'background:#ff6f4f; cursor:pointer;';
    let disabled = '';
    
    if (isOwnProduct) {
      buttonText = 'Edit Product';
      buttonStyle = 'background:#1e88e5; cursor:pointer;';
    } else if (isSold) {
      buttonText = 'Sold';
      buttonStyle = 'background:#dc3545; cursor:not-allowed;';
      disabled = 'disabled';
    } else if (isInCart) {
      buttonText = 'Already in Cart';
      buttonStyle = 'background:#999; cursor:not-allowed;';
      disabled = 'disabled';
    }

    const soldBadge = isSold ? '<span style="position:absolute; top:10px; right:10px; background:#dc3545; color:white; padding:4px 8px; border-radius:20px; font-size:12px; font-weight:600;">SOLD</span>' : '';

    html += `
      <div class="card" onclick="openProduct('${encodedName}')" style="position:relative; ${isSold ? 'opacity:0.9;' : ''}">
        ${soldBadge}
        <img src="${product.image}" alt="${product.name}" onerror="this.src='${getCategoryPlaceholder(product.category)}'">
        <h3>${product.name}</h3>
        <p>₱${product.price}</p>
        <p style="font-size:12px;color:#666;">Seller: ${product.seller}</p>
        ${isSold && product.buyerName ? `<p style="font-size:11px; color:#dc3545;">Sold to: ${product.buyerName}</p>` : ''}
        <button 
          onclick="event.stopPropagation(); ${isOwnProduct ? `editProduct('${encodedName}')` : `addToCart('${encodedName}')`};"
          ${disabled} style="${buttonStyle}">
          ${buttonText}
        </button>
      </div>
    `;
  });

  productsContainer.innerHTML = html;
}

function filter(event, category) {
  currentCategory = category.toLowerCase();
  
  document.querySelectorAll('.categories span').forEach(span => {
    span.classList.remove('active');
  });
  event.target.classList.add('active');
  
  applyFilters();
}

function applyFilters() {
  let filtered = [...products];
  
  if (currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category.toLowerCase() === currentCategory);
  }
  
  const searchInput = document.getElementById('search');
  if (searchInput) {
    const searchValue = searchInput.value.toLowerCase().trim();
    if (searchValue) {
      filtered = filtered.filter(p => p.name.toLowerCase().includes(searchValue));
    }
  }
  
  display(filtered);
}

function loadUserProducts() {
  const userProductsList = document.getElementById('userProductsList');
  if (!userProductsList) return;

  const currentEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  
  const userProducts = products.filter(p => p.userAdded && p.sellerEmail === currentEmail);
  
  let html = '';
  
  if (userProducts.length === 0) {
    html = '<p style="text-align:center; color:#999; padding:20px;">You haven\'t added any products.</p>';
  } else {
    userProducts.forEach(product => {
      const encodedName = encodeProductName(product.name);
      const statusColor = product.status === 'sold' ? '#dc3545' : '#10b981';
      const statusText = product.status === 'sold' ? 'Sold' : 'Available';
      const soldInfo = product.status === 'sold' && product.buyerName ? ` - to ${product.buyerName}` : '';
      
      html += `
        <div class="user-product" onclick="openProduct('${encodedName}')">
          <img src="${product.image}" alt="${product.name}" onerror="this.src='${getCategoryPlaceholder(product.category)}'">
          <div class="user-product-info">
            <h4>${product.name}</h4>
            <p>₱${product.price}</p>
            <p style="font-size:11px; color:${statusColor};">${statusText}${soldInfo}</p>
          </div>
        </div>
      `;
    });
  }
  
  userProductsList.innerHTML = html;
}

function saveProducts() {
  try {
    localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    return true;
  } catch (e) {
    alertStorageError('Could not save products.');
    return false;
  }
}

function getUserSoldProducts() {
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  return products.filter(p => p.sellerEmail === currentUserEmail && p.status === 'sold');
}

/* ==================== CART FUNCTIONS ==================== */
function loadCart() {
  console.log('Loading cart...');
  cart = safeJSONParse(CONFIG.STORAGE_KEYS.CART, []);
  updateCartDisplay();
}

function addToCart(encodedName) {
  console.log('Adding to cart:', encodedName);
  
  const productName = decodeProductName(encodedName);
  const product = products.find(p => p.name === productName);
  
  if (!product) {
    alert('Error: Product not found.');
    return;
  }

  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);

  if (product.sellerEmail === currentUserEmail) {
    alert('You cannot add your own product to the cart.');
    return;
  }

  if (product.status === 'sold') {
    alert('This product has already been sold.');
    return;
  }

  if (cart.some(item => item.name === productName)) {
    alert('This product is already in your cart!');
    return;
  }

  cart.push({ name: productName });
  
  try {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
    updateCartDisplay();
  } catch (e) {
    alertStorageError('Try removing items from cart.');
    cart.pop();
    updateCartDisplay();
  }
}

function removeFromCart(index) {
  console.log('Removing from cart, index:', index);
  
  cart.splice(index, 1);
  
  try {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
    updateCartDisplay();
  } catch (e) {
    alert('Failed to save cart changes.');
  }
}

function updateCartDisplay() {
  console.log('Updating cart display, cart length:', cart.length);
  
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  const cartCount = document.getElementById('cartCount');
  
  if (!cartItems || !cartTotal || !cartCount) return;

  let html = '';
  let total = 0;

  if (cart.length === 0) {
    html = '<p style="text-align:center; color:#999; padding:20px;">Your cart is empty</p>';
  } else {
    cart.forEach((item, index) => {
      const product = products.find(p => p.name === item.name);
      if (!product) return;

      total += product.price;
      const encodedName = encodeProductName(product.name);

      html += `
        <div class="cart-item" onclick="openProduct('${encodedName}')">
          <img src="${product.image}" class="cart-img" alt="${product.name}" onerror="this.src='${getCategoryPlaceholder(product.category)}'">
          <div class="cart-info"> 
            <div class="cart-name">${product.name}</div>
            <div>₱${product.price}</div>
          </div>
          <button class="delete-btn" onclick="event.stopPropagation(); removeFromCart(${index})">Delete</button>
        </div>
      `;
    });
  }

  cartItems.innerHTML = html;
  cartTotal.innerText = `Total: ₱${total}`;
  cartCount.innerText = cart.length;

  try {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
  } catch (e) {
    alert('Failed to save cart.');
  }

  updateProductButtons();
}

function updateCart() {
  updateCartDisplay();
}

function updateProductButtons() {
  if (!products || !cart) return;
  
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  
  document.querySelectorAll('.card').forEach(card => {
    const name = card.querySelector('h3')?.innerText;
    if (!name) return;
    
    const btn = card.querySelector('button');
    if (!btn) return;
    
    const product = products.find(p => p.name === name);
    if (!product) return;
    
    if (product.sellerEmail === currentUserEmail) {
      btn.innerText = 'Your Product';
      btn.disabled = false;
      btn.style.background = '#1e88e5';
      btn.style.cursor = 'pointer';
    } else if (product.status === 'sold') {
      btn.innerText = 'Sold';
      btn.disabled = true;
      btn.style.background = '#dc3545';
      btn.style.cursor = 'not-allowed';
    } else if (cart.some(item => item.name === name)) {
      btn.innerText = 'Already in Cart';
      btn.disabled = true;
      btn.style.background = '#999';
      btn.style.cursor = 'not-allowed';
    } else {
      btn.innerText = 'Add to Cart';
      btn.disabled = false;
      btn.style.background = '#ff6f4f';
      btn.style.cursor = 'pointer';
    }
  });
}

function buySingleProduct(encodedName) {
  console.log('Buying single product:', encodedName);
  
  const productName = decodeProductName(encodedName);
  const product = products.find(p => p.name === productName);
  
  if (!product) {
    alert('Error: Product not found.');
    return;
  }

  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const currentUsername = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME);

  if (product.sellerEmail === currentUserEmail) {
    alert('You cannot buy your own product.');
    return;
  }

  if (product.status === 'sold') {
    alert('This product has already been sold.');
    return;
  }

  if (!confirm(`Are you sure you want to buy "${product.name}" for ₱${product.price}?`)) {
    return;
  }

  const productIndex = products.findIndex(p => p.name === productName);
  if (productIndex !== -1) {
    products[productIndex].status = 'sold';
    products[productIndex].buyerEmail = currentUserEmail;
    products[productIndex].buyerName = currentUsername;
    products[productIndex].soldDate = new Date().toISOString();
    
    if (typeof addOrderToHistory === 'function') {
      addOrderToHistory([product], product.price);
    }
    
    const cartIndex = cart.findIndex(item => item.name === productName);
    if (cartIndex !== -1) {
      cart.splice(cartIndex, 1);
      localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
    }
    
    localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    
    if (typeof closeProduct === 'function') {
      closeProduct();
    }
    
    updateCartDisplay();
    display(products);
    if (typeof loadUserProducts === 'function') {
      loadUserProducts();
    }
    if (typeof displayOrderHistory === 'function') {
      displayOrderHistory();
    }
    
    alert('Purchase successful! Thank you for shopping on Campus Cart.');
  }
}

/* ==================== ORDER HISTORY ==================== */
function loadOrderHistory() {
  orderHistory = safeJSONParse('orderHistory', []);
  console.log('Order history loaded:', orderHistory.length, 'orders');
}

function saveOrderHistory() {
  try {
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
    return true;
  } catch (e) {
    console.error('Error saving order history:', e);
    return false;
  }
}

function addOrderToHistory(items, total) {
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const currentUsername = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME);
  
  if (!currentUserEmail) {
    console.error('Cannot add order: User not logged in');
    return false;
  }
  
  const order = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    items: items.map(item => ({
      name: item.name,
      price: item.price,
      seller: item.seller,
      sellerEmail: item.sellerEmail,
      category: item.category,
      image: item.image
    })),
    total: total,
    buyerEmail: currentUserEmail,
    buyerName: currentUsername || currentUserEmail.split('@')[0]
  };
  
  orderHistory.push(order);
  
  if (saveOrderHistory()) {
    console.log('Order added to history');
    return true;
  }
  
  return false;
}

function getCurrentUserOrderHistory() {
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  return orderHistory.filter(order => order.buyerEmail === currentUserEmail);
}

function clearOrderHistory() {
  if (!confirm('Clear your entire order history?')) return;
  
  const currentUserEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  orderHistory = orderHistory.filter(order => order.buyerEmail !== currentUserEmail);
  
  if (saveOrderHistory()) {
    displayOrderHistory();
  }
}

function displayOrderHistory() {
  const ordersList = document.getElementById('orderHistoryList');
  const ordersCount = document.getElementById('orderHistoryCount');
  
  if (!ordersList) return;
  
  const userOrders = getCurrentUserOrderHistory();
  
  if (ordersCount) {
    ordersCount.innerText = `(${userOrders.length})`;
  }
  
  if (userOrders.length === 0) {
    ordersList.innerHTML = '<div style="text-align:center; color:#999; padding:40px;">No purchase history yet</div>';
    return;
  }

  let html = '';
  
  const sortedOrders = [...userOrders].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  sortedOrders.forEach(order => {
    const orderDate = new Date(order.date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    
    let itemsHtml = '';
    order.items.forEach(item => {
      const productExists = products.some(p => 
        p.name === item.name && p.sellerEmail === item.sellerEmail
      );
      
      const deletedTag = !productExists ? 
        '<span style="background:#fee2e2; color:#ef4444; font-size:10px; padding:2px 6px; border-radius:10px; margin-left:8px;">deleted</span>' : '';
      
      itemsHtml += `
        <div style="display:flex; align-items:center; gap:10px; padding:10px; background:white; border-radius:8px; margin-bottom:5px;">
          <img src="${item.image}" style="width:35px; height:35px; object-fit:contain;" 
               onerror="this.src='${getCategoryPlaceholder(item.category)}'">
          <div style="flex:1;">
            <div style="font-weight:500; font-size:13px; display:flex; align-items:center; flex-wrap:wrap;">
              ${item.name} ${deletedTag}
            </div>
            <div style="font-size:11px; color:#666;">${item.seller} • ₱${item.price}</div>
          </div>
        </div>
      `;
    });
    
    html += `
      <div style="background:#f8fafc; border-radius:12px; padding:15px; margin-bottom:15px; transition:all 0.2s; border:1px solid transparent; cursor:pointer;"
           onmouseover="this.style.background='#f1f5f9'; this.style.borderColor='#ff6f4f'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 8px rgba(0,0,0,0.05)';"
           onmouseout="this.style.background='#f8fafc'; this.style.borderColor='transparent'; this.style.transform='translateY(0)'; this.style.boxShadow='none';">
        <div style="font-size:12px; color:#666; margin-bottom:10px;">${orderDate}</div>
        ${itemsHtml}
        <div style="text-align:right; font-weight:600; margin-top:10px; color:#ff6f4f;">Total: ₱${order.total}</div>
      </div>
    `;
  });
  
  html += `
    <div style="display:flex; justify-content:center; margin-top:20px; padding-top:15px; border-top:1px solid #e2e8f0;">
      <button onclick="clearOrderHistory()" 
              style="background:transparent; color:#9ca3af; border:none; padding:8px 16px; border-radius:20px; font-size:13px; cursor:pointer; transition:all 0.2s; display:flex; align-items:center; gap:5px;"
              onmouseover="this.style.color='#1f2937'; this.style.background='#e5e7eb';"
              onmouseout="this.style.color='#9ca3af'; this.style.background='transparent';">
        <span style="font-size:14px;">Clear History
      </button>
    </div>
  `;
  
  ordersList.innerHTML = html;
}

function toggleOrderHistory() {
  const popup = document.getElementById('orderHistoryPopup');
  if (popup) {
    popup.classList.toggle('active');
    if (popup.classList.contains('active')) {
      displayOrderHistory();
    }
  }
}

function closeOrderHistory() {
  document.getElementById('orderHistoryPopup')?.classList.remove('active');
}

function initOrderHistory() {
  loadOrderHistory();
}

/* ==================== MODAL FUNCTIONS ==================== */
function openProduct(encodedName) {
  console.log('Opening product:', encodedName);
  
  const productName = decodeProductName(encodedName);
  const product = products.find(p => p.name === productName);
  
  if (!product) {
    console.error('Product not found:', productName);
    return;
  }

  const modalImg = document.getElementById('modalImg');
  const modalName = document.getElementById('modalName');
  const modalCategory = document.getElementById('modalCategory');
  const modalCondition = document.getElementById('modalCondition');
  const modalPrice = document.getElementById('modalPrice');
  const modalDescription = document.getElementById('modalDescription');
  const modalSeller = document.getElementById('modalSeller');
  const modalCartBtn = document.getElementById('modalCartBtn');
  
  let modalBuyBtn = document.getElementById('modalBuyBtn');
  if (!modalBuyBtn) {
    modalBuyBtn = document.createElement('button');
    modalBuyBtn.id = 'modalBuyBtn';
    modalBuyBtn.style.cssText = 'width:100%; padding:14px; border:none; border-radius:40px; font-weight:600; font-size:15px; cursor:pointer; margin-top:12px; color:white; transition:all 0.2s; background:#10b981;';
    modalBuyBtn.innerText = 'Buy Now';
    
    if (modalCartBtn) {
      modalCartBtn.insertAdjacentElement('afterend', modalBuyBtn);
    } else {
      document.querySelector('.product-box').appendChild(modalBuyBtn);
    }
  }

  if (modalImg) {
    modalImg.src = product.image;
    modalImg.onerror = function() {
      this.src = getCategoryPlaceholder(product.category);
    };
  }
  if (modalName) modalName.innerText = product.name;
  if (modalCategory) modalCategory.innerText = 'Category: ' + product.category.charAt(0).toUpperCase() + product.category.slice(1);
  if (modalCondition) modalCondition.innerText = 'Condition: ' + product.condition;
  if (modalPrice) modalPrice.innerText = 'Price: ₱' + product.price;
  if (modalDescription) modalDescription.innerText = product.description;
  if (modalSeller) modalSeller.innerText = 'Seller: ' + product.seller;

  if (product.status === 'sold' && product.buyerName) {
    const soldInfo = document.createElement('p');
    soldInfo.id = 'modalSoldInfo';
    soldInfo.style.color = '#dc3545';
    soldInfo.style.fontSize = '14px';
    soldInfo.style.marginTop = '10px';
    soldInfo.style.fontWeight = '500';
    soldInfo.innerHTML = `Sold to: <strong>${product.buyerName}</strong> on ${new Date(product.soldDate).toLocaleDateString()}`;
    
    const existingSoldInfo = document.getElementById('modalSoldInfo');
    if (existingSoldInfo) {
      existingSoldInfo.remove();
    }
    
    modalSeller.insertAdjacentElement('afterend', soldInfo);
  } else {
    const existingSoldInfo = document.getElementById('modalSoldInfo');
    if (existingSoldInfo) {
      existingSoldInfo.remove();
    }
  }

  const userEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const isInCart = cart.some(item => item.name === product.name);

  console.log('Product seller email:', product.sellerEmail);
  console.log('Your email:', userEmail);
  console.log('Is owner?', product.sellerEmail === userEmail);
  console.log('Product status:', product.status);

  if (product.sellerEmail === userEmail) {
    if (modalCartBtn) {
      modalCartBtn.innerText = 'Edit Product';
      modalCartBtn.style.display = 'block';
      modalCartBtn.disabled = false;
      modalCartBtn.style.background = '#1e88e5';
      modalCartBtn.onclick = function() {
        if (typeof window.editProduct === 'function') {
          window.editProduct(encodedName);
        }
      };
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = 'none';
    }
  } else if (product.status === 'sold') {
    if (modalCartBtn) {
      modalCartBtn.style.display = 'none';
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = 'none';
    }
  } else if (isInCart) {
    if (modalCartBtn) {
      modalCartBtn.innerText = 'Already in Cart';
      modalCartBtn.style.display = 'block';
      modalCartBtn.disabled = true;
      modalCartBtn.style.background = '#999';
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = 'block';
      modalBuyBtn.disabled = false;
      modalBuyBtn.style.background = '#10b981';
      modalBuyBtn.onclick = function() {
        if (typeof window.buySingleProduct === 'function') {
          window.buySingleProduct(encodedName);
        }
      };
    }
  } else {
    if (modalCartBtn) {
      modalCartBtn.style.display = 'block';
      modalCartBtn.innerText = 'Add to Cart';
      modalCartBtn.disabled = false;
      modalCartBtn.style.background = '#ff6f4f';
      modalCartBtn.onclick = function() {
        if (typeof window.addToCart === 'function') {
          window.addToCart(encodedName);
          setTimeout(() => openProduct(encodedName), 100);
        }
      };
    }
    if (modalBuyBtn) {
      modalBuyBtn.style.display = 'block';
      modalBuyBtn.disabled = false;
      modalBuyBtn.style.background = '#10b981';
      modalBuyBtn.onclick = function() {
        if (typeof window.buySingleProduct === 'function') {
          window.buySingleProduct(encodedName);
        }
      };
    }
  }

  const modal = document.getElementById('productModal');
  if (modal) {
    modal.classList.add('show');
  }
}

function closeProduct() {
  console.log('Closing product modal');
  const modal = document.getElementById('productModal');
  if (modal) {
    modal.classList.remove('show');
  }
}

function toggleSellModal(addMode = true) {
  console.log('Toggling sell modal, addMode:', addMode);
  
  const sellModal = document.getElementById('sellModal');
  if (!sellModal) {
    console.error('Sell modal not found');
    return;
  }

  sellModal.classList.add('show');

  const deleteBtn = document.getElementById('sellDeleteBtn');
  const imageInput = document.getElementById('sellImage');
  const submitBtn = document.querySelector('#sellForm button[type="submit"]');
  const form = document.getElementById('sellForm');
  const preview = document.getElementById('sellImagePreview');
  const formTitle = document.querySelector('#sellModal h2');

  if (addMode) {
    if (formTitle) {
      formTitle.innerText = 'Sell a New Product';
    }
    if (imageInput) {
      imageInput.required = true;
      imageInput.removeAttribute('data-edit-mode');
    }
    if (deleteBtn) deleteBtn.style.display = 'none';
    if (submitBtn) submitBtn.innerText = 'Add Product';
    
    if (form) form.reset();
    if (preview) {
      preview.src = '';
      preview.style.display = 'none';
    }
  }
}

function closeSellModal() {
  console.log('Closing sell modal');
  
  const sellModal = document.getElementById('sellModal');
  if (sellModal) {
    sellModal.classList.remove('show');
  }
  
  const form = document.getElementById('sellForm');
  if (form) form.reset();
  
  const preview = document.getElementById('sellImagePreview');
  if (preview) {
    preview.src = '';
    preview.style.display = 'none';
  }
  
  const deleteBtn = document.getElementById('sellDeleteBtn');
  if (deleteBtn) {
    deleteBtn.style.display = 'none';
  }
  
  const imageInput = document.getElementById('sellImage');
  if (imageInput) {
    imageInput.required = true;
    imageInput.removeAttribute('data-edit-mode');
  }
  
  const submitBtn = document.querySelector('#sellForm button[type="submit"]');
  if (submitBtn) {
    submitBtn.innerText = 'Add Product';
  }
  
  const formTitle = document.querySelector('#sellModal h2');
  if (formTitle) {
    formTitle.innerText = 'Sell a New Product';
  }
}

function previewSellImage(event) {
  const file = event.target.files[0];
  if (!file) return;

  const validation = validateImage(file);
  if (!validation.valid) {
    alert(validation.error);
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const preview = document.getElementById('sellImagePreview');
    if (preview) {
      preview.src = e.target.result;
      preview.style.display = 'block';
      preview.style.maxWidth = '200px';
      preview.style.maxHeight = '200px';
      preview.style.margin = '10px auto';
      preview.style.borderRadius = '10px';
    }
  };
  reader.readAsDataURL(file);
}

/* ==================== SELL FORM HANDLER ==================== */
function initializeSellForm() {
  console.log('Initializing sell form');
  const sellForm = document.getElementById('sellForm');
  if (sellForm) {
    const newForm = sellForm.cloneNode(true);
    sellForm.parentNode.replaceChild(newForm, sellForm);
    newForm.addEventListener('submit', handleSellSubmit);
    console.log('Sell form initialized successfully');
  } else {
    console.log('Sell form not found');
  }
}

function handleSellSubmit(event) {
  event.preventDefault();
  console.log('Sell form submitted');
  
  const name = document.getElementById('sellName')?.value.trim();
  const category = document.getElementById('sellCategory')?.value;
  const condition = document.getElementById('sellCondition')?.value;
  const description = document.getElementById('sellDescription')?.value.trim();
  const price = parseFloat(document.getElementById('sellPrice')?.value);
  const imageFile = document.getElementById('sellImage')?.files[0];
  const imageInput = document.getElementById('sellImage');
  
  const userEmail = localStorage.getItem(CONFIG.STORAGE_KEYS.EMAIL);
  const username = localStorage.getItem(CONFIG.STORAGE_KEYS.USERNAME);
  
  console.log('Current user:', username, userEmail);
  
  if (!userEmail || !username) {
    alert('You must be logged in to add products!');
    return;
  }
  
  if (!name) {
    alert('Please enter a product name.');
    return;
  }
  
  if (!category) {
    alert('Please select a category.');
    return;
  }
  
  if (!condition) {
    alert('Please select a condition.');
    return;
  }
  
  if (!description) {
    alert('Please enter a description.');
    return;
  }
  
  if (!price || price <= 0) {
    alert('Please enter a valid price greater than 0.');
    return;
  }
  
  const isEditMode = imageInput?.hasAttribute('data-edit-mode') || false;
  
  if (!isEditMode && !imageFile) {
    alert('Please select an image.');
    return;
  }

  if (!isEditMode && products.some(p => p.name.toLowerCase() === name.toLowerCase() && p.status !== 'sold')) {
    alert('A product with this name already exists. Please choose a different name.');
    return;
  }

  let productToEdit = null;
  if (isEditMode) {
    const originalName = document.getElementById('sellName')?.getAttribute('data-original-name');
    if (originalName) {
      productToEdit = products.find(p => p.name === originalName);
    }
  }

  const saveProductWithImage = function(imageData) {
    if (isEditMode && productToEdit) {
      console.log('Updating product:', productToEdit.name);
      productToEdit.name = name;
      productToEdit.category = category.toLowerCase();
      productToEdit.condition = condition;
      productToEdit.description = description;
      productToEdit.price = price;
      productToEdit.seller = username;
      if (imageData) {
        productToEdit.image = imageData;
      }
    } else {
      console.log('Adding new product:', name);
      
      const newProduct = {
        name: name,
        category: category.toLowerCase(),
        image: imageData,
        condition: condition,
        description: description,
        price: price,
        userAdded: true,
        seller: username,
        sellerEmail: userEmail,
        status: 'available',
        createdAt: new Date().toISOString()
      };
      products.push(newProduct);
    }

    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
      
      document.querySelectorAll('.categories span').forEach(s => s.classList.remove('active'));
      const allTab = document.querySelector('.categories span:first-child');
      if (allTab) allTab.classList.add('active');
      currentCategory = 'all';
      
      display(products);
      if (typeof loadUserProducts === 'function') {
        loadUserProducts();
      }
      
      closeSellModal();
      alert(isEditMode ? 'Product updated successfully!' : 'Product added successfully!');
    } catch (e) {
      alertStorageError('Could not save product.');
      if (!isEditMode && !productToEdit) {
        products.pop();
      }
    }
  };

  if (imageFile) {
    const validation = validateImage(imageFile);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
      saveProductWithImage(e.target.result);
    };
    reader.onerror = function() {
      alert('Error reading image file. Please try again.');
    };
    reader.readAsDataURL(imageFile);
  } else {
    saveProductWithImage(null);
  }
}

function editProduct(encodedName) {
  console.log('Editing product:', encodedName);
  
  closeProduct();

  const productName = decodeProductName(encodedName);
  console.log('Decoded product name:', productName);
  
  const product = products.find(p => p.name === productName);
  if (!product) {
    console.error('Product not found for editing:', productName);
    return;
  }

  if (!isProductOwner(product)) {
    alert('You can only edit products created with your current email!');
    return;
  }

  console.log('Product found:', product);

  const sellModal = document.getElementById('sellModal');
  if (sellModal) {
    sellModal.classList.add('show');
  } else {
    console.error('Sell modal not found');
    return;
  }

  const nameInput = document.getElementById('sellName');
  const categorySelect = document.getElementById('sellCategory');
  const conditionSelect = document.getElementById('sellCondition');
  const descriptionTextarea = document.getElementById('sellDescription');
  const priceInput = document.getElementById('sellPrice');
  const preview = document.getElementById('sellImagePreview');
  const imageInput = document.getElementById('sellImage');
  const deleteBtn = document.getElementById('sellDeleteBtn');
  const submitBtn = document.querySelector('#sellForm button[type="submit"]');
  const formTitle = document.querySelector('#sellModal h2');

  if (formTitle) {
    formTitle.innerText = 'Edit Product';
  }

  if (nameInput) {
    nameInput.value = product.name;
    nameInput.setAttribute('data-original-name', product.name);
  }
  if (categorySelect) categorySelect.value = product.category;
  if (conditionSelect) conditionSelect.value = product.condition;
  if (descriptionTextarea) descriptionTextarea.value = product.description;
  if (priceInput) priceInput.value = product.price;
  
  if (preview) {
    preview.src = product.image;
    preview.style.display = 'block';
  }
  
  if (imageInput) {
    imageInput.required = false;
    imageInput.setAttribute('data-edit-mode', 'true');
  }

  if (deleteBtn) {
    deleteBtn.style.display = 'block';
    deleteBtn.onclick = function(e) {
      e.preventDefault();
      if (confirm('Are you sure you want to delete this product?')) {
        deleteProduct(product);
      }
    };
  }

  if (submitBtn) {
    submitBtn.innerText = 'Update Product';
  }

  setTimeout(initializeSellForm, 100);
}

function deleteProduct(product) {
  console.log('Deleting product:', product.name);
  
  if (!isProductOwner(product)) {
    alert('You can only delete products created with your current email!');
    return;
  }
  
  const index = products.findIndex(p => p.name === product.name);
  if (index !== -1) {
    products.splice(index, 1);
    
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
      
      cart = cart.filter(item => item.name !== product.name);
      localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
      
      updateCart();
      display(products);
      if (typeof loadUserProducts === 'function') {
        loadUserProducts();
      }
      
      closeSellModal();
      alert('Product deleted successfully!');
    } catch (e) {
      alertStorageError('Could not delete product.');
    }
  }
}

/* ==================== MAIN INITIALIZATION ==================== */
document.addEventListener('DOMContentLoaded', function() {
  console.log('Main.js loaded - Page:', window.location.pathname);
  
  setupImageErrorHandlers();
  
  if (typeof loadProducts === 'function') {
    loadProducts();
  }
  
  if (typeof loadCart === 'function') {
    loadCart();
  }
  
  if (typeof loadProfile === 'function') {
    loadProfile();
  }
  
  if (typeof initOrderHistory === 'function') {
    initOrderHistory();
  }

  const searchInput = document.getElementById('search');
  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }
  
  if (typeof initializeSellForm === 'function') {
    setTimeout(initializeSellForm, 100);
  }
});

// Add touch-friendly improvements
document.addEventListener('touchstart', function() {
  document.body.classList.add('touch-device');
}, { passive: true });

// Fix for mobile keyboard hiding popups
window.addEventListener('resize', function() {
  if (window.innerHeight < 400) {
    // Keyboard is open, adjust popups
    document.querySelectorAll('.popup.active').forEach(popup => {
      popup.style.maxHeight = '80vh';
      popup.style.overflowY = 'auto';
    });
  }
});

// Prevent zoom on form inputs for better mobile experience
const formInputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="password"], textarea, select');
formInputs.forEach(input => {
  input.addEventListener('focus', function() {
    this.style.fontSize = '16px'; // Prevents zoom on iOS
  });
});

/* ==================== EXPORT GLOBALS ==================== */
window.CONFIG = CONFIG;
window.DEFAULT_PRODUCTS = DEFAULT_PRODUCTS;
window.products = products;
window.cart = cart;
window.orderHistory = orderHistory;

// Utility functions
window.alertStorageError = alertStorageError;
window.encodeProductName = encodeProductName;
window.decodeProductName = decodeProductName;
window.isProductOwner = isProductOwner;
window.safeJSONParse = safeJSONParse;
window.getCategoryPlaceholder = getCategoryPlaceholder;
window.validateImage = validateImage;
window.initEmailHistory = initEmailHistory;
window.addToEmailHistory = addToEmailHistory;
window.setupImageErrorHandlers = setupImageErrorHandlers;
window.checkMyProducts = checkMyProducts;
window.fixMyProducts = fixMyProducts;

// Auth functions
window.loadProfile = loadProfile;
window.toggleProfile = toggleProfile;
window.toggleCart = toggleCart;
window.enterEditMode = enterEditMode;
window.cancelEdit = cancelEdit;
window.saveProfile = saveProfile;
window.previewImage = previewImage;
window.logout = logout;
window.viewAllUsers = viewAllUsers;
window.checkProfileState = checkProfileState;

// Product functions
window.loadProducts = loadProducts;
window.display = display;
window.filter = filter;
window.applyFilters = applyFilters;
window.loadUserProducts = loadUserProducts;
window.saveProducts = saveProducts;
window.getUserSoldProducts = getUserSoldProducts;

// Cart functions
window.loadCart = loadCart;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateCart = updateCart;
window.updateCartDisplay = updateCartDisplay;
window.buySingleProduct = buySingleProduct;

// Order history functions
window.loadOrderHistory = loadOrderHistory;
window.addOrderToHistory = addOrderToHistory;
window.displayOrderHistory = displayOrderHistory;
window.toggleOrderHistory = toggleOrderHistory;
window.closeOrderHistory = closeOrderHistory;
window.initOrderHistory = initOrderHistory;
window.clearOrderHistory = clearOrderHistory;

// Modal functions
window.openProduct = openProduct;
window.closeProduct = closeProduct;
window.toggleSellModal = toggleSellModal;
window.closeSellModal = closeSellModal;
window.previewSellImage = previewSellImage;

// Sell functions
window.initializeSellForm = initializeSellForm;
window.editProduct = editProduct;
window.handleSellSubmit = handleSellSubmit;
window.deleteProduct = deleteProduct;