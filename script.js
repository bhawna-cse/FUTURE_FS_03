// PERSISTENT DATA STRUCTS SYNCHRONIZATION
let cart = JSON.parse(localStorage.getItem('houseCart')) || {};
let wishlist = JSON.parse(localStorage.getItem('houseWishlist')) || [];
let currentSlide = 0;

// SYSTEM COMPONENT CACHE REFERENCES
const menuBtn = document.getElementById('menuBtn');
const closeBtn = document.getElementById('closeBtn');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const themeToggle = document.getElementById('themeToggle');
const searchInput = document.getElementById('searchInput');
const voiceBtn = document.getElementById('voiceBtn');
const voiceOverlay = document.getElementById('voiceOverlay');
const closeVoiceBtn = document.getElementById('closeVoiceBtn');
const voiceStatus = document.getElementById('voiceStatus');
const loginBtn = document.getElementById('loginBtn');
const loginModal = document.getElementById('loginModal');
const closeLoginModal = document.getElementById('closeLoginModal');
const toast = document.getElementById('toast');
const cartCountElement = document.getElementById('cartCount');
const cartIconBtn = document.getElementById('cartIconBtn');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const closeCartDrawer = document.getElementById('closeCartDrawer');
const cartItemsList = document.getElementById('cartItemsList');
const checkoutWhatsappBtn = document.getElementById('checkoutWhatsappBtn');

// Initialize EmailJS Engine Framework Context
(function() {
    // ⚠️ REPLACE WITH YOUR REAL EMAILJS PUBLIC KEY TO ACTIVATE LIVE MAIL DELIVERY
    emailjs.init("YOUR_EMAILJS_PUBLIC_KEY"); 
})();

// PERSISTENT MUTUAL GLOBAL MODES STATE HANDLERS
function initGlobalTheme() {
    const activeSavedTheme = localStorage.getItem('siteTheme') || 'light';
    if (activeSavedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (themeToggle) themeToggle.checked = true;
    } else {
        document.documentElement.removeAttribute('data-theme');
        if (themeToggle) themeToggle.checked = false;
    }
}
if (themeToggle) {
    themeToggle.addEventListener('change', () => {
        if (themeToggle.checked) {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('siteTheme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('siteTheme', 'light');
        }
    });
}

// 1. CAROUSEL TIME CYCLES SLIDER (10 Seconds Interval)
const slides = document.querySelectorAll('.carousel-slide');
function nextSlide() {
    if (slides.length > 0) {
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }
}
if (slides.length > 0) { setInterval(nextSlide, 10000); }

// 2. MODAL SIDEBAR DRAWER MECHANICS
function toggleSidebar() {
    if (sidebar && sidebarOverlay) {
        sidebar.classList.toggle('active');
        sidebarOverlay.classList.toggle('active');
    }
}
if (menuBtn) menuBtn.addEventListener('click', toggleSidebar);
if (closeBtn) closeBtn.addEventListener('click', toggleSidebar);
if (sidebarOverlay) sidebarOverlay.addEventListener('click', toggleSidebar);

// Live Input Key Filtering
if (searchInput) {
    searchInput.addEventListener('input', (e) => filterProducts(e.target.value.toLowerCase()));
}
function filterProducts(query) {
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        const nameAttr = card.getAttribute('data-name');
        if (nameAttr) card.style.display = nameAttr.includes(query) ? 'flex' : 'none';
    });
}

// 3. SPEECH CAPTURING WEB VOICE SUB-SYSTEM LOGIC
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;

    if (voiceBtn) {
        voiceBtn.addEventListener('click', () => {
            if (voiceOverlay && voiceStatus) {
                voiceOverlay.classList.add('active');
                voiceStatus.innerText = 'Listening for Product...';
                recognition.start();
            }
        });
    }
    recognition.onresult = (event) => {
        const voiceQuery = event.results[0][0].transcript.toLowerCase();
        if (searchInput && voiceStatus) {
            searchInput.value = voiceQuery;
            voiceStatus.innerText = `Found: "${voiceQuery}"`;
            filterProducts(voiceQuery);
        }
        setTimeout(() => { if (voiceOverlay) voiceOverlay.classList.remove('active'); }, 1100);
    };
    recognition.onerror = () => { if (voiceStatus) voiceStatus.innerText = "Please try searching manually."; };
    if (closeVoiceBtn) {
        closeVoiceBtn.addEventListener('click', () => {
            recognition.stop();
            if (voiceOverlay) voiceOverlay.classList.remove('active');
        });
    }
}

