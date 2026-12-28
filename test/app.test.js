// Runs the real app against a separate test database. MongoDB must be running.
process.env.MONGO_URL = process.env.TEST_MONGO_URL || 'mongodb://127.0.0.1:27017/codemedia_test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const { io } = require('socket.io-client');

const app = require('../app');
const database = require('../config/mongoose');
const sessionStore = require('../config/session').store;
const { chatSockets } = require('../config/chat_sockets');
const User = require('../models/user');
const Post = require('../models/post');
const Comment = require('../models/comment');
const Like = require('../models/like');
const Image = require('../models/image');

let server, sockets, base;

// A visitor who keeps cookies, like a browser does.
class Visitor {
    async request(method, path, form, headers = {}) {
        const response = await fetch(base + path, {
            method,
            body: form && new URLSearchParams(form),
            headers: { cookie: this.cookie || '', ...headers },
            redirect: 'manual'
        });
        const cookie = response.headers.get('set-cookie');
        if (cookie) this.cookie = cookie.split(';')[0];
        return response;
    }
    ajax(method, path, form) {
        return this.request(method, path, form, { 'X-Requested-With': 'XMLHttpRequest' });
    }
    async join(name) {
        const email = `${name.toLowerCase()}@example.com`;
        await this.request('POST', '/users/create', { name, email, password: 'secret123', confirm_password: 'secret123' });
        await this.request('POST', '/users/create-session', { email, password: 'secret123' });
        this.user = await User.findOne({ email });
        return this;
    }
}

const asha = new Visitor();
const ravi = new Visitor();

before(async function() {
    await database.connect();
    await mongoose.connection.dropDatabase();
    await Promise.all([User.init(), Like.init()]);
    server = http.createServer(app);
    sockets = chatSockets(server);
    await new Promise((resolve) => server.listen(0, resolve));
    base = `http://127.0.0.1:${server.address().port}`;
    await asha.join('Asha');
    await ravi.join('Ravi');
});

after(async function() {
    await sockets.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await sessionStore.close();
});

async function addPost(visitor, content) {
    const response = await visitor.ajax('POST', '/posts', { content });
    assert.equal(response.status, 201);
    return Post.findOne({ content });
}

test('passwords are stored as hashes', async function() {
    const user = await User.findById(asha.user.id).select('+password');
    assert.match(user.password, /^\$2[aby]\$/);
});

test('a wrong password does not sign in', async function() {
    const visitor = new Visitor();
    await visitor.request('POST', '/users/create-session', { email: 'asha@example.com', password: 'wrong' });
    const response = await visitor.ajax('POST', '/posts', { content: 'hello' });
    assert.equal(response.status, 401);
});

test('posts are escaped, so they cannot run code', async function() {
    const response = await asha.ajax('POST', '/posts', { content: '<script>alert(1)</script>' });
    const { html } = await response.json();
    assert.ok(html.includes('&lt;script&gt;'));
    assert.ok(!html.includes('<script>'));
});

test('an empty post is refused', async function() {
    const response = await asha.ajax('POST', '/posts', { content: '   ' });
    assert.equal(response.status, 400);
});

test('a comment is added to its post', async function() {
    const post = await addPost(asha, 'comment on me');
    const response = await ravi.ajax('POST', '/comments', { post: post.id, content: 'Nice work' });
    assert.equal(response.status, 201);
    assert.equal((await Post.findById(post.id)).comments.length, 1);
});

test('liking twice removes the like', async function() {
    const post = await addPost(asha, 'like me');
    const url = `/likes/toggle?type=Post&id=${post.id}`;
    assert.deepEqual(await (await ravi.ajax('POST', url)).json(), { liked: true, likes: 1 });
    assert.deepEqual(await (await ravi.ajax('POST', url)).json(), { liked: false, likes: 0 });
});

test('only the author can delete a post, and its comments and likes go too', async function() {
    const post = await addPost(asha, 'delete me');
    await ravi.ajax('POST', '/comments', { post: post.id, content: 'soon gone' });
    const comment = await Comment.findOne({ post: post.id });
    await asha.ajax('POST', `/likes/toggle?type=Comment&id=${comment.id}`);

    assert.equal((await ravi.ajax('DELETE', `/posts/${post.id}`)).status, 403);
    assert.equal((await asha.ajax('DELETE', `/posts/${post.id}`)).status, 200);
    assert.equal(await Comment.countDocuments({ post: post.id }), 0);
    assert.equal(await Like.countDocuments({ likeable: comment.id }), 0);
});

