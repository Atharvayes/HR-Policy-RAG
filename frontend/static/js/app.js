/* =========================================================
   NEXORA TECHNOLOGIES
   HR POLICY ASSISTANT
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================================
    // DOM ELEMENTS
    // =====================================================

    const messageInput = document.getElementById("messageInput");
    const sendButton = document.getElementById("sendButton");

    const messagesContainer = document.getElementById("messagesContainer");
    const welcomeScreen = document.getElementById("welcomeScreen");
    const loadingIndicator = document.getElementById("loadingIndicator");

    const newChatButton = document.getElementById("newChatButton");
    const chatHistory = document.getElementById("chatHistory");

    const sidebar = document.getElementById("sidebar");
    const openSidebar = document.getElementById("openSidebar");
    const closeSidebar = document.getElementById("closeSidebar");

    // =====================================================
    // APPLICATION STATE
    // =====================================================

    let conversationId = null;
    let conversations = [];
    let isLoading = false;

    // =====================================================
    // MARKDOWN CONFIGURATION
    // =====================================================

    if (typeof marked !== "undefined") {

        marked.setOptions({
            gfm: true,
            breaks: true
        });

    }

    // =====================================================
    // INITIALIZATION
    // =====================================================

    initializeApplication();

    function initializeApplication() {

        renderChatHistory();
        setupEventListeners();
        adjustTextareaHeight();

    }

    // =====================================================
    // EVENT LISTENERS
    // =====================================================

    function setupEventListeners() {

        sendButton.addEventListener("click", sendMessage);

        messageInput.addEventListener("input", () => {

            updateSendButton();
            adjustTextareaHeight();

        });

        messageInput.addEventListener("keydown", (event) => {

            if (event.key === "Enter" && !event.shiftKey) {

                event.preventDefault();
                sendMessage();

            }

        });

        newChatButton.addEventListener("click", createNewConversation);

        openSidebar?.addEventListener("click", () => {

            sidebar.classList.add("open");

        });

        closeSidebar?.addEventListener("click", () => {

            sidebar.classList.remove("open");

        });

        document.querySelectorAll(".suggestion-card").forEach(card => {

            card.addEventListener("click", () => {

                const question = card.dataset.question;

                if (question) {

                    messageInput.value = question;
                    updateSendButton();
                    sendMessage();

                }

            });

        });

    }

    // =====================================================
    // TEXTAREA MANAGEMENT
    // =====================================================

    function adjustTextareaHeight() {

        messageInput.style.height = "auto";

        messageInput.style.height =
            Math.min(messageInput.scrollHeight, 150) + "px";

    }

    function updateSendButton() {

        sendButton.disabled =
            !messageInput.value.trim() || isLoading;

    }

    // =====================================================
    // SEND MESSAGE
    // =====================================================

    async function sendMessage() {

        const message = messageInput.value.trim();

        if (!message || isLoading) {
            return;
        }

        if (!conversationId) {

            conversationId = generateConversationId();

            conversations.unshift({
                id: conversationId,
                title: message.substring(0, 45),
                messages: [],
                createdAt: new Date()
            });

            renderChatHistory();

        }

        // Hide welcome screen

        welcomeScreen.classList.add("hidden");

        // Display user message

        appendUserMessage(message);

        // Store user message

        const currentConversation = getCurrentConversation();

        if (currentConversation) {

            currentConversation.messages.push({
                role: "user",
                content: message
            });

        }

        // Clear input

        messageInput.value = "";
        adjustTextareaHeight();
        updateSendButton();

        // Show loading indicator

        setLoading(true);

        try {

            const response = await fetch("/api/chat", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    message: message,
                    conversation_id: conversationId

                })

            });

            if (!response.ok) {

                throw new Error(
                    `Server error: ${response.status}`
                );

            }

            const data = await response.json();

            /*
             * Expected response:
             *
             * {
             *   answer: "...",
             *   citations: [...],
             *   conversation_id: "..."
             * }
             */

            const answer =
                data.answer ||
                data.response ||
                data.message ||
                "I couldn't generate a response.";

            const citations =
                data.citations || [];

            if (data.conversation_id) {

                conversationId = data.conversation_id;

            }

            // Display assistant response

            appendAssistantMessage(answer, citations);

            // Store assistant response

            if (currentConversation) {

                currentConversation.messages.push({

                    role: "assistant",
                    content: answer,
                    citations: citations

                });

            }

            renderChatHistory();

        }

        catch (error) {

            console.error("Chat error:", error);

            appendAssistantMessage(
                "I encountered an error while processing your request. Please try again.",
                []
            );

        }

        finally {

            setLoading(false);

        }

    }

    // =====================================================
    // USER MESSAGE
    // =====================================================

    function appendUserMessage(message) {

        const messageElement = document.createElement("div");

        messageElement.className = "message user-message";

        const avatar = document.createElement("div");

        avatar.className = "user-avatar";

        avatar.innerHTML = '<i class="fa-solid fa-user"></i>';

        const content = document.createElement("div");

        content.className = "message-content";

        const text = document.createElement("div");

        text.className = "message-text";

        // User input is inserted as text, not HTML.

        text.textContent = message;

        content.appendChild(text);

        messageElement.appendChild(content);
        messageElement.appendChild(avatar);

        messagesContainer.appendChild(messageElement);

        scrollToBottom();

    }

    // =====================================================
    // ASSISTANT MESSAGE
    // =====================================================

    function appendAssistantMessage(answer, citations = []) {

        const messageElement = document.createElement("div");

        messageElement.className = "message assistant-message";

        const avatar = document.createElement("div");

        avatar.className = "assistant-avatar";

        avatar.innerHTML =
            '<i class="fa-solid fa-building"></i>';

        const content = document.createElement("div");

        content.className = "message-content";

        const heading = document.createElement("div");

        heading.className = "response-heading";

        heading.textContent = "Nexora HR Assistant";

        const response = document.createElement("div");

        response.className = "markdown-content";

        response.innerHTML = renderMarkdown(answer);

        content.appendChild(heading);
        content.appendChild(response);

        // Add citations

        if (citations.length > 0) {

            const citationSection = createCitationSection(citations);

            content.appendChild(citationSection);

        }

        messageElement.appendChild(avatar);
        messageElement.appendChild(content);

        messagesContainer.appendChild(messageElement);

        scrollToBottom();

    }

    // =====================================================
    // MARKDOWN RENDERING
    // =====================================================

    function renderMarkdown(content) {

        if (typeof marked === "undefined") {

            const safeText = document.createElement("div");

            safeText.textContent = content;

            return safeText.innerHTML;

        }

        const rawHTML = marked.parse(content || "");

        if (typeof DOMPurify !== "undefined") {

            return DOMPurify.sanitize(rawHTML);

        }

        // Safe fallback if the sanitizer is unavailable.

        const safeText = document.createElement("div");

        safeText.textContent = content || "";

        return safeText.innerHTML;

    }

    // =====================================================
    // CITATION SECTION
    // =====================================================

    function createCitationSection(citations) {

        const container = document.createElement("div");

        container.className = "citations-container";

        const heading = document.createElement("div");

        heading.className = "citations-heading";

        heading.innerHTML =
            '<i class="fa-solid fa-book-open"></i> SOURCE DOCUMENTS';

        container.appendChild(heading);

        const citationList = document.createElement("div");

        citationList.className = "citation-list";

        citations.forEach((citation, index) => {

            const card = document.createElement("div");

            card.className = "quote-card";

            // Support different citation object formats.

            const source =
                citation.source ||
                citation.filename ||
                citation.file ||
                `Source ${index + 1}`;

            const section =
                citation.heading ||
                citation.section ||
                citation.section_name ||
                "HR Policy";

            const page =
                citation.page ||
                citation.page_number ||
                null;

            const quote =
                citation.text ||
                citation.content ||
                citation.quote ||
                "";

            const sourceElement = document.createElement("div");

            sourceElement.className = "citation-section-name";

            sourceElement.textContent = source;

            const sectionElement = document.createElement("div");

            sectionElement.className = "citation-markdown";

            sectionElement.textContent = section;

            card.appendChild(sourceElement);
            card.appendChild(sectionElement);

            if (quote) {

                const quoteElement = document.createElement("div");

                quoteElement.className = "citation-markdown";

                quoteElement.textContent = quote;

                card.appendChild(quoteElement);

            }

            if (page !== null) {

                const pageElement = document.createElement("span");

                pageElement.className = "citation-page";

                pageElement.textContent = `Page: ${page}`;

                card.appendChild(pageElement);

            }

            citationList.appendChild(card);

        });

        container.appendChild(citationList);

        return container;

    }

    // =====================================================
    // LOADING STATE
    // =====================================================

    function setLoading(state) {

        isLoading = state;

        loadingIndicator.classList.toggle("hidden", !state);

        updateSendButton();

        scrollToBottom();

    }

    // =====================================================
    // CONVERSATION MANAGEMENT
    // =====================================================

    function generateConversationId() {

        if (
            typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
        ) {

            return crypto.randomUUID();

        }

        return "conversation-" +
            Date.now() +
            "-" +
            Math.random().toString(36).substring(2, 10);

    }

    function getCurrentConversation() {

        return conversations.find(
            conversation => conversation.id === conversationId
        );

    }

    function createNewConversation() {

        conversationId = null;

        messagesContainer.innerHTML = "";

        welcomeScreen.classList.remove("hidden");

        messageInput.value = "";

        adjustTextareaHeight();

        updateSendButton();

        sidebar.classList.remove("open");

    }

    // =====================================================
    // CHAT HISTORY
    // =====================================================

    function renderChatHistory() {

        chatHistory.innerHTML = "";

        if (conversations.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-history";

            empty.innerHTML = `
                <i class="fa-regular fa-bookmark"></i>
                <p>Your conversations will appear here.</p>
            `;

            chatHistory.appendChild(empty);

            return;

        }

        conversations.forEach(conversation => {

            const item = document.createElement("div");

            item.className = "history-item";

            if (conversation.id === conversationId) {

                item.style.background = "var(--bg-hover)";
                item.style.color = "var(--accent)";

            }

            item.textContent = conversation.title;

            item.title = conversation.title;

            item.addEventListener("click", () => {

                loadConversation(conversation.id);

            });

            chatHistory.appendChild(item);

        });

    }

    // =====================================================
    // LOAD CONVERSATION
    // =====================================================

    function loadConversation(id) {

        const conversation = conversations.find(
            item => item.id === id
        );

        if (!conversation) {
            return;
        }

        if (isLoading) {
            return;
        }

        conversationId = id;

        messagesContainer.innerHTML = "";

        welcomeScreen.classList.add("hidden");

        conversation.messages.forEach(message => {

            if (message.role === "user") {

                appendUserMessage(message.content);

            }

            else if (message.role === "assistant") {

                appendAssistantMessage(
                    message.content,
                    message.citations || []
                );

            }

        });

        renderChatHistory();

        sidebar.classList.remove("open");

    }

    // =====================================================
    // SCROLL MANAGEMENT
    // =====================================================

    function scrollToBottom() {

        requestAnimationFrame(() => {

            const chatContainer =
                document.querySelector(".chat-container");

            if (chatContainer) {

                chatContainer.scrollTop =
                    chatContainer.scrollHeight;

            }

        });

    }

});