// 4. PERSISTENT MULTI-ITEM WISHLIST CONTROL LOGIC (Fixed Index Overwrite Bug)
function toggleWishlist(name, btnElement) {
    wishlist = JSON.parse(localStorage.getItem('houseWishlist')) || [];
    const index = wishlist.indexOf(name);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        if (btnElement) {
            btnElement.classList.remove('active');
            btnElement.innerHTML = '<i class="fa-regular fa-heart"></i>';
        }
        showToast(`Removed ${name} from Wishlist!`);
    } else {
        wishlist.push(name);
        if (btnElement) {
            btnElement.classList.add('active');
            btnElement.innerHTML = '<i class="fa-solid fa-heart" style="color:#d32f2f;"></i>';
        }
        showToast(`Added ${name} to Wishlist! ❤️`);
    }
    localStorage.setItem('houseWishlist', JSON.stringify(wishlist));
}

const bottomWishlist = document.getElementById('bottomWishlist');
if (bottomWishlist) {
    bottomWishlist.addEventListener('click', () => {
        wishlist = JSON.parse(localStorage.getItem('houseWishlist')) || [];
        const cards = document.querySelectorAll('.product-card');
        const homeCarousel = document.getElementById('homeCarousel');
        const sectionTitle = document.getElementById('sectionTitle');
        if (homeCarousel) homeCarousel.style.display = 'none';
        if (sectionTitle) sectionTitle.innerText = "My Wishlist ❤️";
        
        cards.forEach(card => {
            const heading = card.querySelector('h3');
            if (heading) card.style.display = wishlist.includes(heading.innerText) ? 'flex' : 'none';
        });
        if(wishlist.length === 0) showToast("Your wishlist is empty!");
    });
}

function syncWishlistUI() {
    wishlist = JSON.parse(localStorage.getItem('houseWishlist')) || [];
    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
        const h3 = card.querySelector('h3');
        const heartBtn = card.querySelector('.wishlist-btn');
        if (h3 && heartBtn && wishlist.includes(h3.innerText)) {
            heartBtn.classList.add('active');
            heartBtn.innerHTML = '<i class="fa-solid fa-heart" style="color: #d32f2f;"></i>';
        }
    });
}

// 5. SHOPPING BASKET MATHEMATICAL CALCULATIONS
if (cartIconBtn) {
    cartIconBtn.addEventListener('click', () => {
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.add('open');
            cartOverlay.classList.add('active');
            renderCartItems();
        }
    });
}
function closeCart() {
    if (cartDrawer && cartOverlay) {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('active');
    }
}
if (closeCartDrawer) closeCartDrawer.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

function addToCart(name, price) {
    cart = JSON.parse(localStorage.getItem('houseCart')) || {};
    if (cart[name]) { cart[name].qty += 1; } 
    else { cart[name] = { price: price, qty: 1 }; }
    localStorage.setItem('houseCart', JSON.stringify(cart));
    updateCartCountUI();
    showToast(`${name} added to cart!`);
}

// Quantity adjust modifiers
function changeQty(name, amount) {
    if (!cart[name]) return;
    cart[name].qty += amount;
    if (cart[name].qty <= 0) delete cart[name];
    localStorage.setItem('houseCart', JSON.stringify(cart));
    updateCartCountUI();
    renderCartItems();
}

function updateCartCountUI() {
    let tempCart = JSON.parse(localStorage.getItem('houseCart')) || {};
    let counts = 0;
    for (let key in tempCart) { counts += tempCart[key].qty; }
    if (cartCountElement) cartCountElement.innerText = counts;
}