test('a profile update only changes the signed-in user', async function() {
    await ravi.request('POST', '/users/update', { name: 'Ravi K', email: 'ravi@example.com', id: asha.user.id });
    assert.equal((await User.findById(asha.user.id)).name, 'Asha');
    assert.equal((await User.findById(ravi.user.id)).name, 'Ravi K');
});

test('friends can be added and removed', async function() {
    const url = `/friendships/toggle/${asha.user.id}`;
    await ravi.request('POST', url);
    assert.match(await (await ravi.request('GET', '/')).text(), /Remove Asha/);
    await ravi.request('POST', url);
    assert.match(await (await ravi.request('GET', '/')).text(), /Add Asha/);
});

test('an unknown page or id gives a 404', async function() {
    assert.equal((await asha.request('GET', '/nothing-here')).status, 404);
    assert.equal((await asha.request('GET', '/users/profile/not-an-id')).status, 404);
});

test('the API never shows emails or passwords', async function() {
    const text = await (await fetch(`${base}/api/v1/posts`)).text();
    assert.ok(!text.includes('@example.com'));
    assert.ok(!text.includes('password'));
});

test('the API deletes a post with a token', async function() {
    const post = await addPost(asha, 'delete me with a token');
    const signIn = await new Visitor().request('POST', '/api/v1/users/create-session', { email: 'asha@example.com', password: 'secret123' });
    const { data } = await signIn.json();
    const url = `/api/v1/posts/${post.id}`;
    assert.equal((await new Visitor().request('DELETE', url)).status, 401);
    assert.equal((await new Visitor().request('DELETE', url, null, { Authorization: `Bearer ${data.token}` })).status, 200);
});

test('chat uses the name from the session and refuses strangers', async function() {
    const options = { transports: ['websocket'], reconnection: false, forceNew: true };
    const stranger = io(base, options);
    await new Promise((resolve) => stranger.once('connect_error', resolve));

    const socket = io(base, { ...options, extraHeaders: { cookie: asha.cookie } });
    const received = new Promise((resolve) => socket.once('receive_message', resolve));
    socket.emit('send_message', 'Hello everyone');
    const message = await received;
    assert.equal(message.name, 'Asha');
    assert.equal(message.message, 'Hello everyone');
    socket.close();
});

test('chat messages are saved and shown again after a reload', async function() {
    const options = { transports: ['websocket'], reconnection: false, forceNew: true };
    const open = (visitor) => io(base, { ...options, extraHeaders: { cookie: visitor.cookie } });

    const first = open(asha);
    const received = new Promise((resolve) => first.once('receive_message', resolve));
    first.emit('send_message', 'Still here after a reload');
    const sent = await received;
    first.close();

    const second = open(ravi);
    const history = await new Promise((resolve) => second.once('history', resolve));
    second.close();
    assert.deepEqual(history.at(-1), sent);
});

// A 1 by 1 pixel PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

function postPicture(visitor, content, data, type) {
    const form = new FormData();
    form.append('content', content);
    form.append('image', new Blob([data], { type }), 'picture');
    return fetch(`${base}/posts`, {
        method: 'POST',
        body: form,
        headers: { cookie: visitor.cookie, 'X-Requested-With': 'XMLHttpRequest' }
    });
}

test('a picture is saved with its caption, and deleted with its post', async function() {
    assert.equal((await postPicture(asha, 'My caption', PNG, 'image/png')).status, 201);
    const post = await Post.findOne({ content: 'My caption' });

    const response = await fetch(`${base}/posts/images/${post.image}`);
    assert.equal(response.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), PNG);

    await asha.ajax('DELETE', `/posts/${post.id}`);
    assert.equal((await fetch(`${base}/posts/images/${post.image}`)).status, 404);
});

test('a picture can be posted without a caption', async function() {
    const response = await postPicture(asha, '', PNG, 'image/png');
    assert.equal(response.status, 201);
    assert.match((await response.json()).html, /class="post-image"/);
});

test('other files, big pictures and long captions are refused and nothing is saved', async function() {
    const saved = await Image.countDocuments();
    assert.equal((await postPicture(asha, 'x', '<svg></svg>', 'image/svg+xml')).status, 400);
    assert.equal((await postPicture(asha, 'x', Buffer.alloc(5 * 1024 * 1024 + 1), 'image/png')).status, 400);
    assert.equal((await postPicture(asha, 'x'.repeat(2001), PNG, 'image/png')).status, 400);
    assert.equal(await Image.countDocuments(), saved);
});
