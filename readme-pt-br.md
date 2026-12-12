# Plug Zap

[English](readme.md) · Português (Brasil)

O Plug Zap é uma extensão do Chrome para consultar as mensagens não lidas da lista aberta no [WhatsApp Web](https://web.whatsapp.com/). A tabela permite pesquisar conversas e mostra os nomes, as etiquetas visíveis e os contadores de não lidas. Você pode usá-la com contas pessoais e do WhatsApp Business.

A extensão roda localmente com Manifest V3, HTML, CSS e JavaScript. Dispensa compilação, dependências externas, servidor e serviços de IA.

## Instalação no Chrome

1. Abra `chrome://extensions/` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e selecione a [pasta extension](extension/) que contém o arquivo `manifest.json`.
3. Abra o WhatsApp Web e entre na sua conta, se necessário.

## Como encontrar conversas com mensagens não lidas

Os controles da extensão estão em português do Brasil.

1. No WhatsApp Web, escolha a lista que deseja consultar, como **Tudo**, **Grupos** ou **Arquivadas**.
2. Abra o **Plug Zap** no menu de extensões do Chrome e clique em **Ler conversas**. Mantenha o painel aberto enquanto a extensão percorre a lista. Ao terminar, ela restaura a posição original da rolagem.
3. Pesquise pelo nome da conversa ou pela etiqueta. A busca ignora acentos e diferenças entre maiúsculas e minúsculas. Os totais acompanham os filtros aplicados.

| Filtro | Conversas exibidas |
| --- | --- |
| **Todas** | Todas as conversas da lista consultada |
| **Não lidas** | Conversas com mensagens não lidas ou marcadas como não lidas |
| **Mais de 100** | Conversas com pelo menos 101 mensagens não lidas |

Para encontrar grupos movimentados, selecione **Grupos** no WhatsApp Web antes da leitura e escolha **Mais de 100** no Plug Zap. Para consultar as conversas arquivadas, abra **Arquivadas** e faça uma nova leitura.

## Como interpretar os resultados

O Plug Zap busca o número exato de mensagens não lidas no texto de acessibilidade da página em português ou inglês. Se o WhatsApp exibir **999+** e fornecer o número exato nesse texto, a tabela mostrará esse valor. Se apenas **999+** estiver disponível, o total incluirá pelo menos 1.000 mensagens. O símbolo **?** indica uma conversa marcada como não lida sem quantidade visível. Nos dois casos, **pelo menos** indica que o total é um valor mínimo.

A leitura tem limite de 45 segundos. O aviso **Leitura parcial** aparece quando a extensão para antes de chegar ao fim ou detecta uma lacuna. Aguarde a lista se estabilizar e clique em **Atualizar**. Mudanças na interface do WhatsApp Web também podem afetar a leitura.

## Permissões e privacidade

O Chrome concede acesso temporário à aba ativa por meio da permissão `activeTab`. O Plug Zap usa a permissão `scripting` para ler a lista em `web.whatsapp.com`. Ele mantém as conversas fechadas e guarda os resultados na memória do painel até você fechá-lo. A extensão não envia mensagens, apaga históricos ou transmite os resultados a um servidor.
