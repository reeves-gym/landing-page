const hora = document.querySelector('[data-hora]');
const ponerHora = () => {
  const t = new Intl.DateTimeFormat('es-PE', { timeZone: 'America/Lima', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());
  hora.textContent = `Abierto ahora (${t}).`;
};
ponerHora();
setInterval(ponerHora, 30000);

const alVer = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('se-ve'); alVer.unobserve(e.target); }
}), { threshold: 0.35 });
document.querySelectorAll('[data-ver]').forEach((el) => alVer.observe(el));

// En pantallas táctiles la foto toma color al pasar por el centro
if (matchMedia('(hover: none)').matches) {
  const centro = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('se-ve', e.isIntersecting)), { rootMargin: '-35% 0px -35% 0px' });
  document.querySelectorAll('[data-color]').forEach((el) => centro.observe(el));
}

// La barra fija se esconde mientras haya otros botones de contacto a la vista
const aLaVista = new Set();
const contacto = new IntersectionObserver((es) => {
  es.forEach((e) => aLaVista[e.isIntersecting ? 'add' : 'delete'](e.target));
  document.querySelector('[data-barra]').classList.toggle('se-ve', !aLaVista.size);
});
document.querySelectorAll('[data-contacto]').forEach((el) => contacto.observe(el));
