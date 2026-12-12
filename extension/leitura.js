// O Chrome executa esta função isoladamente na aba autorizada pelo usuário.
async function lerConversas() {
  if (location.origin !== 'https://web.whatsapp.com') {
    return { erro: 'Abra o WhatsApp Web para ler as conversas.' };
  }

  const lateral = document.querySelector('#pane-side');
  const grade = lateral?.querySelector('[role="grid"]');
  const arquivo = [...document.querySelectorAll('h1, h2, [role="heading"]')]
    .some(h => h.offsetWidth && /^(arquivadas|archived)$/i.test(h.innerText.trim()));
  const seletor = arquivo ? '[role="listitem"]' : '[role="row"]';
  const primeiro = arquivo
    ? [...document.querySelectorAll(seletor)].find(el =>
        el.offsetWidth && !el.closest('#main') && el.querySelector('[role="gridcell"] [title]'))
    : grade?.querySelector(seletor);

  if (!primeiro) {
    return { erro: 'Nenhuma conversa visível. Confira a conexão, feche a busca e escolha uma lista com conversas.' };
  }

  const lista = arquivo ? primeiro.parentElement : grade;
  let painel = lista;
  while (painel && painel !== document.body) {
    if (painel === lateral || /^(auto|scroll)$/.test(getComputedStyle(painel).overflowY)) break;
    painel = painel.parentElement;
  }
  // Uma lista de arquivadas curta pode caber toda na tela.
  if (!painel || painel === document.body) painel = lista;
  if (!painel.clientHeight) return { erro: 'Deixe a lista de conversas visível e tente de novo.' };

  function lerContador(linha, cabecalho) {
    const padrao = /^([\d.,\u00a0\u202f ]+\+?)\s+(?:mensage(?:m|ns) não lidas?|unread messages?)\b/i;
    const textos = [cabecalho.innerText.trim(), linha.getAttribute('aria-label') || ''];
    for (const el of linha.querySelectorAll('[aria-label]')) {
      const rotulo = el.getAttribute('aria-label');
      if (/não lid[ao]|unread/i.test(rotulo)) textos.push(rotulo);
    }
    for (const texto of textos) {
      const correspondencia = texto.match(padrao);
      if (correspondencia) return correspondencia[1].replace(/[^\d+]/g, '');
    }
    for (const celula of linha.querySelectorAll('[role="gridcell"]')) {
      if (celula.contains(cabecalho) || cabecalho.contains(celula)) continue;
      const selo = celula.innerText.trim();
      if (/^\d+(?:[.,]\d{3})*\+?$/.test(selo)) return selo.replace(/[.,]/g, '');
    }
    return textos.some(t => /^(?:não lid[ao]|unread|mensagens? não lidas?|marcada como não lida)/i.test(t)) ? '?' : '0';
  }

  const coletadas = new Map();
  const estilo = getComputedStyle(lista);
  const inicio = parseFloat(estilo.paddingTop) + lista.clientTop;
  // Em uma lista sem rolagem própria, o conteúdo de uma célula pode
  // ultrapassar a altura da linha sem criar outra conversa.
  const alturaUtil = () => {
    const altura = lista === painel ? lista.scrollHeight : lista.clientHeight;
    return altura - parseFloat(estilo.paddingBottom);
  };
  function coletarTela() {
    if (!lista.isConnected || !painel.isConnected) throw Error('A lista mudou. Faça uma nova leitura.');
    const topoLista = lista.getBoundingClientRect().top;
    let linhasVisiveis = 0;
    for (const linha of lista.querySelectorAll(seletor)) {
      const caixa = linha.getBoundingClientRect();
      if (!caixa.height) continue;
      // Algumas comunidades também aninham o selo dentro da célula de título.
      const cabecalho = linha.querySelector('[role="gridcell"] [role="gridcell"] [title]')
        ?.closest('[role="gridcell"]') || linha.querySelector('[role="gridcell"]');
      const nome = cabecalho?.querySelector('[title]')?.title?.trim();
      if (!nome) throw Error('O WhatsApp mudou o formato de uma linha. Tente novamente na lista principal.');

      // A posição na grade distingue inclusive conversas de mesmo nome.
      const posicao = Math.round(caixa.top - topoLista + lista.scrollTop);
      const existente = coletadas.get(posicao);
      if (existente && existente.nome !== nome) throw Error('A ordem das conversas mudou. Atualize a lista.');
      const etiquetas = [...linha.querySelectorAll('[role="group"] [title]')]
        .map(el => el.title.trim()).filter(Boolean);
      coletadas.set(posicao, {
        nome, etiquetas, contador: lerContador(linha, cabecalho),
        altura: Math.round(caixa.height)
      });
      linhasVisiveis++;
    }
    if (!linhasVisiveis) throw Error('A lista está carregando. Tente outra vez.');
  }

  const inicial = painel.scrollTop;
  const aguardar = ms => new Promise(resolve => setTimeout(resolve, ms));
  const mover = posicao => painel.scrollTo({ top: posicao, behavior: 'instant' });
  try {
    mover(0);
    await aguardar(180);
    const limite = Date.now() + 45000;
    let fim = false;
    while (Date.now() < limite) {
      coletarTela();
      const posicao = painel.scrollTop;
      if (posicao + painel.clientHeight >= painel.scrollHeight - 1) {
        await aguardar(240);
        coletarTela();
        if (painel.scrollTop + painel.clientHeight >= painel.scrollHeight - 1) {
          fim = true;
          break;
        }
      }
      mover(posicao + Math.floor(painel.clientHeight * 0.75));
      await aguardar(150);
      if (painel.scrollTop <= posicao) break;
    }
    const linhas = [...coletadas.entries()].sort(([a], [b]) => a - b);
    const lacuna = linhas.some(([y], i) => {
      if (i === 0) return y > inicio + 2;
      const [anterior, item] = linhas[i - 1];
      return Math.abs(y - anterior - item.altura) > 2;
    });
    const [ultima, item] = linhas.at(-1);
    const parcial = !fim || lacuna || ultima + item.altura < alturaUtil() - 2;
    return {
      origem: arquivo ? 'Arquivadas' : 'Lista atual',
      parcial,
      conversas: linhas.map(([, dados]) => dados)
    };
  } catch (erro) {
    return { erro: erro.message };
  } finally {
    if (painel.isConnected) mover(inicial);
  }
}
