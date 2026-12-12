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

const todas = document.querySelector('#todas');
const selecao = document.querySelector('#selecao');
const limpar = document.querySelector('#limpar');
const dialogo = document.querySelector('dialog');
const nomes = document.querySelector('#nomes');
const selecionadas = new Set();
const disponiveis = new Map();
let lote = [];
let leitura = null;
let ocupada = false;

function atualizarSelecao() {
  const quantidade = selecionadas.size;
  todas.disabled = disponiveis.size === 0;
  todas.checked = quantidade > 0 && quantidade === disponiveis.size;
  todas.indeterminate = quantidade > 0 && quantidade < disponiveis.size;
  limpar.disabled = quantidade === 0;
  selecao.textContent = quantidade === 1 ? '1 selecionada' : quantidade + ' selecionadas';
  if (leitura?.parcial) selecao.textContent = 'Leitura incompleta';
}

const tipos = { grupo: 'Grupo', individual: 'Individual', canal: 'Canal', incerto: 'A confirmar' };

function preencherLinha(linha, conversa) {
  const caixa = document.createElement('input');
  caixa.type = 'checkbox';
  caixa.setAttribute('aria-label', 'Selecionar ' + conversa.nome);
  caixa.disabled = leitura.parcial || conversa.repetida;
  if (!caixa.disabled) disponiveis.set(caixa, conversa);
  if (conversa.repetida) caixa.title = 'Nome repetido. Limpeza indisponível.';
  caixa.addEventListener('change', () => {
    if (caixa.checked) selecionadas.add(conversa);
    else selecionadas.delete(conversa);
    atualizarSelecao();
  });
  linha.insertCell().append(caixa);

  const abrir = document.createElement('button');
  abrir.className = 'abrir';
  abrir.textContent = conversa.nome;
  abrir.title = 'Abrir conversa no WhatsApp';
  abrir.addEventListener('click', () => abrirConversa(conversa));
  const legenda = document.createElement('small');
  const tag = document.createElement('span');
  tag.className = 'tipo ' + conversa.tipo;
  tag.textContent = tipos[conversa.tipo];
  if (conversa.tipo === 'incerto') tag.title = 'Tipo não identificado pela lista do WhatsApp.';
  legenda.append(tag);
  if (conversa.etiquetas.length) legenda.append(' ', conversa.etiquetas.join(' · '));
  abrir.append(legenda);
  linha.insertCell().append(abrir);
}

function bloquear(valor) {
  ocupada = valor;
  painel.inert = valor;
  acao.disabled = valor;
}

async function executar(operacao, conversa) {
  const aba = await abaAtiva();
  if (!aba || aba.id !== leitura.abaId) throw Error('Volte à aba original e atualize a lista.');
  const target = { tabId: aba.id };
  if (leitura.documento) target.documentIds = [leitura.documento];
  const [resposta] = await chrome.scripting.executeScript({
    target, func: executarNaLista, args: [operacao, conversa]
  });
  if (!resposta?.result || resposta.result.erro) {
    throw Error(resposta?.result?.erro || 'Confira o resultado no WhatsApp.');
  }
  return resposta.result;
}

async function abrirConversa(conversa) {
  if (ocupada) return;
  bloquear(true);
  informar('Abrindo ' + conversa.nome + '…');
  try {
    const resposta = await executar('abrir', conversa);
    if (resposta.aberta) window.close();
  } catch (erro) {
    informar(erro.message);
  } finally {
    bloquear(false);
  }
}

function revisar() {
  if (ocupada || !selecionadas.size || leitura.parcial) return;
  // Começar pelo fim preserva as posições se o filtro remover uma linha limpa.
  lote = [...selecionadas].sort((a, b) => b.posicao - a.posicao);
  nomes.replaceChildren();
  for (const conversa of lote) {
    const item = document.createElement('li');
    item.textContent = conversa.nome;
    nomes.append(item);
  }
  document.querySelector('#pergunta').textContent = lote.length === 1
    ? 'Limpar esta conversa?' : 'Limpar ' + lote.length + ' conversas?';
  dialogo.showModal();
}

