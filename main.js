const defaultConfig = {
      restaurant_name: 'Delicious Bites',
      tagline: 'Experience culinary excellence delivered to your doorstep. Fresh, fast, and flavorful.',
      hero_title: 'Taste the <span class="hero-title-gradient">Extraordinary</span> Today',
      hero_subtitle: 'Experience culinary excellence delivered to your doorstep. Fresh ingredients, passionate chefs, unforgettable flavors.',
      background_color: '#0a0a0a',
      surface_color: '#1a1a1a',
      text_color: '#f5f5f5',
      primary_action_color: '#e63946',
      secondary_action_color: '#ff6b6b'
    };

    function applyConfig(config) {
      const cfg = { ...defaultConfig, ...config };
      
      document.documentElement.style.setProperty('--primary-bg', cfg.background_color);
      document.documentElement.style.setProperty('--secondary-surface', cfg.surface_color);
      document.documentElement.style.setProperty('--text-color', cfg.text_color);
      document.documentElement.style.setProperty('--primary-action', cfg.primary_action_color);
      document.documentElement.style.setProperty('--secondary-action', cfg.secondary_action_color);

      const brandName = document.getElementById('brand-name');
      if (brandName) brandName.textContent = cfg.restaurant_name;

      const footerBrand = document.getElementById('footer-brand');
      if (footerBrand) footerBrand.textContent = cfg.restaurant_name;

      const footerTagline = document.getElementById('footer-tagline');
      if (footerTagline) footerTagline.textContent = cfg.tagline;

      const heroTitle = document.getElementById('hero-title');
      if (heroTitle) heroTitle.innerHTML = cfg.hero_title;

      const heroSubtitle = document.getElementById('hero-subtitle');
      if (heroSubtitle) heroSubtitle.textContent = cfg.hero_subtitle;
    }

    function navigateTo(page) {
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.getElementById(page + '-page').classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function scrollToSection(sectionId) {
      const currentPage = document.querySelector('.page.active').id;
      if (currentPage !== 'home-page') {
        navigateTo('home');
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 300);
      } else {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }

    function showCartMessage() {
      const cartCount = document.getElementById('cart-badge').textContent;
      const message = cartCount === '0' 
        ? 'Your cart is empty. Browse our menu to add delicious items!' 
        : `You have ${cartCount} item(s) in your cart!`;
      
      const toast = document.createElement('div');
      toast.className = 'success-message show';
      toast.style.cssText = 'position: fixed; top: 100px; left: 50%; transform: translateX(-50%); z-index: 10000; min-width: 300px;';
      toast.textContent = message;
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.remove();
      }, 3000);
    }

    // Password strength checker
    const registerPasswordInput = document.getElementById('register-password');
    const strengthBar = document.getElementById('password-strength-bar');
    const strengthText = document.getElementById('password-strength-text');
    const strengthContainer = document.getElementById('password-strength');

    registerPasswordInput.addEventListener('input', function() {
      const password = this.value;
      const strength = calculatePasswordStrength(password);
      
      if (password.length === 0) {
        strengthContainer.classList.remove('active');
        return;
      }
      
      strengthContainer.classList.add('active');
      strengthBar.className = 'password-strength-bar ' + strength.class;
      strengthText.textContent = strength.text;
    });

    function calculatePasswordStrength(password) {
      let strength = 0;
      
      if (password.length >= 8) strength++;
      if (password.match(/[a-z]+/)) strength++;
      if (password.match(/[A-Z]+/)) strength++;
      if (password.match(/[0-9]+/)) strength++;
      if (password.match(/[$@#&!]+/)) strength++;
      
      if (strength <= 2) {
        return { class: 'weak', text: 'Weak password - add more characters' };
      } else if (strength <= 3) {
        return { class: 'medium', text: 'Medium password - add special characters' };
      } else {
        return { class: 'strong', text: 'Strong password!' };
      }
    }

    // Handle social login
    function handleSocialLogin(provider) {
      const successMsg = document.createElement('div');
      successMsg.className = 'success-message show';
      successMsg.textContent = `✓ ${provider.charAt(0).toUpperCase() + provider.slice(1)} login initiated! Redirecting...`;
      
      const currentPage = document.querySelector('.page.active');
      const container = currentPage.querySelector('.auth-container');
      const firstChild = container.firstChild;
      container.insertBefore(successMsg, firstChild);
      
      setTimeout(() => {
        successMsg.remove();
      }, 3000);
    }

    // Login form submission
    document.getElementById('login-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      
      if (email && password) {
        fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const successMsg = document.getElementById('login-success');
                successMsg.textContent = data.message;
                successMsg.classList.add('show');
                setTimeout(() => { window.location.href = '/'; }, 1000);
            } else {
                alert(data.message || 'Login failed');
            }
        });
      }
    });

    // Admin login form submission
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('admin-username').value;
            const password = document.getElementById('admin-password').value;
            
            fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert(data.message);
                    window.location.href = '/'; // Reload to get admin_data
                } else {
                    alert(data.message || 'Admin login failed');
                }
            });
        });
    }

    // Register form submission
    document.getElementById('register-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const name = document.getElementById('register-name').value;
      const email = document.getElementById('register-email').value;
      const password = document.getElementById('register-password').value;
      const phone = document.getElementById('register-phone').value;
      
      if (name && email && password && phone) {
        fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, phone })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const successMsg = document.getElementById('register-success');
                successMsg.textContent = data.message;
                successMsg.classList.add('show');
                setTimeout(() => { window.location.href = '/'; }, 1000);
            } else {
                alert(data.message || 'Registration failed');
            }
        });
      }
    });

    // Cart Functionality
    function addToCart(id) {
        fetch('/api/cart/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ food_item_id: id })
        })
        .then(res => {
            if (res.status === 401) {
                alert("Please login first to add items to cart.");
                return null;
            }
            return res.json();
        })
        .then(data => {
            if (data && data.success) {
                document.getElementById('cart-badge').textContent = data.cart_count;
                alert('Item added to cart!');
            }
        });
    }

    function openCart() {
        fetch('/api/cart')
        .then(res => {
            if (res.status === 401) {
                alert("Please login first to view cart.");
                return null;
            }
            return res.json();
        })
        .then(data => {
            if (data && data.success) {
                const itemsDiv = document.getElementById('cart-items');
                itemsDiv.innerHTML = '';
                if (data.items.length === 0) {
                    itemsDiv.innerHTML = '<p>Your cart is empty.</p>';
                } else {
                    data.items.forEach(item => {
                        itemsDiv.innerHTML += `
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:10px;">
                                <div style="display:flex; align-items:center; gap:10px;">
                                    <span style="font-size:2rem;">${item.image_emoji}</span>
                                    <div>
                                        <div style="font-weight:600;">${item.title}</div>
                                        <div style="font-size:0.8rem; color:gray;">₹${item.price} x ${item.quantity}</div>
                                    </div>
                                </div>
                                <div style="display:flex; align-items:center; gap:10px;">
                                    <button onclick="updateCart(${item.cart_id}, 'decrease')" style="padding:2px 8px; border-radius:5px; border:none; cursor:pointer;">-</button>
                                    <span>${item.quantity}</span>
                                    <button onclick="updateCart(${item.cart_id}, 'increase')" style="padding:2px 8px; border-radius:5px; border:none; cursor:pointer;">+</button>
                                </div>
                            </div>
                        `;
                    });
                }
                document.getElementById('cart-total').textContent = '₹' + data.total;
                document.getElementById('cart-modal').style.display = 'flex';
            }
        });
    }

    function closeCart() {
        document.getElementById('cart-modal').style.display = 'none';
    }

    function updateCart(cart_id, action) {
        fetch('/api/cart/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cart_id, action })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                openCart(); // refresh cart
                // optionally we could update cart badge by refetching total count, but okay for now
            }
        });
    }

    function checkout() {
        fetch('/api/checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert(data.message);
                document.getElementById('cart-badge').textContent = '0';
                closeCart();
            } else {
                alert(data.message || 'Checkout failed');
            }
        });
    }

    function filterFood() {
        const searchTerm = document.getElementById('food-search').value.toLowerCase();
        const category = document.getElementById('category-filter').value;
        const cards = document.querySelectorAll('.menu-card');

        cards.forEach(card => {
            const title = card.getAttribute('data-title');
            const cardCategory = card.getAttribute('data-category');
            
            const matchesSearch = title.includes(searchTerm);
            const matchesCategory = category === 'all' || cardCategory === category;

            if (matchesSearch && matchesCategory) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    if (window.elementSdk) {
      window.elementSdk.init({
        defaultConfig,
        onConfigChange: async (config) => {
          applyConfig(config);
        },
        mapToCapabilities: (config) => ({
          recolorables: [
            {
              get: () => config.background_color || defaultConfig.background_color,
              set: (value) => window.elementSdk.setConfig({ background_color: value })
            },
            {
              get: () => config.surface_color || defaultConfig.surface_color,
              set: (value) => window.elementSdk.setConfig({ surface_color: value })
            },
            {
              get: () => config.text_color || defaultConfig.text_color,
              set: (value) => window.elementSdk.setConfig({ text_color: value })
            },
            {
              get: () => config.primary_action_color || defaultConfig.primary_action_color,
              set: (value) => window.elementSdk.setConfig({ primary_action_color: value })
            },
            {
              get: () => config.secondary_action_color || defaultConfig.secondary_action_color,
              set: (value) => window.elementSdk.setConfig({ secondary_action_color: value })
            }
          ],
          borderables: [],
          fontEditable: undefined,
          fontSizeable: undefined
        }),
        mapToEditPanelValues: (config) => new Map([
          ['restaurant_name', config.restaurant_name || defaultConfig.restaurant_name],
          ['tagline', config.tagline || defaultConfig.tagline],
          ['hero_title', config.hero_title || defaultConfig.hero_title],
          ['hero_subtitle', config.hero_subtitle || defaultConfig.hero_subtitle]
        ])
      });
    }

    applyConfig(window.elementSdk?.config || defaultConfig);

    // Handle URL parameters for navigation
    const urlParams = new URLSearchParams(window.location.search);
    const pageParam = urlParams.get('page');
    if (pageParam) {
        navigateTo(pageParam);
    }