document.addEventListener('DOMContentLoaded', () => {
    // Elementos del carrito
    const cartIconButtons = Array.from(document.querySelectorAll('.cart-icon, #open-cart, .cart-toggle, #cart-toggle'));
    const cartSidebar = document.getElementById('cart-sidebar') || document.querySelector('.cart-sidebar');
    const closeCartButtons = Array.from(document.querySelectorAll('.close-cart, .cart-close, #cart-close'));
    let cartOverlay = document.querySelector('.cart-overlay');
    if(!cartOverlay){
        cartOverlay = document.createElement('div');
        cartOverlay.className = 'cart-overlay';
        document.body.appendChild(cartOverlay);
    }
    // Se usará delegación de eventos para soportar botones creados dinámicamente
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    const checkoutBtn = document.querySelector('.checkout-btn');

    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    // Mostrar/Ocultar carrito (si existen elementos) - centralizar en funciones openCart/closeCart
    function openCart(){
        if(!cartSidebar) return;
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        try{ document.body.style.overflow = 'hidden'; }catch(e){}
        // focus al botón de cerrar para accesibilidad
        const firstClose = cartSidebar.querySelector('.close-cart, .cart-close');
        if(firstClose) try{ firstClose.focus(); }catch(e){}
        // habilitar listener de Escape
        document.addEventListener('keydown', escClose);
    }
    function closeCart(){
        if(!cartSidebar) return;
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        try{ document.body.style.overflow = ''; }catch(e){}
        document.removeEventListener('keydown', escClose);
    }
    function escClose(e){ if(e.key === 'Escape' || e.key === 'Esc') closeCart(); }

    if (cartSidebar) {
        cartIconButtons.forEach(btn => {
            if(!btn) return;
            btn.addEventListener('click', ()=> openCart());
        });

        closeCartButtons.forEach(cb => cb.addEventListener('click', ()=> closeCart()));

        // cerrar al click en overlay
        cartOverlay.addEventListener('click', ()=> closeCart());
    }

    // Agregar productos al carrito (delegación) — soporta promos especiales
    document.addEventListener('click', (e)=>{
        try {
            const btn = e.target.closest('.add-to-cart');
            if(!btn) return;

            // Obtener datos primero desde el propio botón, si no están buscar en la tarjeta contenedora
            let productId = btn.dataset.id;
            let productName = btn.dataset.name;
            let productPrice = btn.dataset.price;

            const card = btn.closest('.product-card, .promo-card, article');
            let promoType = null;
            if(card){
                productId = productId || card.dataset.id || card.getAttribute('data-id');
                productName = productName || card.dataset.name || card.getAttribute('data-name');
                productPrice = productPrice || card.dataset.price || card.getAttribute('data-price');
                promoType = card.dataset.promoType || card.getAttribute('data-promo-type') || null;
            }

            productPrice = parseFloat(productPrice) || 0;

            if(!productId) productId = String(Math.random()).slice(2,9); // fallback id
            if(!productName) productName = 'Producto';

            // Promo handling
            const activePromos = JSON.parse(localStorage.getItem('activePromos')||'{}');

            if(promoType){
                // Save active promo for this product name so catalog can reflect it
                activePromos[productName] = { type: promoType, promoPrice: productPrice };
                localStorage.setItem('activePromos', JSON.stringify(activePromos));
            }

            if(promoType === '2x1'){
                // Add two items: one with price, one free (price 0)
                cart.push({ id: productId + '-a', name: productName, price: productPrice, quantity: 1 });
                cart.push({ id: productId + '-b', name: productName, price: 0, quantity: 1, promo: '2x1' });
            } else if(promoType === '3x2'){
                // Add three items, two paid, third free
                cart.push({ id: productId + '-1', name: productName, price: productPrice, quantity: 1 });
                cart.push({ id: productId + '-2', name: productName, price: productPrice, quantity: 1 });
                cart.push({ id: productId + '-3', name: productName, price: 0, quantity: 1, promo: '3x2' });
            } else {
                // Default: single add (if exists, increment quantity for same base id)
                const existingItem = cart.find(item => item.id === productId || item.baseId === productId);
                if (existingItem) {
                    existingItem.quantity = (existingItem.quantity || 1) + 1;
                } else {
                    cart.push({ id: productId, baseId: productId, name: productName, price: productPrice, quantity: 1 });
                }
            }

            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartDisplay();
            showAddedToCartMessage(productName);
        } catch (err) {
            console.error('Error en add-to-cart:', err);
            alert('Ocurrió un error al agregar el producto. Intenta recargar la página.');
        }
    });

    // Actualizar visualización del carrito
    function updateCartDisplay() {
        if (!cartItems) return;
        cartItems.innerHTML = '';
        let total = 0;

        if(cart.length === 0){
            cartItems.innerHTML = '<div class="empty">Tu carrito está vacío</div>';
        }

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;

            const itemElement = document.createElement('div');
            itemElement.classList.add('cart-item');
            itemElement.innerHTML = `
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn minus" data-id="${item.id}">-</button>
                        <span class="qty">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}">+</button>
                    </div>
                </div>
                <button class="cart-item-remove" data-id="${item.id}">&times;</button>
            `;

            cartItems.appendChild(itemElement);
        });

        // Delegación para controles de cantidad y eliminación
        cartItems.querySelectorAll('.quantity-btn').forEach(btn => {
            btn.addEventListener('click', (e)=>{
                const id = btn.dataset.id;
                if(btn.classList.contains('minus')) updateQuantity(id, -1);
                if(btn.classList.contains('plus')) updateQuantity(id, 1);
            });
        });
        cartItems.querySelectorAll('.cart-item-remove').forEach(btn => btn.addEventListener('click', ()=> removeFromCart(btn.dataset.id)));

        if (cartCount) cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartTotal) cartTotal.textContent = `$${total.toFixed(2)}`;
    }

    function updateQuantity(productId, change) {
        const idx = cart.findIndex(i => i.id === productId);
        if (idx === -1) return;
        cart[idx].quantity += change;
        if (cart[idx].quantity <= 0) cart.splice(idx, 1);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartDisplay();
    }

    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartDisplay();
    }

    // Mensaje de producto agregado
    function showAddedToCartMessage(productName) {
        const message = document.createElement('div');
        message.classList.add('added-to-cart-message');
        message.textContent = `¡${productName} agregado al carrito!`;
        Object.assign(message.style, { position: 'fixed', right: '1rem', bottom: '1rem', background: 'var(--accent-blue)', color: '#fff', padding: '0.6rem 1rem', borderRadius: '6px', zIndex: 2000 });
        document.body.appendChild(message);

        setTimeout(() => message.remove(), 1800);
    }

    // Checkout
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) { alert('Tu carrito está vacío'); return; }
            alert('¡Gracias por tu compra!');
            cart = [];
            localStorage.removeItem('cart');
            updateCartDisplay();
            closeCart();
        });
    }

    // Inicializar visualización
    updateCartDisplay();

    // Galería de miniaturas (si existen)
    const thumbs = document.querySelectorAll('.thumb');
    const mainImage = document.getElementById('mainImage');
    if (thumbs && mainImage) {
        thumbs.forEach(btn => {
            btn.addEventListener('click', () => {
                const src = btn.dataset.src || (btn.querySelector('img') && btn.querySelector('img').src);
                if (src) mainImage.src = src;
            });
        });
    }
});
// Search (re-query products on each search so dynamic cards are considered)
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

function searchProducts() {
    if(!searchInput) return;
    const term = searchInput.value.toLowerCase();
    document.querySelectorAll('.product-card').forEach(product => {
        const name = (product.getAttribute('data-name')||'').toLowerCase();
        product.style.display = name.includes(term) ? '' : 'none';
    });
}

if(searchBtn) searchBtn.addEventListener('click', searchProducts);
if(searchInput) searchInput.addEventListener('input', searchProducts);