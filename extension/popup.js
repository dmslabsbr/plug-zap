const acao = document.querySelector('#acao');
const origem = document.querySelector('#origem');
const aviso = document.querySelector('#aviso');
const painel = document.querySelector('main');
const busca = document.querySelector('#busca');
const filtro = document.querySelector('#filtro');
const total = document.querySelector('#total');
const corpo = document.querySelector('tbody');
const vazio = document.querySelector('#vazio');
let conversas = [];

function informar(texto) {
  aviso.textContent = texto;
  aviso.hidden = !texto;
}

function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

function minimo(contador) {
  if (contador === '?') return 0;
  if (contador.endsWith('+')) return Number(contador.slice(0, -1)) + 1;
  return Number(contador);
}

function exibir() {
  const termo = normalizar(busca.value.trim());
  const resultado = conversas.filter(({ nome, etiquetas, contador }) => {
    if (filtro.value === 'pendentes' && contador === '0') return false;
    if (filtro.value === 'mais100' && minimo(contador) <= 100) return false;
    return [nome, ...etiquetas].some(valor => normalizar(valor).includes(termo));
  });

  const linhas = document.createDocumentFragment();
  let soma = 0;
  let aproximado = false;
  for (const { nome, etiquetas, contador } of resultado) {
    const linha = document.createElement('tr');
    const titulo = linha.insertCell();
    titulo.textContent = nome;
    if (etiquetas.length) {
      const legenda = document.createElement('small');
      legenda.textContent = etiquetas.join(' · ');
      titulo.append(legenda);
    }
    const valor = linha.insertCell();
    valor.textContent = /^\d+$/.test(contador) ? Number(contador).toLocaleString('pt-BR') : contador;
    if (contador !== '0') valor.className = 'pendente';
    if (contador === '?') valor.title = 'Conversa marcada como não lida sem quantidade visível';
    soma += minimo(contador);
    if (!/^\d+$/.test(contador)) aproximado = true;
    linhas.append(linha);
  }
  corpo.replaceChildren(linhas);
  document.querySelector('.lista').scrollTop = 0;
  vazio.hidden = resultado.length > 0;
  total.textContent = resultado.length + (resultado.length === 1 ? ' conversa' : ' conversas')
    + ' · ' + (aproximado ? 'pelo menos ' : '') + soma.toLocaleString('pt-BR')
    + (soma === 1 ? ' não lida' : ' não lidas');
}

async function abaAtiva() {
  const [aba] = await chrome.tabs.query({ active: true, currentWindow: true });
  return aba?.url?.startsWith('https://web.whatsapp.com/') ? aba : null;
}

async function atualizar() {
  acao.disabled = true;
  painel.hidden = true;
  conversas = [];
  corpo.replaceChildren();
  try {
    const aba = await abaAtiva();
    if (!aba) {
      await chrome.tabs.create({ url: 'https://web.whatsapp.com/' });
      return;
    }
    acao.textContent = 'Lendo…';
    informar('Lendo a lista. Mantenha o painel aberto até terminar.');
    const [execucao] = await chrome.scripting.executeScript({
      target: { tabId: aba.id }, func: lerConversas
    });
    const dados = execucao?.result;
    if (!dados?.conversas) {
      informar(dados?.erro || 'Deixe o WhatsApp Web aberto e tente novamente.');
      return;
    }
    conversas = dados.conversas;
    origem.textContent = dados.origem;
    informar(dados.parcial ? 'Leitura parcial. Atualize para tentar incluir os trechos que faltam.' : '');
    painel.hidden = false;
    exibir();
  } catch {
    informar('Não foi possível ler a aba. Abra o WhatsApp Web e tente novamente.');
  } finally {
    acao.disabled = false;
    acao.textContent = 'Atualizar';
  }
}

busca.addEventListener('input', exibir);
filtro.addEventListener('change', exibir);
acao.addEventListener('click', atualizar);
abaAtiva().then(aba => {
  if (!aba) {
    acao.textContent = 'Abrir WhatsApp';
    informar('Depois de abrir o WhatsApp Web, clique no ícone do Plug Zap.');
  }
});
