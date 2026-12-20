
// AI Financial Assistant: existing chat UI connected to the server-side Gemini API.
// Supports Markdown formatting in AI responses.
// Conversation shape: { id, title, messages: [{ id, role, content, createdAt, failed? }] }

document.addEventListener("DOMContentLoaded", function () {
    const FS = window.FinSlayy;
    const U = FS.utils;
    const el = U.el;
    const UI = FS.ui;
    const $ = function (s) { return document.querySelector(s); };

    const DEFAULT_TITLE = "New conversation";

    const SUGGESTIONS = [
        "How can I reach my goals faster?",
        "Where am I overspending this month?",
        "Can I afford a new purchase this month?"
    ];

    const state = { chats: [], currentId: null, loading: false };

    const input = $("#chat-input");
    const sendButton = $("#chat-send");
    const win = $("#chat-window");

    const current = function () {
        return state.chats.find(function (c) {
            return c && c.id === state.currentId;
        }) || null;
    };

    function safeMessages(chat) {
        return chat && Array.isArray(chat.messages) ? chat.messages : [];
    }

    function safeDate(value) {
        const date = value ? new Date(value) : new Date();
        return Number.isNaN(date.getTime()) ? new Date() : date;
    }

    // ---- Markdown Rendering ---------------------------------------------------

    function renderInline(parent, text) {
        const pattern = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_)/g;
        const parts = String(text).split(pattern);

        parts.forEach(function (part) {
            if (!part) return;

            let element = null;

            if (/^\*\*.*\*\*$/.test(part) || /^__.*__$/.test(part)) {
                element = document.createElement("strong");
                element.textContent = part.slice(2, -2);
            } else if (/^`.*`$/.test(part)) {
                element = document.createElement("code");
                element.textContent = part.slice(1, -1);
            } else if (/^\*.*\*$/.test(part) || /^_.*_$/.test(part)) {
                element = document.createElement("em");
                element.textContent = part.slice(1, -1);
            }

            parent.appendChild(
                element || document.createTextNode(part)
            );
        });
    }

    function renderMarkdown(container, markdown) {
        const lines = String(markdown || "").split(/\r?\n/);

        let currentList = null;
        let currentListType = null;

        function closeList() {
            currentList = null;
            currentListType = null;
        }

        lines.forEach(function (line) {
            const trimmed = line.trim();

            if (!trimmed) {
                closeList();
                return;
            }

            // Markdown headings: #, ##, ###, etc.
            const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);

            if (heading) {
                closeList();

                const h = document.createElement("h3");
                h.className = "msg-heading";
                renderInline(h, heading[2]);
                container.appendChild(h);
                return;
            }

            // Bullet and numbered lists.
            const bullet = trimmed.match(/^[-*]\s+(.+)$/);
            const numbered = trimmed.match(/^\d+[.)]\s+(.+)$/);

            if (bullet || numbered) {
                const type = bullet ? "ul" : "ol";

                if (currentListType !== type) {
                    closeList();

                    currentList = document.createElement(type);
                    currentList.className = "msg-list";

                    container.appendChild(currentList);
                    currentListType = type;
                }

                const li = document.createElement("li");

                renderInline(
                    li,
                    (bullet || numbered)[1]
                );

                currentList.appendChild(li);
                return;
            }

            closeList();

            // Normal paragraphs.
            const paragraph = document.createElement("p");
            paragraph.className = "msg-paragraph";

            renderInline(paragraph, trimmed);

            container.appendChild(paragraph);
        });
    }

    // ---- Rendering ------------------------------------------------------------

    function renderHistory() {
        const list = $("#history-list");
        list.textContent = "";

        const sorted = state.chats.slice().sort(function (a, b) {
            return String(b.updatedAt || b.createdAt || "")
                .localeCompare(String(a.updatedAt || a.createdAt || ""));
        });

        $("#history-empty").hidden = sorted.length > 0;

        sorted.forEach(function (chat) {
            if (!chat) return;

            const active = chat.id === state.currentId;
            const dateValue = chat.updatedAt || chat.createdAt || new Date().toISOString();

            list.appendChild(
                el("li", null,
                    el("button", {
                        type: "button",
                        class: "history-item" + (active ? " active" : ""),
                        "aria-current": active ? "true" : false,
                        onClick: function () {
                            openChat(chat.id);
                        }
                    },
                        el("span", {
                            class: "history-title",
                            text: chat.title || DEFAULT_TITLE
                        }),
                        el("span", {
                            class: "history-date",
                            text: U.formatDate(String(dateValue).slice(0, 10))
                        })
                    )
                )
            );
        });
    }

    function bubble(msg) {
        const isUser = msg.role === "user";
        const createdAt = safeDate(msg.createdAt);

        const messageContent = el("div", {
            class: "msg-text"
        });

        if (isUser) {
            messageContent.textContent = msg.content || "";
        } else {
            renderMarkdown(messageContent, msg.content || "");
        }

        return el("div", {
            class: (isUser ? "message-user" : "message-bot") +
                (msg.failed ? " failed" : ""),
            dataset: { id: msg.id || "" }
        },
            messageContent,
            el("span", {
                class: "msg-time",
                text: createdAt.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                }) + (msg.failed ? " · not delivered" : "")
            })
        );
    }

    function renderMessages() {
        const chat = current();
        const messages = safeMessages(chat);
        const box = $("#messages");

        box.textContent = "";

        messages.forEach(function (message) {
            if (message) box.appendChild(bubble(message));
        });

        $("#chat-welcome").hidden = messages.length > 0;
        $("#clear-chat").disabled = messages.length === 0;

        win.scrollTop = win.scrollHeight;
    }

    function setLoading(on) {
        state.loading = on;
        $("#typing").hidden = !on;
        sendButton.disabled = on;
        input.disabled = on;

        $("#chat-status").textContent = on
            ? "FinSlayy AI is thinking…"
            : "Your personal financial assistant";

        if (on) {
            win.scrollTop = win.scrollHeight;
        } else {
            input.focus();
        }
    }

    function showError(text, canRetry) {
        $("#chat-error-text").textContent = text || "";
        $("#chat-retry").hidden = !canRetry;
        $("#chat-error").hidden = !text;
    }

    function friendlyError(err) {
        if (err && err.code === "GEMINI_NOT_CONFIGURED") {
            return "Gemini is not configured on the server. Add GEMINI_API_KEY to server/.env and restart the backend.";
        }

        if (err && err.code === "AI_SERVER_UNREACHABLE") {
            return "Cannot reach the AI server. Make sure the Node.js backend is running.";
        }

        if (err && err.code === "AI_RATE_LIMIT") {
            return "The AI assistant is receiving too many requests. Wait a moment and try again.";
        }

        return (err && err.message) || "Something went wrong. Please try again.";
    }

    // ---- Data -----------------------------------------------------------------

    async function loadChats() {
        try {
            const loadedChats = await FS.data.list("chats");

            state.chats = Array.isArray(loadedChats)
                ? loadedChats.filter(Boolean)
                : [];

            state.chats.forEach(function (chat) {
                if (!Array.isArray(chat.messages)) {
                    chat.messages = [];
                }
            });

        } catch (err) {
            state.chats = [];

            UI.toast(
                err.message || "Could not load your conversations.",
                "error"
            );
        }

        const latest = state.chats.slice().sort(function (a, b) {
            return String(b.updatedAt || b.createdAt || "")
                .localeCompare(String(a.updatedAt || a.createdAt || ""));
        })[0];

        state.currentId = latest ? latest.id : null;

        renderHistory();
        renderMessages();
    }

    async function saveChat(chat, patch) {
        const saved = await FS.data.update("chats", chat.id, patch);

        const index = state.chats.findIndex(function (c) {
            return c && c.id === chat.id;
        });

        if (index !== -1) {
            state.chats[index] = saved;
        }

        return saved;
    }

    function openChat(id) {
        if (state.loading) return;

        state.currentId = id;
        showError("");
        renderHistory();
        renderMessages();

        $("#chat-history").classList.remove("open");
        $("#history-toggle").setAttribute("aria-expanded", "false");
    }

    // ---- Sending ---------------------------------------------------------------

    async function send(text, retryId) {
        if (state.loading) return;

        showError("");

        try {
            let chat = current();

            if (!chat) {
                chat = await FS.data.create("chats", {
                    title: DEFAULT_TITLE,
                    messages: []
                });

                if (!chat || !chat.id) {
                    throw new Error("Could not create a conversation.");
                }

                if (!Array.isArray(chat.messages)) {
                    chat.messages = [];
                }

                state.chats.push(chat);
                state.currentId = chat.id;
            }

            let msgId = retryId;

            if (!retryId) {
                msgId = U.uid();

                const messages = safeMessages(chat).concat([{
                    id: msgId,
                    role: "user",
                    content: text,
                    createdAt: new Date().toISOString()
                }]);

                const title = chat.title === DEFAULT_TITLE
                    ? (text.length > 40 ? text.slice(0, 40) + "…" : text)
                    : chat.title || DEFAULT_TITLE;

                chat = await saveChat(chat, {
                    messages: messages,
                    title: title
                });

                input.value = "";
                autoGrow();
            }

            if (!chat) {
                throw new Error("Conversation could not be loaded.");
            }

            renderHistory();
            renderMessages();
            setLoading(true);

            try {
                const history = safeMessages(chat)
                    .filter(function (m) {
                        return m && m.id !== msgId && !m.failed;
                    })
                    .slice(-20)
                    .map(function (m) {
                        return {
                            role: m.role === "assistant" ? "model" : "user",
                            content: String(m.content || "")
                        };
                    });

                const result = await FS.data.sendChatMessage({
                    conversationId: chat.id,
                    message: text,
                    history: history
                });

                const reply = result && result.reply
                    ? String(result.reply)
                    : "";

                if (!reply) {
                    throw new Error("The assistant returned an empty reply.");
                }

                const messages = safeMessages(chat)
                    .map(function (m) {
                        return m.id === msgId
                            ? Object.assign({}, m, { failed: false })
                            : m;
                    })
                    .concat([{
                        id: U.uid(),
                        role: "assistant",
                        content: reply,
                        createdAt: new Date().toISOString()
                    }]);

                await saveChat(chat, { messages: messages });

            } catch (err) {
                const messages = safeMessages(chat).map(function (m) {
                    return m.id === msgId
                        ? Object.assign({}, m, { failed: true })
                        : m;
                });

                await saveChat(chat, { messages: messages });
                showError(friendlyError(err), true);

            } finally {
                setLoading(false);
            }

            renderHistory();
            renderMessages();

        } catch (err) {
            setLoading(false);
            showError(friendlyError(err), false);
        }
    }

    // ---- Form events -----------------------------------------------------------

    $("#chat-form").addEventListener("submit", function (e) {
        e.preventDefault();

        const text = input.value.trim();

        if (text) send(text);
    });

    input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            $("#chat-form").requestSubmit();
        }
    });

    function autoGrow() {
        input.style.height = "auto";
        input.style.height = Math.min(input.scrollHeight, 140) + "px";
    }

    input.addEventListener("input", autoGrow);

    $("#chat-retry").addEventListener("click", function () {
        const chat = current();

        const failed = safeMessages(chat)
            .slice()
            .reverse()
            .find(function (m) {
                return m.role === "user" && m.failed;
            });

        if (failed) {
            send(failed.content, failed.id);
        }
    });

    // ---- Chat controls ---------------------------------------------------------

    $("#new-chat").addEventListener("click", function () {
        if (state.loading) return;

        state.currentId = null;
        showError("");
        renderHistory();
        renderMessages();
        input.focus();
    });

    $("#clear-chat").addEventListener("click", async function () {
        const chat = current();

        if (!chat || state.loading) return;

        const ok = await UI.confirmDialog(
            "Clear all messages in this conversation?",
            {
                title: "Clear conversation",
                confirmText: "Clear"
            }
        );

        if (!ok) return;

        try {
            await saveChat(chat, {
                messages: [],
                title: DEFAULT_TITLE
            });

            showError("");
            renderHistory();
            renderMessages();
            UI.toast("Conversation cleared.");

        } catch (err) {
            UI.toast(err.message, "error");
        }
    });

    $("#history-toggle").addEventListener("click", function () {
        const open = $("#chat-history").classList.toggle("open");

        $("#history-toggle").setAttribute(
            "aria-expanded",
            String(open)
        );
    });

    // ---- Suggestions -----------------------------------------------------------

    SUGGESTIONS.forEach(function (text) {
        $("#suggestions").appendChild(
            el("button", {
                type: "button",
                class: "chip",
                text: text,
                onClick: function () {
                    input.value = text;
                    autoGrow();
                    input.focus();
                }
            })
        );
    });

    loadChats();
});
