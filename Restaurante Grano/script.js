// Coloque o número oficial aqui: 55 + DDD + número, só dígitos
const WHATSAPP = '';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
$$('.wa').forEach(a => {
  a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Olá! Gostaria de reservar uma mesa na Grano.');
  a.target = '_blank'; a.rel = 'noopener';
});
const menu = $('#menu'), nav = $('#nav');
const toggle = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); };
menu.onclick = () => toggle(!nav.classList.contains('open'));
nav.onclick = () => toggle(false);

// Carrossel
const slides = $$('.slide'); let i = 0, timer;
const go = n => { slides[i].classList.remove('on'); i = (n + slides.length) % slides.length; slides[i].classList.add('on'); };
const dots = $$('.dot');
const mark = () => dots.forEach((d, n) => d.classList.toggle('on', n === i));
const show = n => { go(n); mark(); };
const play = on => {
  clearInterval(timer); timer = on ? setInterval(() => show(i + 1), 6000) : null;
  $('#pause').innerHTML = `<i class="fa-solid fa-${on ? 'pause' : 'play'}" aria-hidden="true"></i>`;
  $('#pause').setAttribute('aria-label', on ? 'Pausar carrossel' : 'Tocar carrossel');
};
$('#prev').onclick = () => show(i - 1);
$('#next').onclick = () => show(i + 1);
dots.forEach((d, n) => d.onclick = () => show(n));
$('#pause').onclick = () => play(!timer);
play(!matchMedia('(prefers-reduced-motion: reduce)').matches);

// Carrossel da galeria
const track = $('.track');
$$('[data-dir]').forEach(b => b.onclick = () => track.scrollBy({ left: b.dataset.dir * track.clientWidth * .8, behavior: 'smooth' }));

// Fade ao rolar e menu ativo
const fade = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); fade.unobserve(e.target); } }), { threshold: .1 });
$$('.reveal').forEach(el => fade.observe(el));
const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' });
$$('section[id]').forEach(el => spy.observe(el));

// Galeria
$$('.g').forEach(b => b.onclick = () => { const img = b.firstChild, z = $('#zoom img'); z.src = b.dataset.full; z.alt = img.alt; $('#zoom').showModal(); });

// Formulários
$$('form[novalidate]').forEach(form => {
  const fields = [...form.querySelectorAll('input,textarea')];
  const check = f => {
    const ok = f.checkValidity() && f.value.trim() !== '';
    f.setAttribute('aria-invalid', !ok);
    f.nextElementSibling.textContent = ok ? '' : f.type === 'email' ? 'Use o formato nome@site.com' : f.type === 'tel' ? 'Informe DDD e número' : 'Preencha este campo';
    return ok;
  };
  fields.forEach(f => {
    f.oninput = () => {
      if (f.type === 'tel') f.value = f.value.replace(/\D/g, '').slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4,5})(\d{4})$/, '$1-$2');
      if (f.hasAttribute('aria-invalid')) check(f);
    };
  });
  form.onsubmit = e => {
    e.preventDefault();
    const bad = fields.filter(f => !check(f));
    if (bad.length) return bad[0].focus();
    // TODO: enviar os dados para o serviço de formulários escolhido
    form.querySelector('[role=status]').textContent = 'Dados válidos. O envio ainda não está conectado, então nada foi enviado.';
  };
});