async function confirmarLimpeza() {
  if (ocupada || !dialogo.open || !lote.length) return;
  const confirmadas = lote;
  dialogo.close();
  bloquear(true);
  let concluidas = 0;
  let mensagem = '';
  try {
    for (const conversa of confirmadas) {
      informar('Mantenha o painel aberto. Limpando ' + (concluidas + 1) + ' de ' + confirmadas.length + ' · ' + conversa.nome);
      const resposta = await executar('limpar', conversa);
      if (!resposta.limpa) throw Error('Confira o resultado no WhatsApp.');
      concluidas++;
    }
    mensagem = concluidas === 1 ? 'Conversa limpa.' : concluidas + ' conversas limpas.';
    mensagem += ' Mensagens favoritas mantidas.';
  } catch (erro) {
    mensagem = 'Limpezas confirmadas pelo WhatsApp: ' + concluidas + ' de ' + confirmadas.length +
      '. Interrompido em ' + confirmadas[concluidas].nome + '. ' + erro.message;
  } finally {
    selecionadas.clear();
    bloquear(false);
  }
  await atualizar(mensagem);
}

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
  selecionadas.clear();
  disponiveis.clear();
  for (const conversa of resultado) {
    const { contador } = conversa;
    const linha = document.createElement('tr');
    preencherLinha(linha, conversa);
    const valor = linha.insertCell();
    valor.textContent = /^\d+$/.test(contador) ? Number(contador).toLocaleString('pt-BR') : contador;
    if (contador !== '0') valor.className = 'pendente';
    if (contador === '?') valor.title = 'Conversa marcada como não lida sem quantidade visível';
    soma += minimo(contador);
    if (!/^\d+$/.test(contador)) aproximado = true;
    linhas.append(linha);
  }
  corpo.replaceChildren(linhas);
  atualizarSelecao();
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

async function atualizar(resumo = '') {
  if (ocupada) return;
  bloquear(true);
  leitura = null;
  selecionadas.clear();
  const status = texto => informar([resumo, texto].filter(Boolean).join(' '));
  painel.hidden = true;
  conversas = [];
  corpo.replaceChildren();
  try {
    const aba = await abaAtiva();
    if (!aba) {
      await chrome.tabs.create({ url: 'https://web.whatsapp.com/' });
      return;
    }
    acao.textContent = 'Listando…';
    status('Listando conversas e conferindo os filtros do WhatsApp. Mantenha o painel aberto até terminar.');
    const [execucao] = await chrome.scripting.executeScript({
      target: { tabId: aba.id }, func: executarNaLista, args: ['ler']
    });
    const dados = execucao?.result;
    if (!dados?.conversas) {
      status(dados?.erro || 'Deixe o WhatsApp Web aberto e tente novamente.');
      return;
    }
    leitura = { abaId: aba.id, documento: execucao.documentId, parcial: dados.parcial };
    conversas = dados.conversas;
    const quantidades = new Map();
    for (const conversa of conversas) {
      const chave = normalizar(conversa.nome);
      quantidades.set(chave, (quantidades.get(chave) || 0) + 1);
    }
    for (const conversa of conversas) {
      conversa.repetida = quantidades.get(normalizar(conversa.nome)) > 1;
      if (conversa.repetida) conversa.tipo = 'incerto';
    }
    origem.textContent = dados.origem;
    status(dados.parcial ? 'Leitura parcial. Atualize para tentar incluir os trechos que faltam.' : '');
    painel.hidden = false;
    exibir();
  } catch {
    status('Não foi possível ler a aba. Abra o WhatsApp Web e tente novamente.');
  } finally {
    bloquear(false);
    acao.textContent = 'Atualizar';
  }
}

busca.addEventListener('input', exibir);
filtro.addEventListener('change', exibir);
acao.addEventListener('click', () => atualizar());
todas.addEventListener('change', () => {
  const marcar = todas.checked;
  selecionadas.clear();
  for (const [caixa, conversa] of disponiveis) {
    caixa.checked = marcar;
    if (marcar) selecionadas.add(conversa);
  }
  atualizarSelecao();
});
limpar.addEventListener('click', revisar);
dialogo.addEventListener('close', () => { lote = []; });
document.querySelector('#cancelar').addEventListener('click', () => dialogo.close());
document.querySelector('#confirmar').addEventListener('click', confirmarLimpeza);
abaAtiva().then(aba => {
  if (!aba) {
    acao.textContent = 'Abrir WhatsApp';
    informar('Depois de abrir o WhatsApp Web, clique no ícone do Plug Zap.');
  }
});
