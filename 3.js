// ========== NAVBAR SCROLL EFFECT ==========

let lastScroll = 0;
const navbar = document.getElementById("navbar");
if(navbar){
  // reset any inline transform that could hide the navbar
  navbar.style.transform = 'translateY(0)';
}

window.addEventListener("scroll", () => {
  const currentScroll = window.scrollY;

  // Cambiar estilo del navbar al hacer scroll
  if (currentScroll > 50) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }

  // Ocultar y mostrar navbar según dirección del scroll solo si es fixed
  try{
    const pos = getComputedStyle(navbar).position || '';
    if(pos === 'fixed'){
      if (currentScroll > lastScroll && currentScroll > 150) {
        navbar.style.transform = "translateY(-100%)";  // ocultar
      } else {
        navbar.style.transform = "translateY(0)";  // mostrar
      }
    } else {
      // si no es fixed, aseguramos que no quede transform aplicado
      navbar.style.transform = "translateY(0)";
    }
  }catch(e){
    // en caso de error no romper la página
    navbar.style.transform = "translateY(0)";
  }

  lastScroll = currentScroll;
});


// ========== SCROLL SUAVE MEJORADO ==========
document.querySelectorAll('nav a[href^="#"]').forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute("href"));
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});


// ========== ANIMACIÓN DE APARICIÓN SUAVE (fade-in) ==========
const elements = document.querySelectorAll(".card, .nosotros, .hero-content");

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
    }
  });
}, {
  threshold: 0.2
});

elements.forEach(el => observer.observe(el));


// ========== EFECTO HOVER EN LINKS DEL NAV ==========
document.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("mouseenter", () => {
    link.style.letterSpacing = "2px";
    link.style.transition = "0.3s";
  });

  link.addEventListener("mouseleave", () => {
    link.style.letterSpacing = "1px";
  });
});


