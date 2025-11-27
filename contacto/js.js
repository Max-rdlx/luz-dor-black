// Efecto del navbar al hacer scroll
window.addEventListener("scroll", () => {
  const navbar = document.getElementById("navbar");
  if (window.scrollY > 50) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }
});

// Manejo del formulario de contacto
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.form');
  const statusDiv = document.getElementById('form-status');

  if (form) {
    form.addEventListener('submit', (e) => {
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'enviando...';
      }
    });

    // Escucha cambios del formulario por Formspree
    form.addEventListener('formspree.submit', (e) => {
      if (statusDiv) {
        statusDiv.textContent = '✓ Mensaje enviado exitosamente a pairsmiro@gmail.com';
        statusDiv.style.color = '#90EE90';
        statusDiv.style.marginTop = '12px';
      }
      form.reset();
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'enviar';
      }
    });

    form.addEventListener('formspree.errors', (e) => {
      if (statusDiv) {
        statusDiv.textContent = '✗ Error al enviar. Intenta nuevamente.';
        statusDiv.style.color = '#FF6B6B';
        statusDiv.style.marginTop = '12px';
      }
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'enviar';
      }
    });
  }
});
