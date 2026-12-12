# <img src="extension/icons/plug-zap-48.png" width="36" alt=""> Plug Zap

English · [Português (Brasil)](readme-pt-br.md)

Plug Zap is an independent Chrome extension for finding, opening and clearing selected chats in [WhatsApp Web](https://web.whatsapp.com/). It shows chat names, visible labels and unread counts in a searchable table. You can use it with personal and WhatsApp Business accounts.

The extension runs locally using Manifest V3, HTML, CSS and JavaScript. It requires no build step, external dependencies, server or AI service.

## Install in Chrome

1. Open `chrome://extensions/` and turn on **Developer mode**.
2. Click **Load unpacked** and select the [extension folder](extension/) containing `manifest.json`.
3. Open WhatsApp Web and sign in if prompted.
4. To show the icon in the Chrome toolbar, open **Extensions** and click the pin next to **Plug Zap**.

If you already use a local copy, reload Plug Zap at `chrome://extensions/` after updating the files.

## Find chats with unread messages

The extension’s controls are in Brazilian Portuguese.

1. In WhatsApp Web, choose the list you want to scan, such as **All**, **Groups** or **Archived**.
2. Open **Plug Zap** from Chrome’s Extensions menu and click **Listar conversas** (List chats). Keep the popup open while it scrolls through the list. It restores the original scroll position when it finishes.
3. Search by chat name or label. Search ignores case and accents. The totals reflect the filtered results.

| Filter | Chats shown |
| --- | --- |
| **Todas** | All chats in the scanned list |
| **Não lidas** | Chats with unread messages or an unread marker |
| **Mais de 100** | Chats with at least 101 unread messages |

To find busy groups, select **Groups** in WhatsApp Web before scanning, then choose **Mais de 100** in Plug Zap. To check archived chats, open **Archived** and run a separate scan.

## Chat type

The badge below each name appears alongside any WhatsApp Business labels. In **All**, **Unread** and **Favorites**, Plug Zap briefly checks **Groups** and **Channels** when available, then restores the original filter. Listing chats does not open them or use the mark-as-read or mark-as-unread commands.

- **Grupo** (Group) or **Canal** (Channel) indicates a match in the corresponding WhatsApp list.
- **Individual** (Direct chat) is inferred by exclusion after scanning the available filters in full. Changes during the scan may affect classification.
- **A confirmar** (Unconfirmed) indicates insufficient information, for example in **Archived**, custom lists, duplicate names or incomplete filters.

To limit clearing to groups, choose **Groups** in WhatsApp itself before listing. Review the names before confirming.

## Reading the results

Plug Zap looks for the exact unread count in the page’s Portuguese or English accessibility text. If WhatsApp displays **999+** but provides an exact count there, the table shows that number. If only **999+** is available, the total includes at least 1,000 messages. A **?** indicates an unread marker with no visible count. In either case, **pelo menos** means the total is a lower bound.

Each list scan has a 45-second time limit. If **Leitura parcial** appears, the scan stopped early or detected a gap. Wait for the list to settle and click **Atualizar** (Refresh). Changes to WhatsApp Web’s layout may also affect detection.

## Open or clear chats

Click a **chat name** to open it in the WhatsApp tab. This may mark messages as read. Use the **checkbox** next to a name to select a chat without opening it.

1. Check one or more chats. The header checkbox selects all eligible chats in the current filter. Editing the search, changing the filter or refreshing the list resets your selection.
2. Click **Limpar conversas** (Clear chats) and review the names. Choose **Cancelar** (Cancel) to go back or **Confirmar limpeza** (Confirm) to proceed.
3. Keep the popup open until the operation finishes and check the result. Plug Zap processes one chat at a time and refreshes the list.

**Clearing may be irreversible.** It removes previously read messages too, keeps starred messages and leaves your group memberships intact. The unread filter selects entire chats. Plug Zap has no undo feature.

Clearing is disabled for duplicate names in the scanned list and for partial scans. Plug Zap stops the batch if it detects a position change, a mismatched confirmation title, an unverified **Keep starred messages** option or a missing success notification. Completed actions remain in effect. If interrupted, check the last chat in WhatsApp before retrying.

## Permissions and privacy

Chrome grants temporary access to the active tab through `activeTab`. Plug Zap uses `scripting` to inspect the interface on `web.whatsapp.com` and perform requested actions. Scanning leaves chats closed. Results stay in the popup’s memory until you close it. See the [privacy policy](privacy.md).

This independent project is unaffiliated with WhatsApp or Meta. The controls depend on the Portuguese or English WhatsApp Web interface and can change. Test clearing with a disposable chat before using it in bulk.
