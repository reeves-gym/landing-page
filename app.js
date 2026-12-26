const hora = document.querySelector('[data-hora]');
const ponerHora = () => {
  const t = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());
  hora.textContent = `Abierto las 24 horas. ${/^0?1:/.test(t) ? 'Es la' : 'Son las'} ${t.replace(/\s/g, '\u00a0')}`;
};
ponerHora();
setInterval(ponerHora, 30000);

// La barra fija y el WhatsApp del encabezado se esconden mientras haya otros botones de contacto a la vista
const aLaVista = new Set();
const contacto = new IntersectionObserver((es) => {
  es.forEach((e) => aLaVista[e.isIntersecting ? 'add' : 'delete'](e.target));
  document.querySelectorAll('[data-barra]').forEach((el) => el.classList.toggle('se-ve', !aLaVista.size));
}, { rootMargin: '-72px 0px 0px' });
document.querySelectorAll('[data-contacto]').forEach((el) => contacto.observe(el));
