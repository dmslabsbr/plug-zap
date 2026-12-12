// O Chrome executa esta função isoladamente na aba autorizada pelo usuário.
async function executarNaLista(operacao, destino) {
  if (location.origin !== 'https://web.whatsapp.com') {
    return { erro: 'Abra o WhatsApp Web para ler as conversas.' };
  }

  const lateral = document.querySelector('#pane-side');
  const grade = lateral?.querySelector('[role="grid"]');
  const arquivo = [...document.querySelectorAll('h1, h2, [role="heading"]')]
    .some(h => h.offsetWidth && /^(arquivadas|archived)$/i.test(h.innerText.trim()));
  // Consulte apenas os filtros nativos, sem abrir chats ou examinar as mensagens.
  // A grade pode ser recriada após cada troca. A última coleta usa a lista original.
  async function listarComTipos() {
    const filtros = () => document.querySelector(
      '[role="group"][aria-label="Filtros de conversas"], [role="group"][aria-label="Chat filters"]'
    );
    const botoes = () => [...(filtros()?.querySelectorAll('button[aria-pressed]') || [])]
      .filter(b => b.getClientRects().length && b.innerText.trim());
    const rotulo = b => (b?.querySelector('[title]')?.title || b?.innerText || '')
      .replace(/\s+[\d.,]+\+?$/, '').trim().toLowerCase();
    const ativo = () => rotulo(botoes().find(b => b.getAttribute('aria-pressed') === 'true'));
    const original = ativo();
    const grupos = /^(grupos|groups)$/;
    const canais = /^(canais|channels)$/;
    const buscar = re => botoes().find(b => re.test(rotulo(b)));
    const padrao = /^(tudo|all|favoritas|favorites|favourites|não lidas|unread)$/;
    const podeComparar = !arquivo && grade && padrao.test(original) && buscar(grupos);
    const posicao = lateral?.scrollTop;
    const indice = new Map();
    let completa = false;

    async function trocar(botao) {
      const nome = rotulo(botao);
      if (!nome) throw Error('Filtro indisponível.');
      botao.click();
      await aguardar(300);
      await esperar(() => ativo() === nome, 'O filtro não foi aplicado.', 2000);
      await aguardar(120);
    }

    async function indexar(botao, tipo) {
      const nome = rotulo(botao);
      await trocar(botao);
      const vazia = () => [...document.querySelectorAll('#pane-side h2, #pane-side [role="heading"]')]
        .some(h => h.offsetWidth && /^(nenhum grupo|nenhum canal|no groups|no channels)$/i.test(h.innerText.trim()));
      if (vazia()) return true;
      const dados = await executarNaLista('indice');
      if (ativo() !== nome || !dados.conversas) return false;
      for (const item of dados.conversas) {
        indice.set(item.nome, indice.has(item.nome) ? 'incerto' : tipo);
      }
      return !dados.parcial;
    }

    if (podeComparar) {
      try {
        completa = await indexar(buscar(grupos), 'grupo');
        const botaoCanais = buscar(canais);
        if (botaoCanais && grupos.test(ativo())) {
          const todosCanais = await indexar(botaoCanais, 'canal');
          completa = completa && todosCanais;
        }
      } catch {
        completa = false;
      } finally {
        try {
          if (ativo() !== original) await trocar(botoes().find(b => rotulo(b) === original));
          const painelOriginal = document.querySelector('#pane-side');
          painelOriginal?.scrollTo({ top: posicao, behavior: 'instant' });
          await aguardar(160);
        } catch {
          return { erro: 'Volte ao filtro original no WhatsApp e atualize a lista.' };
        }
      }
    }

    const dados = await executarNaLista('coletar');
    if (!dados.conversas) return dados;
    if (!arquivo && original !== ativo()) return { erro: 'O filtro mudou. Atualize a lista.' };
    for (const item of dados.conversas) {
      if (arquivo) item.tipo = 'incerto';
      else if (grupos.test(original)) item.tipo = 'grupo';
      else if (canais.test(original)) item.tipo = 'canal';
      else item.tipo = indice.get(item.nome) || (completa && !dados.parcial ? 'individual' : 'incerto');
    }
    return dados;
  }

  const aguardar = ms => new Promise(resolve => setTimeout(resolve, ms));
  if (operacao === 'ler') return listarComTipos();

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

  function identificar(linha) {
    // Algumas comunidades também aninham o selo na célula de título.
    const cabecalho = linha.querySelector('[role="gridcell"] [role="gridcell"] [title]')
      ?.closest('[role="gridcell"]') || linha.querySelector('[role="gridcell"]');
    const titulo = cabecalho?.querySelector('[title]');
    const nome = titulo?.title?.trim();
    const y = linha.getBoundingClientRect().top - lista.getBoundingClientRect().top;
    return { linha, cabecalho, titulo, nome, posicao: Math.round(y + lista.scrollTop) };
  }

  async function esperar(ler, falha, limite = 4000) {
    const fim = Date.now() + limite;
    do {
      const resultado = ler();
      if (resultado) return resultado;
      await aguardar(90);
    } while (Date.now() < fim);
    throw Error(falha);
  }

  function visiveis(raiz, seletor) {
    return [...raiz.querySelectorAll(seletor)].filter(el =>
      el.isConnected && el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
  }

  function unico(raiz, seletor, padrao) {
    const opcoes = visiveis(raiz, seletor).filter(el =>
      padrao.test((el.getAttribute('aria-label') || el.innerText || '').trim()));
    return opcoes.length === 1 ? opcoes[0] : null;
  }

  // O WhatsApp pode desenhar emojis como imagens no título da confirmação.
  function textoComEmojis(el) {
    const copia = el.cloneNode(true);
    for (const img of copia.querySelectorAll('img')) img.replaceWith(img.alt);
    return copia.textContent.normalize('NFC').replace(/\s+/g, ' ').trim();
  }

  function mesmoNome(texto) {
    return texto === destino.nome.normalize('NFC').replace(/\s+/g, ' ').trim();
  }

  function localizar() {
    if (!lista.isConnected || !painel.isConnected) return null;
    const candidatas = visiveis(lista, seletor).map(identificar)
      .filter(item => item.nome === destino.nome);
    if (operacao === 'limpar' && candidatas.length !== 1) return null;
    return candidatas.find(item => Math.abs(item.posicao - destino.posicao) <= 2);
  }

  async function encontrarConversa() {
    if (destino.arquivo !== arquivo || !Number.isFinite(destino.posicao)) {
      throw Error('A lista mudou. Clique em Atualizar.');
    }
    const deslocamento = lista === painel ? 0 :
      lista.getBoundingClientRect().top - painel.getBoundingClientRect().top + painel.scrollTop;
    mover(Math.max(0, destino.posicao + deslocamento - painel.clientHeight / 2));
    await aguardar(180);
    return esperar(localizar, 'A conversa mudou de posição. Atualize e selecione novamente.');
  }

  function enviarMouse(el, tipo, botao = 0) {
    const caixa = el.getBoundingClientRect();
    el.dispatchEvent(new MouseEvent(tipo, {
      bubbles: true, cancelable: true, view: window, button: botao,
      clientX: caixa.left + caixa.width / 2, clientY: caixa.top + caixa.height / 2
    }));
  }

  async function abrir(item) {
    enviarMouse(item.titulo, 'mousedown');
    enviarMouse(item.titulo, 'mouseup');
    item.titulo.click();
    await esperar(() => {
      const cabecalho = document.querySelector('#main header');
      if (!cabecalho) return false;
      if ([...cabecalho.querySelectorAll('[title]')].some(el => el.title === destino.nome)) return true;
      return [...cabecalho.querySelectorAll('span, [dir="auto"]')].some(el => mesmoNome(textoComEmojis(el)));
    }, 'Confira no WhatsApp se a conversa abriu.', 6500);
    return { aberta: true };
  }

  const nomeLimpar = /^(Limpar conversa|Clear chat)$/i;
  const nomeManter = /^(Manter mensagens favoritas|Keep starred messages)$/i;
  const dialogos = () => visiveis(document, '[role="alertdialog"], [role="dialog"]');
  function conferirDialogo(dialogo) {
    const titulo = dialogo.querySelector('h1, h2, [role="heading"]');
    if (!titulo || !dialogo.isConnected || dialogos().length !== 1) return false;
    const pergunta = textoComEmojis(titulo);
    const trecho = pergunta.match(/^(?:Deseja limpar a conversa|Clear chat with|Clear chat|Clear) ["“](.+)["”]\?$/i);
    return trecho && mesmoNome(trecho[1].trim());
  }

  function avisoDeSucesso() {
    // Considere apenas avisos da interface, fora do histórico e da lista.
    return [...document.querySelectorAll('span, div')].some(el =>
      el.childElementCount === 0 && /^(Conversa limpa|Chat cleared)\.?$/i.test(el.textContent.trim()) &&
      !el.closest('#main, #pane-side, [role="listitem"], [role="alertdialog"]') &&
      el.getClientRects().length > 0);
  }

  async function limpar(item) {
    if (dialogos().length || visiveis(document, '[role="menuitem"]').length) {
      throw Error('Feche o menu ou diálogo do WhatsApp e tente novamente.');
    }
    await esperar(() => !avisoDeSucesso(), 'Aguarde o aviso anterior desaparecer.', 10000);
    if (localizar()?.linha !== item.linha) throw Error('A lista mudou. Atualize antes de limpar.');
    enviarMouse(item.titulo, 'contextmenu', 2);
    const menu = await esperar(() => unico(document, '[role="menuitem"]', nomeLimpar),
      'O comando Limpar conversa está indisponível.');
    menu.click();
    const dialogo = await esperar(() => dialogos().find(d => d.getAttribute('role') === 'alertdialog'),
      'Confira a janela de confirmação no WhatsApp.');
    let enviado = false;
    try {
      if (!conferirDialogo(dialogo)) throw Error('O título da confirmação não corresponde à conversa.');
      const manter = unico(dialogo, '[role="switch"], [role="checkbox"]', nomeManter);
      if (!manter || manter.disabled) throw Error('Não encontrei a opção de manter favoritas.');
      if (manter.getAttribute('aria-checked') === 'false') manter.click();
      const marcada = () => manter.isConnected && manter.getAttribute('aria-checked') === 'true';
      await esperar(marcada, 'Não consegui confirmar a preservação das favoritas.');
      const confirmar = unico(dialogo, 'button, [role="button"]', nomeLimpar);
      if (!confirmar || confirmar.disabled || confirmar.getAttribute('aria-disabled') === 'true' ||
          !conferirDialogo(dialogo) || !marcada() || !localizar()) {
        throw Error('A conversa ou a confirmação mudou. A limpeza foi interrompida.');
      }
      enviado = true;
      confirmar.click();
      await esperar(avisoDeSucesso, 'Confira o resultado no WhatsApp antes de tentar novamente.', 15000);
      await esperar(() => !dialogo.isConnected || !dialogo.getClientRects().length,
        'O WhatsApp ainda está processando a limpeza.');
      return { limpa: true };
    } finally {
      if (!enviado) unico(dialogo, 'button, [role="button"]', /^(Cancelar|Cancel)$/i)?.click();
    }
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
    let linhasVisiveis = 0;
    for (const linha of lista.querySelectorAll(seletor)) {
      const caixa = linha.getBoundingClientRect();
      if (!caixa.height) continue;
      const { cabecalho, nome, posicao } = identificar(linha);
      if (!nome) throw Error('O WhatsApp mudou o formato de uma linha. Tente novamente na lista principal.');

      // A posição na grade distingue inclusive conversas de mesmo nome.
      const existente = coletadas.get(posicao);
      if (existente && existente.nome !== nome) throw Error('A ordem das conversas mudou. Atualize a lista.');
      if (operacao === 'indice') {
        coletadas.set(posicao, { nome, altura: Math.round(caixa.height) });
        linhasVisiveis++;
        continue;
      }
      const etiquetas = [...linha.querySelectorAll('[role="group"] [title]')]
        .map(el => el.title.trim()).filter(Boolean);
      coletadas.set(posicao, {
        nome, etiquetas, contador: lerContador(linha, cabecalho),
        posicao, arquivo, altura: Math.round(caixa.height)
      });
      linhasVisiveis++;
    }
    if (!linhasVisiveis) throw Error('A lista está carregando. Tente outra vez.');
  }

  const inicial = painel.scrollTop;
  const mover = posicao => painel.scrollTo({ top: posicao, behavior: 'instant' });
  try {
    if (operacao === 'abrir') return await abrir(await encontrarConversa());
    if (operacao === 'limpar') return await limpar(await encontrarConversa());
    if (!['coletar', 'indice'].includes(operacao)) throw Error('Operação inválida.');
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
    if (operacao !== 'abrir' && painel.isConnected) mover(inicial);
  }
}
