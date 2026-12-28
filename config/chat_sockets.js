const { Server } = require('socket.io');
const Message = require('../models/message');
const passport = require('./passport');
const { sessionMiddleware } = require('./session');

const ROOM = 'codemedia';
const MAX_LENGTH = 500;
const HISTORY = 50; // how many saved messages a person sees when they open the page

// What the browser needs to show one message
function toView(message) {
    return {
        id: message.id,
        userId: message.user.id,
        name: message.user.name,
        message: message.content,
        sentAt: message.createdAt
    };
}

module.exports.chatSockets = function(httpServer) {
    const io = new Server(httpServer);

    // Read the same session as the web pages, so the server knows who is chatting.
    io.engine.use(sessionMiddleware);
    io.engine.use(passport.initialize());
    io.engine.use(passport.session());

    io.use(function(socket, next) {
        return socket.request.user ? next() : next(new Error('Please sign in first'));
    });

    io.on('connection', function(socket) {
        const user = socket.request.user;
        socket.join(ROOM);

        socket.on('send_message', async function(text) {
            if (typeof text !== 'string' || !text.trim()) {
                return;
            }
            try {
                // The name comes from the session and not from the browser, so it cannot be faked.
                const message = await Message.create({ content: text.trim().slice(0, MAX_LENGTH), user: user.id });
                await message.populate('user', 'name');
                io.to(ROOM).emit('receive_message', toView(message));
            } catch (err) {
                console.error('Could not save a chat message:', err.message);
                socket.emit('chat_error', 'Your message was not sent. Please try again.');
            }
        });

        Message.recent(HISTORY)
            .then((messages) => socket.emit('history', messages.map(toView)))
            .catch(function(err) {
                console.error('Could not load the chat messages:', err.message);
                socket.emit('chat_error', 'Earlier messages could not be loaded.');
            });
    });

    return io;
};
