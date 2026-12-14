// Site Dolcicci: cardápio, pedido e envio pelo WhatsApp.
// O pedido fica salvo no navegador (localStorage) até ser enviado ou limpo.

document.documentElement.classList.add('js');

const CHAVE_PEDIDO = 'dolcicci-pedido';
const MENSAGEM_PADRAO = 'Olá! Gostaria de saber mais sobre os produtos da Dolcicci.';

let dados = null;
let pedido = carregarPedido();
let filtroAtual = 'Todos';
let mostrarTodos = false;
const LIMITE_INICIAL = 8;

// ---------- Animação de entrada (fade in com stagger) ----------
const observer = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('is-visible');
        observer.unobserve(entrada.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
);

function ativarAnimacoes() {
  document.querySelectorAll('[data-split]').forEach((el) => {
    if (el.children.length || !el.textContent.trim()) return;
    const texto = el.textContent.trim();
    el.setAttribute('aria-label', texto);
    el.textContent = '';
    texto.split(/\s+/).forEach((palavra, i, lista) => {
      const span = document.createElement('span');
      span.className = 'word';
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--delay', `${i * 0.06}s`);
      span.textContent = palavra;
      el.appendChild(span);
      if (i < lista.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });
  document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => observer.observe(el));
}

// ---------- Utilidades ----------
const formatarPreco = (valor) => 'R$ ' + Number(valor).toFixed(2).replace('.', ',');

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function preencher(id, texto) {
  document.getElementById(id).textContent = texto ?? '';
}

function numeroWhatsApp() {
  return String(dados.info.whatsapp || '').replace(/\D/g, '');
}

function linkWhatsApp(texto) {
  return `https://wa.me/${numeroWhatsApp()}?text=${encodeURIComponent(texto)}`;
}

// ---------- Pedido (armazenamento) ----------
function carregarPedido() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_PEDIDO));
    return Array.isArray(salvo) ? salvo : [];
  } catch {
    return [];
  }
}

function salvarPedido() {
  localStorage.setItem(CHAVE_PEDIDO, JSON.stringify(pedido));
}

// Junta cada item do pedido com o produto atual (ignora itens desativados)
function itensDoPedido() {
  return pedido
    .map((linha) => ({
      produto: dados.cardapio.find((p) => p.id === linha.id && p.ativo),
      qtd: linha.qtd,
    }))
    .filter((linha) => linha.produto);
}

function quantidadeTotal() {
  return pedido.reduce((soma, linha) => soma + linha.qtd, 0);
}

function tipoSelecionado() {
  return document.querySelector('input[name="tipo"]:checked').value;
}

function calcularValores() {
  const itens = itensDoPedido();
  const subtotal = itens.reduce((soma, { produto, qtd }) => soma + Number(produto.preco) * qtd, 0);
  const entrega = tipoSelecionado() === 'entrega' ? Number(dados.info.taxaEntrega) : 0;
  return { itens, subtotal, entrega, total: subtotal + entrega };
}

// ---------- Atualizações da tela ----------
function atualizarContador() {
  const contador = document.getElementById('contador');
  contador.textContent = quantidadeTotal();
  contador.classList.remove('pulsa');
  void contador.offsetWidth; // reinicia a animação
  contador.classList.add('pulsa');
}

function adicionarAoPedido(produto, botao) {
  document.getElementById('confirmacao').hidden = true;
  const existente = pedido.find((linha) => linha.id === produto.id);
  if (existente) existente.qtd += 1;
  else pedido.push({ id: produto.id, qtd: 1 });
  salvarPedido();
  atualizarContador();
  renderPedido();

  // Feedback no próprio botão e para leitores de tela
  botao.textContent = 'Adicionado ✓';
  botao.classList.add('adicionado');
  setTimeout(() => {
    botao.textContent = 'Adicionar +';
    botao.classList.remove('adicionado');
  }, 1200);
  preencher('status-grade', `${produto.nome} foi adicionado ao pedido.`);
}

function alterarQuantidade(id, delta) {
  const linha = pedido.find((l) => l.id === id);
  if (!linha) return;
  linha.qtd += delta;
  if (linha.qtd < 1) pedido = pedido.filter((l) => l.id !== id);
  salvarPedido();
  atualizarContador();
  renderPedido();
}

function removerDoPedido(id) {
  pedido = pedido.filter((l) => l.id !== id);
  salvarPedido();
  atualizarContador();
  renderPedido();
}

function atualizarCampoEndereco() {
  const entrega = tipoSelecionado() === 'entrega';
  const campo = document.getElementById('campo-endereco');
  const input = document.querySelector('#form-pedido input[name="endereco"]');
  campo.hidden = !entrega;
  input.required = entrega;
  renderPedido();
}

