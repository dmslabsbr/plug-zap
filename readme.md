# Plug Zap

English · [Português (Brasil)](readme-pt-br.md)

Plug Zap is a Chrome extension for checking unread counts across the current chat list in [WhatsApp Web](https://web.whatsapp.com/). It shows chat names, visible labels and unread counts in a searchable table. You can use it with personal and WhatsApp Business accounts.

The extension runs locally using Manifest V3, HTML, CSS and JavaScript. It requires no build step, external dependencies, server or AI service.

## Install in Chrome

1. Open `chrome://extensions/` and turn on **Developer mode**.
2. Click **Load unpacked** and select the [extension folder](extension/) containing `manifest.json`.
3. Open WhatsApp Web and sign in if prompted.

## Find chats with unread messages

The extension’s controls are in Brazilian Portuguese.

1. In WhatsApp Web, choose the list you want to scan, such as **All**, **Groups** or **Archived**.
2. Open **Plug Zap** from Chrome’s Extensions menu and click **Ler conversas** (Scan chats). Keep the popup open while it scrolls through the list. It restores the original scroll position when it finishes.
3. Search by chat name or label. Search ignores case and accents. The totals reflect the filtered results.

| Filter | Chats shown |
| --- | --- |
| **Todas** | All chats in the scanned list |
| **Não lidas** | Chats with unread messages or an unread marker |
| **Mais de 100** | Chats with at least 101 unread messages |

To find busy groups, select **Groups** in WhatsApp Web before scanning, then choose **Mais de 100** in Plug Zap. To check archived chats, open **Archived** and run a separate scan.

## Reading the results

Plug Zap looks for the exact unread count in the page’s Portuguese or English accessibility text. If WhatsApp displays **999+** but provides an exact count there, the table shows that number. If only **999+** is available, the total includes at least 1,000 messages. A **?** indicates an unread marker with no visible count. In either case, **pelo menos** means the total is a lower bound.

The scan has a 45-second time limit. If **Leitura parcial** appears, the scan stopped early or detected a gap. Wait for the list to settle and click **Atualizar** (Refresh). Changes to WhatsApp Web’s layout may also affect detection.

## Permissions and privacy

Chrome grants temporary access to the active tab through `activeTab`. Plug Zap uses `scripting` to read the list on `web.whatsapp.com`. It leaves chats closed and keeps results in the popup’s memory until you close it. The extension does not send messages, clear chat histories or transmit results to a server.
