// Live chat with everyone who is on the home page.
const chat = document.getElementById('chat');
const chatMessages = document.getElementById('chat-messages');
const chatStatus = document.getElementById('chat-status');
const chatInput = document.getElementById('chat-input');
const chatUnread = document.getElementById('chat-unread');
const myId = document.body.dataset.userId;
const socket = io();

// Every message by its id, so one that arrives twice (after a lost connection) shows once.
const messages = new Map();
let unread = 0;

function createItem(data) {
    const item = document.createElement('li');
    const name = document.createElement('small');
    const text = document.createElement('span');

    // textContent, never innerHTML: a message must not be able to run code.
    name.textContent = data.name;
    text.textContent = data.message;
    if (data.userId === myId) {
        item.className = 'mine';
    }
    item.append(name, text);
    return item;
}

function scrollToNewest() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function show(received) {
    received.forEach((data) => messages.set(data.id, data));
    const inOrder = [...messages.values()].sort((a, b) => a.sentAt.localeCompare(b.sentAt));
    chatMessages.replaceChildren(...inOrder.map(createItem));
    chatStatus.hidden = messages.size > 0;
    scrollToNewest();
}

function showStatus(text) {
    chatStatus.hidden = false;
    chatStatus.textContent = text;
}

socket.on('disconnect', () => showStatus('Reconnecting…'));
socket.on('connect_error', function() {
    // An active socket keeps trying by itself. Otherwise the server refused us, because the session has ended.
    showStatus(socket.active ? 'Reconnecting…' : 'You were signed out. Reload the page to sign in again.');
});
socket.on('chat_error', (message) => showToast(message, true));

// The saved messages, sent by the server each time we connect
socket.on('history', function(saved) {
    showStatus('Say hello to everyone online.');
    show(saved);
});

socket.on('receive_message', function(data) {
    show([data]);
    if (!chat.open) {
        unread += 1;
        chatUnread.textContent = unread;
        chatUnread.hidden = false;
    }
});

chat.addEventListener('toggle', function() {
    sessionStorage.setItem('chat-open', chat.open);
    unread = 0;
    chatUnread.hidden = true;
    scrollToNewest();
});

// Keep the chat open after a reload if it was open before.
chat.open = sessionStorage.getItem('chat-open') === 'true';

document.getElementById('chat-form').addEventListener('submit', function(event) {
    event.preventDefault();
    if (!socket.connected) {
        return;
    }
    socket.emit('send_message', chatInput.value);
    chatInput.value = '';
});
