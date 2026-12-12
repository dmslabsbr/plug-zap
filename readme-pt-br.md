# <img src="extension/icons/plug-zap-48.png" width="36" alt=""> Plug Zap

[English](readme.md) · Português (Brasil)

O Plug Zap é uma extensão independente do Chrome para localizar, abrir e limpar conversas selecionadas no [WhatsApp Web](https://web.whatsapp.com/). A tabela permite pesquisar conversas e mostra os nomes, as etiquetas visíveis e os contadores de não lidas. Você pode usá-la com contas pessoais e do WhatsApp Business.

A extensão roda localmente com Manifest V3, HTML, CSS e JavaScript. Dispensa compilação, dependências externas, servidor e serviços de IA.

## Instalação no Chrome

1. Abra `chrome://extensions/` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e selecione a [pasta extension](extension/) que contém o arquivo `manifest.json`.
3. Abra o WhatsApp Web e entre na sua conta, se necessário.
4. Para deixar o ícone na barra do Chrome, abra o menu **Extensões** e clique no alfinete ao lado de **Plug Zap**.

Se já usa uma versão local, recarregue o Plug Zap em `chrome://extensions/` depois de atualizar os arquivos.

## Como encontrar conversas com mensagens não lidas

Os controles da extensão estão em português do Brasil.

1. No WhatsApp Web, escolha a lista que deseja consultar, como **Tudo**, **Grupos** ou **Arquivadas**.
2. Abra o **Plug Zap** no menu de extensões do Chrome e clique em **Listar conversas**. Mantenha o painel aberto enquanto a extensão percorre a lista. Ao terminar, ela restaura a posição original da rolagem.
3. Pesquise pelo nome da conversa ou pela etiqueta. A busca ignora acentos e diferenças entre maiúsculas e minúsculas. Os totais acompanham os filtros aplicados.

| Filtro | Conversas exibidas |
| --- | --- |
| **Todas** | Todas as conversas da lista consultada |
| **Não lidas** | Conversas com mensagens não lidas ou marcadas como não lidas |
| **Mais de 100** | Conversas com pelo menos 101 mensagens não lidas |

Para encontrar grupos movimentados, selecione **Grupos** no WhatsApp Web antes da leitura e escolha **Mais de 100** no Plug Zap. Para consultar as conversas arquivadas, abra **Arquivadas** e faça uma nova leitura.

## Tipo de conversa

A tag sob o nome aparece ao lado das etiquetas do WhatsApp Business. Para identificar o tipo em **Tudo**, **Não lidas** e **Favoritas**, o Plug Zap consulta temporariamente os filtros **Grupos** e **Canais**, quando disponíveis, e volta ao filtro original. A listagem não abre conversas nem aciona comandos de marcar como lida ou não lida.

- **Grupo** ou **Canal** indica uma correspondência com a lista correspondente do WhatsApp.
- **Individual** é uma inferência por exclusão após a consulta completa dos filtros disponíveis. Mudanças na lista durante a consulta podem afetar a classificação.
- **A confirmar** indica que faltam dados confiáveis, por exemplo em **Arquivadas**, listas personalizadas, nomes repetidos ou filtros incompletos.

Para limitar uma limpeza a grupos, escolha **Grupos** no próprio WhatsApp antes de listar. Confira os nomes antes de confirmar.

## Como interpretar os resultados

O Plug Zap busca o número exato de mensagens não lidas no texto de acessibilidade da página em português ou inglês. Se o WhatsApp exibir **999+** e fornecer o número exato nesse texto, a tabela mostrará esse valor. Se apenas **999+** estiver disponível, o total incluirá pelo menos 1.000 mensagens. O símbolo **?** indica uma conversa marcada como não lida sem quantidade visível. Nos dois casos, **pelo menos** indica que o total é um valor mínimo.

A leitura de cada lista tem limite de 45 segundos. O aviso **Leitura parcial** aparece quando a extensão para antes de chegar ao fim ou detecta uma lacuna. Aguarde a lista se estabilizar e clique em **Atualizar**. Mudanças na interface do WhatsApp Web também podem afetar a leitura.

## Como abrir ou limpar conversas

Clique no **nome** para abrir a conversa na aba do WhatsApp. Isso pode marcar mensagens como lidas. Para selecionar sem abrir, use a **caixa de seleção** ao lado do nome.

1. Marque uma ou mais conversas. A caixa no cabeçalho seleciona todas as conversas disponíveis no filtro atual. Alterar a busca, mudar o filtro ou atualizar a lista desfaz a seleção.
2. Clique em **Limpar conversas** e confira os nomes. Escolha **Cancelar** para voltar ou **Confirmar limpeza** para prosseguir.
3. Mantenha o painel aberto até o fim e confira o resultado. A extensão processa uma conversa por vez e atualiza a lista.

**A limpeza pode ser irreversível.** Ela apaga também mensagens já lidas, preserva as favoritas e mantém você nos grupos. O filtro de não lidas seleciona conversas inteiras. A extensão não oferece uma opção de desfazer.

A limpeza fica bloqueada para nomes repetidos na lista e para leituras parciais. O Plug Zap interrompe o lote se detectar uma mudança de posição, se o nome divergir na confirmação, se não conseguir verificar **Manter mensagens favoritas** ou se faltar a confirmação do WhatsApp. As limpezas já concluídas permanecem válidas. Se houver interrupção, confira a última conversa no WhatsApp antes de tentar de novo.

## Permissões e privacidade

O Chrome concede acesso temporário à aba ativa por meio de `activeTab`. O Plug Zap usa `scripting` para consultar a interface de `web.whatsapp.com` e executar as ações solicitadas. A leitura da lista mantém as conversas fechadas. O painel mantém os resultados na memória até ser fechado. Consulte a [política de privacidade](privacy.md#português-brasil).

Projeto independente, sem vínculo com o WhatsApp ou a Meta. Os controles dependem da interface do WhatsApp Web em português ou inglês e podem mudar. Teste a limpeza com uma conversa descartável antes de usar em lote.