function renderPedido() {
  const { itens, subtotal, entrega, total } = calcularValores();
  const lista = document.getElementById('pedido-itens');
  lista.innerHTML = '';

  itens.forEach(({ produto, qtd }) => {
    const li = criar('li');

    const info = criar('div');
    info.append(
      criar('p', 'item-nome', produto.nome),
      criar('p', 'item-preco', `${qtd} × ${formatarPreco(produto.preco)} = ${formatarPreco(produto.preco * qtd)}`)
    );

    const remover = criar('button', 'remover', 'Remover');
    remover.type = 'button';
    remover.addEventListener('click', () => removerDoPedido(produto.id));
    info.appendChild(remover);

    const controles = criar('div', 'controles');
    const menos = criar('button', '', '−');
    menos.type = 'button';
    menos.setAttribute('aria-label', `Diminuir ${produto.nome}`);
    menos.addEventListener('click', () => alterarQuantidade(produto.id, -1));

    const saida = document.createElement('output');
    saida.textContent = qtd;
    saida.setAttribute('aria-label', `Quantidade de ${produto.nome}: ${qtd}`);

    const mais = criar('button', '', '+');
    mais.type = 'button';
    mais.setAttribute('aria-label', `Aumentar ${produto.nome}`);
    mais.addEventListener('click', () => alterarQuantidade(produto.id, 1));

    controles.append(menos, saida, mais);
    li.append(info, controles);
    lista.appendChild(li);
  });

  document.getElementById('pedido-vazio').hidden = itens.length > 0;
  preencher('subtotal', formatarPreco(subtotal));
  preencher('taxa', tipoSelecionado() === 'entrega' ? formatarPreco(entrega) : 'Grátis (retirada)');
  preencher('total', formatarPreco(total));
  document.getElementById('enviar').disabled = itens.length === 0;
}

// ---------- Envio pelo WhatsApp ----------
function mostrarErro(campo, mostrar) {
  const form = document.getElementById('form-pedido');
  document.getElementById('erro-' + campo).hidden = !mostrar;
  form.elements[campo].setAttribute('aria-invalid', String(mostrar));
}

function montarMensagem(dadosForm) {
  const { itens, subtotal, entrega, total } = calcularValores();
  const entregaSelecionada = dadosForm.tipo === 'entrega';

  const linhas = ['Olá! Quero fazer um pedido pelo site da Dolcicci.', '', '*Itens:*'];
  itens.forEach(({ produto, qtd }) => {
    linhas.push(`- ${qtd}x ${produto.nome} (${formatarPreco(produto.preco * qtd)})`);
  });

  linhas.push(
    '',
    `*Subtotal:* ${formatarPreco(subtotal)}`,
    entregaSelecionada ? `*Entrega:* ${formatarPreco(entrega)}` : '*Retirada no ateliê* (sem taxa)',
    `*Total:* ${formatarPreco(total)}`,
    '',
    `*Nome:* ${dadosForm.nome}`,
    `*Recebimento:* ${entregaSelecionada ? 'Entrega' : 'Retirada no ateliê'}`
  );
  if (entregaSelecionada) linhas.push(`*Endereço:* ${dadosForm.endereco}`);
  linhas.push(`*Pagamento:* ${dadosForm.pagamento}`);
  if (dadosForm.observacoes) linhas.push(`*Observações:* ${dadosForm.observacoes}`);

  return linhas.join('\n');
}

function enviarPedido(evento) {
  evento.preventDefault();
  const form = evento.target;
  const dadosForm = {
    tipo: tipoSelecionado(),
    nome: form.nome.value.trim(),
    endereco: form.endereco.value.trim(),
    pagamento: form.pagamento.value,
    observacoes: form.observacoes.value.trim(),
  };

  const nomeOk = dadosForm.nome !== '';
  const enderecoOk = dadosForm.tipo !== 'entrega' || dadosForm.endereco !== '';
  mostrarErro('nome', !nomeOk);
  mostrarErro('endereco', !enderecoOk);

  if (!nomeOk) return form.nome.focus();
  if (!enderecoOk) return form.endereco.focus();
  if (itensDoPedido().length === 0) return;

  window.open(linkWhatsApp(montarMensagem(dadosForm)), '_blank', 'noopener');
  finalizarPedido();
}

