const { Server } = require('socket.io');
const passport = require('./passport');
const { sessionMiddleware } = require('./session');

const ROOM = 'codemedia';
const MAX_LENGTH = 500;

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

        socket.on('send_message', function(text) {
            if (typeof text !== 'string' || !text.trim()) {
                return;
            }
            // The name comes from the session and not from the browser, so it cannot be faked.
            io.to(ROOM).emit('receive_message', {
                userId: user.id,
                name: user.name,
                message: text.trim().slice(0, MAX_LENGTH)
            });
        });
    });

    return io;
};