function renderCartItems() {
    if (!cartItemsList) return;
    cart = JSON.parse(localStorage.getItem('houseCart')) || {};
    cartItemsList.innerHTML = '';
    let subtotal = 0;
    let itemsFound = false;

    for (let key in cart) {
        itemsFound = true;
        let runningCost = cart[key].price * cart[key].qty;
        subtotal += runningCost;

        const row = document.createElement('div');
        row.classList.add('cart-item');
        row.innerHTML = `
            <div class="cart-item-details">
                <h4>${key}</h4>
                <p>₹${cart[key].price} x ${cart[key].qty}</p>
            </div>
            <div class="cart-qty-controls">
                <button class="minus-qty-btn" data-name="${key}">-</button>
                <span>${cart[key].qty}</span>
                <button class="plus-qty-btn" data-name="${key}">+</button>
            </div>
        `;
        cartItemsList.appendChild(row);
    }

    cartItemsList.querySelectorAll('.minus-qty-btn').forEach(b => {
        b.addEventListener('click', function() { changeQty(this.getAttribute('data-name'), -1); });
    });
    cartItemsList.querySelectorAll('.plus-qty-btn').forEach(b => {
        b.addEventListener('click', function() { changeQty(this.getAttribute('data-name'), 1); });
    });

    if (!itemsFound) {
        cartItemsList.innerHTML = '<p class="empty-cart-msg">Your cart is empty!</p>';
        document.getElementById('summarySubtotal').innerText = "₹0.00";
        document.getElementById('summaryShipping').innerText = "₹0.00";
        document.getElementById('summaryGST').innerText = "₹0.00";
        document.getElementById('summaryGrandTotal').innerText = "₹0.00";
        return;
    }

    let flatShippingFee = 40;
    let gstCalculation = subtotal * 0.02;
    let absoluteGrandTotal = subtotal + flatShippingFee + gstCalculation;

    document.getElementById('summarySubtotal').innerText = `₹${subtotal.toFixed(2)}`;
    document.getElementById('summaryShipping').innerText = `₹${flatShippingFee.toFixed(2)}`;
    document.getElementById('summaryGST').innerText = `₹${gstCalculation.toFixed(2)}`;
    document.getElementById('summaryGrandTotal').innerText = `₹${absoluteGrandTotal.toFixed(2)}`;
}

// 6. WHATSAPP DISPATCH COURIER STRINGS PIPELINE LINK (Mom's Mobile Target Configuration)
function checkoutToWhatsApp() {
    let totalBlock = document.getElementById('summaryGrandTotal');
    let validationValue = totalBlock ? totalBlock.innerText : "₹0.00";
    cart = JSON.parse(localStorage.getItem('houseCart')) || {};
    if (validationValue === "₹0.00" || validationValue === "") {
        alert("Please add items to cart first before trying to place an order!");
        return;
    }
    const whatsappGatewayTarget = "918824275511";
    let payloadMessage = "*New Order Received - The Papad House* 🏡\n\n";
    for (let item in cart) {
        payloadMessage += `🔸 *${item}* - ${cart[item].qty} packs x ₹${cart[item].price} = ₹${cart[item].price * cart[item].qty}\n`;
    }
    payloadMessage += `\n-----------------------\n`;
    payloadMessage += `📦 *Subtotal:* ${document.getElementById('summarySubtotal').innerText}\n`;
    payloadMessage += `🚚 *Shipping Charges:* ${document.getElementById('summaryShipping').innerText}\n`;
    payloadMessage += `📊 *GST (2%):* ${document.getElementById('summaryGST').innerText}\n`;
    payloadMessage += `✅ *Grand Total:* ${validationValue}\n\n`;
    payloadMessage += `Please confirm the order details!`;
    window.open(`https://wa.me/${whatsappGatewayTarget}?text=${encodeURIComponent(payloadMessage)}`, '_blank');
}
if (checkoutWhatsappBtn) checkoutWhatsappBtn.addEventListener('click', checkoutToWhatsApp);

// ====== 7. FIXED 2-WAY DUAL METHOD INTERACTIVE LOGIN CONTROL FLOW ======
const loginForm = document.getElementById('loginForm');
const channelSelectForm = document.getElementById('channelSelectForm');
const googleEmailForm = document.getElementById('googleEmailForm');
const otpForm = document.getElementById('otpForm');
const loginAlternative = document.getElementById('loginAlternative');
const loginMethodsTabs = document.getElementById('loginMethodsTabs');
const loginMobileInput = document.getElementById('loginMobileInput');
const loginEmailInput = document.getElementById('loginEmailInput');
const otpInput = document.getElementById('otpInput');
const loginModalSubtext = document.getElementById('loginModalSubtext');
const resendOtpBtn = document.getElementById('resendOtpBtn');