// Depois de enviar, esvazia a sacola e limpa o formulário para o próximo pedido
function finalizarPedido() {
  pedido = [];
  salvarPedido();
  atualizarContador();
  document.getElementById('form-pedido').reset();
  atualizarCampoEndereco();

  const aviso = document.getElementById('confirmacao');
  aviso.textContent = 'Pedido enviado para o WhatsApp. A sacola foi limpa para o próximo pedido.';
  aviso.hidden = false;
}

// ---------- Cardápio ----------
function cardProduto(item, indice) {
  const card = criar('article', 'card');
  card.setAttribute('data-reveal', '');
  card.style.setProperty('--delay', `${indice * 0.08}s`);

  const figura = criar('div', 'card-img');
  const img = document.createElement('img');
  img.src = item.imagem;
  img.alt = item.nome;
  img.loading = 'lazy';
  img.onerror = () => { img.src = '/images/placeholder.svg'; };
  figura.appendChild(img);
  if (item.selo) figura.appendChild(criar('span', 'selo-card', item.selo));

  const rodape = criar('div', 'card-rodape');
  const botao = criar('button', 'btn-add', 'Adicionar +');
  botao.type = 'button';
  botao.setAttribute('aria-label', `Adicionar ${item.nome} ao pedido`);
  botao.addEventListener('click', () => adicionarAoPedido(item, botao));
  rodape.append(criar('span', 'preco', formatarPreco(item.preco)), botao);

  card.append(figura, criar('h3', '', item.nome), criar('p', '', item.descricao), rodape);
  return card;
}

function renderFiltros() {
  const box = document.getElementById('filtros');
  box.innerHTML = '';
  ['Todos', ...dados.categorias].forEach((nome) => {
    const botao = criar('button', 'filtro', nome);
    botao.type = 'button';
    botao.dataset.filtro = nome;
    botao.addEventListener('click', () => {
      filtroAtual = nome;
      mostrarTodos = false;
      atualizarFiltros();
      renderGrade();
    });
    box.appendChild(botao);
  });
  atualizarFiltros();
}

function atualizarFiltros() {
  document.querySelectorAll('.filtro').forEach((botao) => {
    botao.setAttribute('aria-pressed', String(botao.dataset.filtro === filtroAtual));
  });
}

function listaFiltrada() {
  return dados.cardapio.filter(
    (item) => item.ativo && (filtroAtual === 'Todos' || item.categoria === filtroAtual)
  );
}

function atualizarStatus(visiveis, total) {
  const texto = visiveis === total
    ? `${total} ${total === 1 ? 'item' : 'itens'}`
    : `${visiveis} de ${total} itens`;
  preencher('status-grade', `Mostrando ${texto}${filtroAtual === 'Todos' ? '' : ` em ${filtroAtual}`}.`);
}

function atualizarBotaoMais(total) {
  const botao = document.getElementById('mostrar-mais');
  botao.hidden = total <= LIMITE_INICIAL;
  botao.textContent = mostrarTodos ? 'Mostrar menos' : `Mostrar todos (${total})`;
  botao.setAttribute('aria-expanded', String(mostrarTodos));
}

function renderGrade() {
  const grade = document.getElementById('grade');
  grade.innerHTML = '';
  const todos = listaFiltrada();
  const visiveis = mostrarTodos ? todos : todos.slice(0, LIMITE_INICIAL);
  visiveis.forEach((item, i) => grade.appendChild(cardProduto(item, i)));
  atualizarStatus(visiveis.length, todos.length);
  atualizarBotaoMais(todos.length);
  ativarAnimacoes();
}

// Expande adicionando só os cards restantes; recolhe removendo os excedentes
function alternarMostrarTodos() {
  mostrarTodos = !mostrarTodos;
  const grade = document.getElementById('grade');
  const todos = listaFiltrada();
  if (mostrarTodos) {
    todos.slice(LIMITE_INICIAL).forEach((item, i) =>
      grade.appendChild(cardProduto(item, i + LIMITE_INICIAL))
    );
  } else {
    while (grade.children.length > LIMITE_INICIAL) grade.lastElementChild.remove();
  }
  atualizarStatus(grade.children.length, todos.length);
  atualizarBotaoMais(todos.length);
  ativarAnimacoes();
}

// ---------- Outras seções ----------
function preencherHero(h) {
  preencher('hero-eyebrow', h.eyebrow);
  preencher('hero-titulo-texto', h.titulo);
  preencher('hero-destaque', h.destaque);
  preencher('hero-texto', h.texto);
  preencher('hero-btn1', h.botaoPrimario);
  preencher('hero-btn2', h.botaoSecundario);
  document.getElementById('hero-img').src = h.imagem;

  const selos = document.getElementById('hero-selos');
  selos.innerHTML = '';
  h.selos.forEach((texto) => selos.appendChild(criar('li', '', texto)));
}

