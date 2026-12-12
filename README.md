# Plug Zap

Extensão local para consultar a lista aberta no WhatsApp Web (conta comum ou Business). Usa Manifest V3, JavaScript, HTML e CSS. Não requer instalação de dependências, compilação, servidor ou chave de IA.

## Instalação no Chrome

1. Abra `chrome://extensions/` e ative **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e escolha a pasta `extension` deste repositório.
3. Abra o WhatsApp Web, escolha a lista e, no menu de extensões, abra **Plug Zap**.

## Uso

Clique em **Ler conversas** e mantenha a janela aberta. A extensão percorre a lista e restaura a posição ao terminar. Use a busca por nome ou etiqueta, ou escolha **Não lidas** ou **Mais de 100**. Para ver apenas grupos com mais de 100 mensagens não lidas, escolha **Grupos** no WhatsApp antes da leitura. Abra **Arquivadas** para consultar essa lista. Atualize após mudar a lista.

A leitura usa os elementos da página. O formato pode variar com a versão do WhatsApp. O contador acessível em português ou inglês tem prioridade. Se só houver um selo como **999+**, a soma exibe um mínimo. **?** indica uma pendência sem quantidade visível. A leitura tem limite de 45 segundos e indica quando detecta lacunas. As etiquetas aparecem quando o WhatsApp as exibe.

A extensão solicita acesso temporário à aba ativa e permissão para executar a leitura. Os dados ficam na memória do painel e são descartados ao fechá-lo. A extensão não abre conversas, envia mensagens ou apaga históricos.
