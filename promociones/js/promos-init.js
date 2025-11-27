/* promos-init.js
   Genera dinámicamente 10 promociones usando los datos de `inicio-perfumes/catalog.js` (window.__catalog).
   Cada tarjeta obtiene un `data-promo-type` (ej: 2x1, 3x2, half) para que `js/cart.js` aplique la lógica de la promoción.
*/
(function(){
  function escapeHtml(s){ return s? String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])): ''; }

  function normalizeImagePath(img){
    if(!img) return '';
    // catalog uses paths like ../imagenes/.. relative to inicio-perfumes; promos.html is in promociones/html
    // So if img is '../imagenes/bleu 1.jpg', we need to convert to '../../imagenes/bleu 1.jpg'
    if(img.startsWith('../imagenes/')) {
      return '../../' + img.substring(3); // remove leading ../ and add ../../
    }
    // If it's already ../../ or absolute, return as is
    return img || '';
  }

  function pickPromos(products){
    // choose up to 10 products (prefer those with price > 0)
    const candidates = products.filter(p=> Number(p.price) > 0);
    const chosen = candidates.slice(0,10);
    return chosen;
  }

  function assignPromoTypes(n){
    // Simple pattern of promo types to mix
    const types = ['2x1','2x1','half','3x2','2x1','half','2x1','3x2','2x1','half'];
    return types.slice(0,n);
  }

  function render(){
    const grid = document.getElementById('promos-grid');
    if(!grid) return;
    const catalog = window.__catalog && window.__catalog.products ? window.__catalog.products : [];
    if(!catalog.length){
      grid.innerHTML = '<p style="color:rgba(255,255,255,0.6)">No hay datos de catálogo disponibles. Asegúrate de incluir `catalog.js`.</p>';
      return;
    }

    const items = pickPromos(catalog);
    const promoTypes = assignPromoTypes(items.length);

    grid.innerHTML = '';
    items.forEach((p, idx) => {
      const type = promoTypes[idx] || '2x1';
      const art = document.createElement('article');
      art.className = 'promo-card';
      art.dataset.id = 'promo-' + p.id;
      art.dataset.name = p.name;
      art.dataset.price = p.price;
      art.dataset.promoType = type;

      const imgWrap = document.createElement('div'); imgWrap.className = 'img-wrap';
      const img = document.createElement('img');
      const src = p.image ? normalizeImagePath(p.image) : '';
      img.src = src || '../../imagenes/placeholder.png';
      img.alt = p.name;
      img.loading = 'lazy';
      img.onerror = function(){ this.style.display='none'; };
      imgWrap.appendChild(img);

      const body = document.createElement('div'); body.className = 'card-body';
      const title = document.createElement('h3'); title.className = 'card-title'; title.textContent = p.name;
      const sub = document.createElement('p'); sub.className = 'card-sub';
      const priceP = document.createElement('p'); priceP.className = 'card-price';

      if(type === 'half'){
        sub.textContent = '50% OFF (Promoción)';
        priceP.innerHTML = `<span class="old">$${(p.price||0).toFixed(2)}</span> <span class="now">$${((p.price||0)/2).toFixed(2)}</span>`;
      } else if(type === '3x2'){
        sub.textContent = '3x2 — lleva 3 y paga 2';
        priceP.innerHTML = `<span class="now">$${(p.price||0).toFixed(2)}</span>`;
      } else {
        sub.textContent = '2x1 — llévate otro gratis';
        priceP.innerHTML = `<span class="now">$${(p.price||0).toFixed(2)}</span>`;
      }

      const actions = document.createElement('div'); actions.className = 'card-actions';
      const btn = document.createElement('button'); btn.className = 'add-to-cart'; btn.textContent = 'Agregar';
      // data attributes so shared cart.js can read them
      btn.dataset.id = 'promo-' + p.id;
      btn.dataset.name = p.name;
      btn.dataset.price = p.price;
      actions.appendChild(btn);

      body.appendChild(title); body.appendChild(sub); body.appendChild(priceP); body.appendChild(actions);

      art.appendChild(imgWrap); art.appendChild(body);
      grid.appendChild(art);
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();

})();
