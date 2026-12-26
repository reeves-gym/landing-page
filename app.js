// La barra fija y el WhatsApp del encabezado se esconden mientras haya otros botones de contacto a la vista
const aLaVista = new Set();
const contacto = new IntersectionObserver((es) => {
  es.forEach((e) => aLaVista[e.isIntersecting ? 'add' : 'delete'](e.target));
  document.querySelectorAll('[data-barra]').forEach((el) => el.classList.toggle('se-ve', !aLaVista.size));
}, { rootMargin: '-72px 0px 0px' });
document.querySelectorAll('[data-contacto]').forEach((el) => contacto.observe(el));