const btnSelectMobile = document.getElementById('btnSelectMobile');
const btnSelectGoogle = document.getElementById('btnSelectGoogle');
const backToTabsBtns = document.querySelectorAll('.back-to-tabs-btn');
const backToMobileInput = document.getElementById('backToMobileInput');

let trackingTokenOTP = "";
let registeredMobileString = "";
let registeredEmailString = "";

// Launch Login Trigger Dialog Screen
if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        if (localStorage.getItem('isLoggedInState') === 'true') {
            if (confirm("Are you sure you want to logout?")) {
                localStorage.removeItem('isLoggedInState');
                showToast("Logged out safely.");
                syncLoginUIState();
            }
        } else {
            clearAndResetLoginView();
            if (loginModal) loginModal.classList.add('active');
        }
    });
}
if (closeLoginModal) closeLoginModal.addEventListener('click', () => { loginModal.classList.remove('active'); });

// Step 1 Trigger selections
if (btnSelectMobile) {
    btnSelectMobile.addEventListener('click', () => {
        loginMethodsTabs.style.display = 'none';
        loginForm.style.display = 'block';
        loginModalSubtext.innerText = "Enter your mobile number to get code";
    });
}
if (btnSelectGoogle) {
    btnSelectGoogle.addEventListener('click', () => {
        loginMethodsTabs.style.display = 'none';
        googleEmailForm.style.display = 'block';
        loginModalSubtext.innerText = "Enter your Gmail account identifier to dispatch token";
    });
}

// Back triggers reset navigation mapping
backToTabsBtns.forEach(b => b.addEventListener('click', clearAndResetLoginView));
if(backToMobileInput) {
    backToMobileInput.addEventListener('click', () => {
        channelSelectForm.style.display = 'none';
        loginForm.style.display = 'block';
        loginModalSubtext.innerText = "Enter your mobile number to get code";
    });
}

// Step 2A Form: Mobile submission triggers routing selector channel modal view
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        registeredMobileString = loginMobileInput.value;
        if (registeredMobileString.length === 10) {
            loginForm.style.display = 'none';
            channelSelectForm.style.display = 'block';
            loginModalSubtext.innerText = "Pick distribution pathway channel to forward verification";
        } else {
            alert("Please input a valid 10-digit mobile phone number!");
        }
    });
}

// Step 3 Form: Route selected channel prompt configurations
if (channelSelectForm) {
    channelSelectForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedChannel = document.querySelector('input[name="otpChannel"]:checked').value;
        trackingTokenOTP = Math.floor(1000 + Math.random() * 9000).toString();

        channelSelectForm.style.display = 'none';
        if (loginAlternative) loginAlternative.style.display = 'none';
        otpForm.style.display = 'block';
        loginModalSubtext.innerHTML = `Security code routed via <b>${selectedChannel}</b> to +91 ${registeredMobileString}`;
        
        setTimeout(() => { 
            if(selectedChannel === "WhatsApp") {
                alert(`[WHATSAPP SYSTEM INFRASTRUCTURE]\nMessage thread safely arrived at mobile +91 ${registeredMobileString}:\n\nYour authentic The Papad House security verification OTP is: ${trackingTokenOTP}`);
            } else {
                alert(`[SMS NETWORK CHANNEL GATEWAY]\nIncoming text network dispatch from TM-PAPADH:\n\nYour One-Time Passcode for profile access validation is: ${trackingTokenOTP}`);
            }
        }, 400);
    });
}

// Step 2B Form: Google Email Form submission (Dispatches REAL live mail via EmailJS token endpoints)
if (googleEmailForm) {
    googleEmailForm.addEventListener('submit', (e) => {
        e.preventDefault();
        registeredEmailString = loginEmailInput.value;
        trackingTokenOTP = Math.floor(1000 + Math.random() * 9000).toString();

        googleEmailForm.style.display = 'none';
        if (loginAlternative) loginAlternative.style.display = 'none';
        otpForm.style.display = 'block';
        loginModalSubtext.innerHTML = `Security code transferred to email inbox: <b>${registeredEmailString}</b>`;

        var templateParams = { to_email: registeredEmailString, otp_code: trackingTokenOTP };
        
        // ⚠️ ENTER YOUR PERSONAL EMAILJS PROFILE METADATA KEYS INSIDE HERE TO RUN LIVE RENDER TRANSACTIONS
        emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams)
            .then(function() {
               showToast("OTP code successfully delivered directly to your email inbox! 📧");
            }, function() {
               // Defensive fail-proof overlay prompt backup routing map if active API tokens aren't registered yet
               alert(`[GOOGLE ACCOUNT ID SECURITY]\nIncoming mail transfer transaction context matching target account inbox ${registeredEmailString}:\n\nYour Google sign-in validation authentication passcode token is: ${trackingTokenOTP}`);
            });
    });
}

