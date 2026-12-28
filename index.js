const http = require('http');
const app = require('./app');
const env = require('./config/environment');
const database = require('./config/mongoose');
const { chatSockets } = require('./config/chat_sockets');

async function start() {
    await database.connect();

    // The website and the chat share one server and one port.
    const server = http.createServer(app);
    chatSockets(server);
    server.listen(env.port, () => console.log(`CodeMedia is running on http://localhost:${env.port}`));
}

start().catch(function(err) {
    console.error('Could not start CodeMedia:', err.message);
    process.exit(1);
});