function preencherFestas(f) {
  preencher('festas-titulo', f.titulo);
  preencher('festas-texto', f.texto);
  const blocos = document.getElementById('festas-blocos');
  blocos.innerHTML = '';
  f.blocos.forEach((bloco, i) => {
    const div = criar('div', 'bloco');
    div.setAttribute('data-reveal', '');
    div.style.setProperty('--delay', `${i * 0.1}s`);
    div.append(criar('h3', '', bloco.titulo), criar('p', '', bloco.texto));
    blocos.appendChild(div);
  });
}

function preencherEntrega(info) {
  const colunas = document.getElementById('entrega-colunas');
  colunas.innerHTML = '';
  const itens = [
    {
      titulo: 'Entrega',
      linhas: [`Taxa de ${formatarPreco(info.taxaEntrega)}`, `Entregamos em até ${info.distanciaMaxKm} km do ateliê.`],
    },
    {
      titulo: 'Retirada',
      linhas: ['Retirada no ateliê, sem taxa.', info.endereco],
    },
    {
      titulo: 'Pagamento',
      linhas: [info.pagamento],
    },
  ];
  itens.forEach((item, i) => {
    const col = criar('div', 'coluna');
    col.setAttribute('data-reveal', '');
    col.style.setProperty('--delay', `${i * 0.1}s`);
    col.appendChild(criar('h3', '', item.titulo));
    item.linhas.forEach((linha) => col.appendChild(criar('p', '', linha)));
    colunas.appendChild(col);
  });

  preencher('rodape-slogan', info.slogan);
  preencher('rodape-horario', info.horario);
  preencher('rodape-endereco', info.endereco);
}

// Marca todos os textos do site para entrar com fade ao rolar.
// Cards do cardápio já são animados quando criados.
function prepararTextos() {
  const seletor = [
    'main h1', 'main h1 span', 'main h1 em',
    'main h2', 'main h3', 'main p', 'main li',
    'main .eyebrow', 'main .btn', 'main .filtro',
    '.topo .logo', '.topo nav a', '.topo .btn-pedido',
    '.rodape .logo', '.rodape h2', '.rodape h3', '.rodape p',
  ].join(', ');

  let ordem = 0;
  document.querySelectorAll(seletor).forEach((el) => {
    if (el.closest('dialog') || el.closest('.card')) return;
    if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
    const folha = !el.children.length && el.textContent.trim() !== '';
    if (folha && ['H1', 'H2', 'H3', 'P', 'LI', 'SPAN', 'EM'].includes(el.tagName)) {
      el.setAttribute('data-split', '');
    }
    el.style.setProperty('--delay', `${(ordem % 6) * 0.08}s`);
    ordem++;
  });
}

// ---------- Eventos ----------
function ligarEventos() {
  document.getElementById('mostrar-mais').addEventListener('click', alternarMostrarTodos);
  const painel = document.getElementById('pedido');
  const form = document.getElementById('form-pedido');

  document.getElementById('abrir-pedido').addEventListener('click', () => {
    renderPedido();
    painel.showModal();
  });
  document.getElementById('fechar-pedido').addEventListener('click', () => painel.close());

  document.getElementById('limpar').addEventListener('click', () => {
    if (pedido.length && confirm('Remover todos os itens do pedido?')) {
      pedido = [];
      salvarPedido();
      atualizarContador();
      renderPedido();
    }
  });

  document.querySelectorAll('input[name="tipo"]').forEach((radio) =>
    radio.addEventListener('change', atualizarCampoEndereco)
  );
  form.addEventListener('submit', enviarPedido);
  form.elements.nome.addEventListener('input', () => mostrarErro('nome', false));
  form.elements.endereco.addEventListener('input', () => mostrarErro('endereco', false));
}

// ---------- Início ----------
async function iniciar() {
  const resposta = await fetch('/data/conteudo.json', { cache: 'no-store' });
  dados = await resposta.json();

  // Remove do pedido produtos que foram apagados ou desativados no admin
  pedido = pedido.filter((linha) => dados.cardapio.some((p) => p.id === linha.id && p.ativo));
  salvarPedido();

  preencherHero(dados.hero);
  renderFiltros();
  renderGrade();
  preencherFestas(dados.festas);
  preencherEntrega(dados.info);

  document.getElementById('whatsapp-flutuante').href = linkWhatsApp(MENSAGEM_PADRAO);
  atualizarContador();
  renderPedido();
  ligarEventos();
  prepararTextos();
  ativarAnimacoes();
}

iniciar().catch((erro) => {
  console.error('Não foi possível carregar o site:', erro);
});
