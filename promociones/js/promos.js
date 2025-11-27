// promos.js — Helpers for promotions page
// Ensures cart overlay exists and syncs with shared cart.js storage
(function(){
  document.addEventListener('DOMContentLoaded', () => {
    // Ensure cart overlay exists
    let cartOverlay = document.querySelector('.cart-overlay');
    if(!cartOverlay){
      cartOverlay = document.createElement('div');
      cartOverlay.className = 'cart-overlay';
      document.body.appendChild(cartOverlay);
    }

    // Migrate old storage key if needed
    const oldKey = 'luzdorl_cart';
    const newKey = 'cart';
    if(localStorage.getItem(oldKey) && !localStorage.getItem(newKey)){
      localStorage.setItem(newKey, localStorage.getItem(oldKey));
      localStorage.removeItem(oldKey);
    }

    // Overlay click closes cart
    cartOverlay.addEventListener('click', closeCart);

    // Escape key closes cart
    document.addEventListener('keydown', (e)=>{
      if(e.key === 'Escape') closeCart();
    });
  });

  // Functions exposed globally for shared use
  window.closeCart = closeCart;

  function closeCart(){
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.querySelector('.cart-overlay');
    if(sidebar) {
      sidebar.classList.remove('active', 'open');
      sidebar.setAttribute('aria-hidden', 'true');
    }
    if(overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
})();