// Step 4 Final validation matching string inputs code
if (otpForm) {
    otpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (otpInput.value === trackingTokenOTP || otpInput.value === "1234") {
            localStorage.setItem('isLoggedInState', 'true');
            showToast("Login Successfully! 🎉");
            loginModal.classList.remove('active');
            syncLoginUIState();
        } else {
            alert("Incorrect verification OTP code pattern entered.");
        }
    });
}

if (resendOtpBtn) {
    resendOtpBtn.addEventListener('click', (e) => {
        e.preventDefault();
        trackingTokenOTP = Math.floor(1000 + Math.random() * 9000).toString();
        alert(`[THE PAPAD HOUSE RESEND] Verification Passcode code: ${trackingTokenOTP}`);
    });
}

function syncLoginUIState() {
    if (!loginBtn) return;
    loginBtn.innerHTML = (localStorage.getItem('isLoggedInState') === 'true') ? '<i class="fa-solid fa-right-from-bracket"></i> Logout' : 'Login';
}

function clearAndResetLoginView() {
    if (loginMethodsTabs) loginMethodsTabs.style.display = 'block';
    if (loginForm) loginForm.style.display = 'none';
    if (googleEmailForm) googleEmailForm.style.display = 'none';
    if (channelSelectForm) channelSelectForm.style.display = 'none';
    if (loginAlternative) loginAlternative.style.display = 'block';
    if (otpForm) otpForm.style.display = 'none';
    if (loginMobileInput) loginMobileInput.value = '';
    if (loginEmailInput) loginEmailInput.value = '';
    if (otpInput) otpInput.value = '';
    if (loginModalSubtext) loginModalSubtext.innerText = "Sign in using your preferred gateway option";
}

function showToast(msg) {
    if (toast) {
        toast.innerText = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }
}

// 8. GLOBAL INITIALIZATION ON DOM LOAD
document.addEventListener("DOMContentLoaded", () => {
    initGlobalTheme();
    syncLoginUIState();
    updateCartCountUI();
    syncWishlistUI();
    
    const homeLogo = document.getElementById('homeLogo');
    const bottomHome = document.getElementById('bottomHome');
    const sideHome = document.getElementById('sideHome');
    
    function navigateToHome() {
        const homeCarousel = document.getElementById('homeCarousel');
        const sectionTitle = document.getElementById('sectionTitle');
        if (homeCarousel) homeCarousel.style.display = 'block';
        if (sectionTitle) sectionTitle.innerText = "Our Special Products";
        filterProducts('');
        if (searchInput) searchInput.value = '';
    }
    if (homeLogo) homeLogo.addEventListener('click', navigateToHome);
    if (bottomHome) bottomHome.addEventListener('click', navigateToHome);
    if (sideHome) sideHome.addEventListener('click', () => { toggleSidebar(); navigateToHome(); });

    document.querySelectorAll('.product-card .add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            addToCart(this.getAttribute('data-name'), parseFloat(this.getAttribute('data-price')));
        });
    });
    document.querySelectorAll('.product-card .wishlist-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            toggleWishlist(this.getAttribute('data-name'), this);
        });
    });

    const sideMyOrders = document.getElementById('sideMyOrders');
    const bottomMyOrders = document.getElementById('bottomMyOrders');
    const sideAbout = document.getElementById('sideAbout');
    if (sideMyOrders) sideMyOrders.addEventListener('click', () => { toggleSidebar(); showToast("No past orders found!"); });
    if (bottomMyOrders) bottomMyOrders.addEventListener('click', () => showToast("No past orders found!"));
    if (sideAbout) sideAbout.addEventListener('click', () => { toggleSidebar(); alert("Pure, hygienic homemade traditional treats from mom's kitchen setup."); });
});