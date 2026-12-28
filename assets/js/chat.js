// Live chat with everyone who is on the home page.
const chat = document.getElementById('chat');
const chatMessages = document.getElementById('chat-messages');
const chatStatus = document.getElementById('chat-status');
const chatInput = document.getElementById('chat-input');
const chatUnread = document.getElementById('chat-unread');
const myId = document.body.dataset.userId;
const socket = io();
let unread = 0;

socket.on('connect', () => { chatStatus.textContent = 'Say hello to everyone online.'; });
socket.on('disconnect', () => { chatStatus.hidden = false; chatStatus.textContent = 'Reconnecting…'; });
socket.on('connect_error', () => { chatStatus.hidden = false; chatStatus.textContent = 'Chat is not available right now.'; });

socket.on('receive_message', function(data) {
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
    chatMessages.append(item);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    chatStatus.hidden = true;

    if (!chat.open) {
        unread += 1;
        chatUnread.textContent = unread;
        chatUnread.hidden = false;
    }
});

chat.addEventListener('toggle', function() {
    unread = 0;
    chatUnread.hidden = true;
    chatMessages.scrollTop = chatMessages.scrollHeight;
});

document.getElementById('chat-form').addEventListener('submit', function(event) {
    event.preventDefault();
    if (!socket.connected) return;
    socket.emit('send_message', chatInput.value);
    chatInput.value = '';
});