/* ========== GLOBAL SITE UTILITIES: PRODUCT LOADER, SEARCH, CART ========== */
(function(){
  const PRODUCTS_PATH = 'inicio-perfumes/productos.json';
  let PRODUCTS = [];

  // Fetch products data if available
  async function loadProducts(){
    try{
      const res = await fetch(PRODUCTS_PATH);
      if(!res.ok) return;
      PRODUCTS = await res.json();
    }catch(e){
      console.warn('No se pudo cargar productos.json', e);
    }
  }

  // SIMPLE SEARCH: busca en nombre, descripcion y categorias
  function searchAll(query){
    if(!query || query.trim().length === 0) return [];
    const q = query.trim().toLowerCase();
    const results = [];

    // productos
    PRODUCTS.forEach(p => {
      const hay = [p.name, p.description, (p.category||'')].join(' ').toLowerCase();
      if(hay.indexOf(q) !== -1) results.push({type:'producto', item: p});
    });

    // TODO: agregar promociones y empaquetados cuando existan
    return results;
  }

  // RENDER SEARCH RESULTS into a small container next to any input.global-search or #search-input
  function attachGlobalSearch(){
    document.querySelectorAll('input.global-search, input#search-input').forEach(input => {
      const container = document.createElement('div');
      container.className = 'search-results';
      container.style.position = 'absolute';
      container.style.background = '#0b0b0b';
      container.style.border = '1px solid rgba(212,175,55,0.2)';
      container.style.padding = '8px';
      container.style.minWidth = '240px';
      container.style.maxHeight = '300px';
      container.style.overflow = 'auto';
      container.style.zIndex = 1500;
      container.style.display = 'none';
      input.parentNode.style.position = 'relative';
      input.parentNode.appendChild(container);

      let last = '';
      input.addEventListener('input', e => {
        const q = e.target.value;
        if(q === last) return;
        last = q;
        const found = searchAll(q);
        container.innerHTML = '';
        if(found.length === 0){
          const p = document.createElement('div');
          p.style.color = '#ccc';
          p.textContent = 'No se encontraron coincidencias';
          container.appendChild(p);
          container.style.display = 'block';
          return;
        }
        found.slice(0,8).forEach(r => {
          const el = document.createElement('a');
          el.href = r.type === 'producto' ? ('producto-' + r.item.id + '.html') : '#';
          el.style.display = 'block';
          el.style.padding = '8px';
          el.style.color = '#ddd';
          el.style.textDecoration = 'none';
          el.innerHTML = `<strong style="color:#d4af37">${r.item.name}</strong><div style="font-size:0.9rem;color:#aaa">${r.type}</div>`;
          container.appendChild(el);
        });
        container.style.display = 'block';
      });

      document.addEventListener('click', ev => {
        if(!input.contains(ev.target) && !container.contains(ev.target)) container.style.display = 'none';
      });
    });
  }

  /* ====== CART (localStorage) ====== */
  const CART_KEY = 'ld_cart_v1';
  function getCart(){
    try{ return JSON.parse(localStorage.getItem(CART_KEY)) || []; }catch(e){ return []; }
  }
  function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCountUI(); }

  function addToCart(productId, qty=1){
    const cart = getCart();
    const found = cart.find(i=>i.id===productId);
    if(found) found.qty += qty; else cart.push({ id: productId, qty });
    saveCart(cart);
    openCart();
  }

  function removeFromCart(productId){
    const cart = getCart().filter(i=>i.id!==productId);
    saveCart(cart);
  }

  function updateCartQty(productId, qty){
    const cart = getCart();
    const found = cart.find(i=>i.id===productId);
    if(found){ found.qty = Math.max(1, +qty); saveCart(cart); }
  }

  function updateCartCountUI(){
    const el = document.querySelector('.cart-count');
    if(!el) return;
    const total = getCart().reduce((s,i)=>s+i.qty,0);
    el.textContent = total;
  }

  function renderCartSidebar(){
    const sidebar = document.querySelector('.cart-sidebar');
    if(!sidebar) return;
    const cart = getCart();
    sidebar.innerHTML = '<h3>Tu carrito</h3>';
    if(cart.length===0){ sidebar.innerHTML += '<p style="color:#ccc">No hay productos en el carrito.</p>'; sidebar.innerHTML += '<div class="cart-total">Total: $0.00</div>'; return; }
    let total = 0;
    cart.forEach(it => {
      const p = PRODUCTS.find(pp => pp.id === it.id);
      if(!p) return;
      const row = document.createElement('div'); row.className = 'cart-item';
      row.innerHTML = `<img src="${p.image||'../imagenes/placeholder.png'}" alt="${p.name}"><div class="meta"><strong style="color:#ddd">${p.name}</strong><div style="color:#aaa">$${(p.price).toFixed(2)}</div></div>
        <div class="qty"><input type="number" min="1" value="${it.qty}" data-id="${it.id}" style="width:56px"></div>
        <div><button data-remove="${it.id}" style="background:#b33;color:#fff;border:none;padding:6px;border-radius:6px">X</button></div>`;
      sidebar.appendChild(row);
      total += p.price * it.qty;
    });
    const totalDiv = document.createElement('div'); totalDiv.className='cart-total'; totalDiv.textContent = 'Total: $' + total.toFixed(2);
    sidebar.appendChild(totalDiv);
    const pagar = document.createElement('a'); pagar.className='btn btn-pay'; pagar.textContent='Pagar'; pagar.href='#'; sidebar.appendChild(pagar);

    // Events: qty change
    sidebar.querySelectorAll('input[type="number"]').forEach(inp => {
      inp.addEventListener('change', e => { updateCartQty(inp.dataset.id, inp.value); renderCartSidebar(); });
    });
    sidebar.querySelectorAll('button[data-remove]').forEach(btn => {
      btn.addEventListener('click', e => { removeFromCart(btn.dataset.remove); renderCartSidebar(); });
    });
  }

  function openCart(){
    const sidebar = document.querySelector('.cart-sidebar');
    if(sidebar) sidebar.classList.add('open');
    renderCartSidebar();
  }
  function closeCart(){
    const sidebar = document.querySelector('.cart-sidebar');
    if(sidebar) sidebar.classList.remove('open');
  }

  // Create UI elements on the page
  function ensureCartUI(){
    // Do not show the global cart on the main index page
    const path = window.location.pathname || '';
    const file = path.substring(path.lastIndexOf('/') + 1);
    if (file === '' || file.toLowerCase() === 'index.html') {
      return; // skip creating cart UI on homepage/index
    }

    if(!document.querySelector('.cart-icon')){
      const ic = document.createElement('div'); ic.className='cart-icon'; ic.title='Ver carrito';
      ic.innerHTML = '&#128722;';
      const count = document.createElement('div'); count.className='cart-count'; count.textContent='0'; ic.appendChild(count);
      document.body.appendChild(ic);
      ic.addEventListener('click', openCart);
    }
    if(!document.querySelector('.cart-sidebar')){
      const sb = document.createElement('aside'); sb.className='cart-sidebar'; sb.innerHTML=''; document.body.appendChild(sb);
      const close = document.createElement('button'); close.textContent='Cerrar'; close.style.marginTop='10px'; close.addEventListener('click', closeCart);
      sb.appendChild(close);
    }
    updateCartCountUI();
  }

  // Public small API for other pages to call addToCart
  window.LD_SITE = { addToCart: (id, qty=1) => addToCart(id, qty), openCart };

  // Initialize
  (async function init(){
    await loadProducts();
    attachGlobalSearch();
    ensureCartUI();
    renderCartSidebar();
  })();

  


  })();

