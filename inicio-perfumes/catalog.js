/* catalog.js
   Genera el catálogo dinámicamente usando las páginas existentes en ../html/
   - Lista de productos construida manualmente a partir de los archivos en `html/`.
   - Cada producto tiene campo `image` vacío (tú subirás la imagen y pondrás la ruta aquí más tarde).
*/
(function(){
    const products = [
        { id: '1', name: 'Versace Eros', file: '../html/prd-eros.html', image: '../imagenes/eros-1.jpg', price: 1900, description: 'Fragancia seductora y masculina con notas de menta y vainilla.' },
        { id: '2', name: 'Moschino Fresh', file: '../html/prd-moschino.html', image: '../imagenes/moschino-3.jpg', price: 3950, description: 'Fragancia fresca y moderna con notas cítricas.' },
        { id: '3', name: 'Dior Sauvage', file: '../html/sauvage.html', image: '../imagenes/sauvage 1.jpg', price: 2500, description: 'Intensa, fresca y especiada.' },
        { id: '4', name: 'Bleu Chanel', file: '../html/bleu.html', image: '../imagenes/bleu 1.jpg', price: 1850, description: 'Sofisticada y nocturna.' },
        { id: '5', name: 'Yves Saint Laurent Y', file: '../html/yvez.html', image: '../imagenes/yves1.jpg', price: 1700, description: 'Moderno y audaz.' },
        { id: '6', name: 'Armani Acqua di Gio Profondo', file: '../html/aqua.html', image: '../imagenes/gio1.jpg', price: 1720, description: 'Fresco y marino.' },
        { id: '7', name: 'Azzaro The Most Wanted', file: '../html/wanted.html', image: '../imagenes/wanted.jpg', price: 1680, description: 'Intenso y seductor.' },
        { id: '8', name: 'Jean Paul Gaultier Ultra Male', file: '../html/jean.html', image: '../imagenes/jean1.jpg', price: 1750, description: 'Dulce, intensa y seductora.' },
        { id: '9', name: 'Burberry Hero', file: '../html/hero.html', image: '../imagenes/hero1.jpg', price: 1650, description: 'Fresco y amaderado.' },
        { id: '10', name: 'Carolina Herrera For Men', file: '../html/herrera.html', image: '../imagenes/herrera1.jpg', price: 1800, description: 'Elegante y sofisticada.' },
        { id: '11', name: 'Miss Dior', file: '../html/miss.html', image: '../imagenes/miss1.jpg', price: 1690, description: 'Femenina, elegante y floral.' },
        { id: '12', name: 'La Vie Est Belle', file: '../html/belle.html', image: '../imagenes/belle1.jpg', price: 1780, description: 'Dulce y floral.' },
        { id: '13', name: 'Chanel Coco Mademoiselle', file: '../html/coco.html', image: '../imagenes/coco1.jpg', price: 1660, description: 'Femenina fresca y oriental.' },
        { id: '14', name: 'Carolina Herrera Good Girl', file: '../html/good.html', image: '../imagenes/good1.jpg', price: 1740, description: 'Oriental y floral.' },
        { id: '15', name: 'Yves Saint Laurent Libre', file: '../html/saint.html', image: '../imagenes/saint1.jpg', price: 1820, description: 'Moderna y audaz.' },
        { id: '16', name: 'Elixir jean paul', file: '../html/elixir.html', image: '../imagenes/elixir.jpg', price: 900, description: '' },
        { id: '17', name: 'Flame eros', file: '../html/flame.html', image: '../imagenes/flame.jpg', price: 2330, description: '' },
        { id: '18', name: 'forever', file: '../html/forever.html', image: '../imagenes/forever.jpg', price: 3480, description: '' },
        { id: '19', name: 'Hugo', file: '../html/hugo.html', image: '../imagenes/hugo.jpg', price: 3344, description: '' },
        { id: '21', name: 'One millon', file: '../html/one.html', image: '../imagenes/one.jpg', price: 1987, description: '' },
        { id: '23', name: 'bad boy', file: '../html/bad boy.html', image: '../imagenes/bad boy.jpg', price: 1900, description: '' },
        { id: '22', name: 'Valentino', file: '../html/valentino.html', image: '../imagenes/valentino.jpg', price: 998, description: '' }
        
    ];

    function renderCatalog(){
        const grid = document.getElementById('product-list');
        if(!grid) return;
        grid.innerHTML = '';

        // read active promos saved by promos page
        const activePromos = JSON.parse(localStorage.getItem('activePromos')||'{}');

        products.forEach(p=>{
            const card = document.createElement('article');
            card.className = 'product-card';
            card.setAttribute('data-name', p.name);

            const imgWrap = document.createElement('div');
            imgWrap.className = 'product-img-wrap';

            // apply active promo if exists for this product name
            const promo = activePromos[p.name];
            if(p.image){
                const img = document.createElement('img');
                img.src = p.image;
                img.alt = p.name;
                img.loading = 'lazy';
                img.onerror = ()=>{ img.style.display='none'; imgWrap.innerHTML = '<div class="img-placeholder">Imagen pendiente</div>'; };
                imgWrap.appendChild(img);
            } else {
                imgWrap.innerHTML = '<div class="img-placeholder">Imagen pendiente</div>';
            }

            const meta = document.createElement('div');
            meta.className = 'product-meta';

            const h3 = document.createElement('h3');
            h3.textContent = p.name;
            const price = document.createElement('p'); price.className = 'price';
            if(promo){
                // show original price struck and promo price
                const original = p.price || 0;
                const promoPrice = promo.promoPrice || original;
                price.innerHTML = `<span class="old-price">$${original.toFixed(2)}</span> <span class="promo-price">$${promoPrice.toFixed(2)}</span>`;
                const badge = document.createElement('span'); badge.className = 'promo-badge'; badge.textContent = 'PROMO';
                h3.appendChild(badge);
            } else {
                price.textContent = p.price ? `$${p.price.toFixed(2)}` : '';
            }
            const desc = document.createElement('p'); desc.className = 'description'; desc.textContent = p.description || '';

            const actions = document.createElement('div'); actions.className = 'product-actions';
            const addBtn = document.createElement('button'); addBtn.className = 'add-to-cart'; addBtn.textContent='Agregar al Carrito'; addBtn.dataset.id = p.id; addBtn.dataset.name = p.name; addBtn.dataset.price = p.price || 0;
            const link = document.createElement('a'); link.className='view-details'; link.href = p.file; link.textContent = 'Ver Detalles';
            actions.appendChild(addBtn); actions.appendChild(link);

            meta.appendChild(h3); meta.appendChild(price); meta.appendChild(desc); meta.appendChild(actions);

            card.appendChild(imgWrap); card.appendChild(meta);
            grid.appendChild(card);
        });
    }

    // Render al cargar
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderCatalog);
    else renderCatalog();

    // Export for other scripts (optional)
    window.__catalog = { products, renderCatalog };
})();
