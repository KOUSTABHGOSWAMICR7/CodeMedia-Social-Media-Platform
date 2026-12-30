# CodeMedia

A social network for developers, built with Node.js, Express, MongoDB and Socket.IO. People share posts, comment, like, add friends and talk in a live chat.

![CodeMedia in use: posting a picture, liking it and talking in the live chat](docs/demo.gif)

## Features

- **Posts, comments and likes** update without reloading the page.
- **Pictures:** a post can have a picture with a caption. Pictures are saved in MongoDB.
- **Live chat** between everyone who is signed in and on the home page. Messages are saved, and the last 50 are there when you come back.
- **Friends:** add or remove people from the sidebar.
- **Accounts:** sign up with email, or with Google if you set it up. Profiles can have a picture.
- **JSON API** with token sign-in.
- **Email** to a post's author when someone else comments, if you set it up.

## How it is kept safe

- Passwords are stored as bcrypt hashes and left out of every database query by default.
- Only the author can delete a post or comment, and a profile update always changes the signed-in user.
- Posts, comments and chat messages are shown as plain text, so they cannot run code.
- The chat takes names from the server's session, so nobody can pretend to be someone else.
- Pictures must be JPG, PNG or WebP and at most 2 MB for a profile or 5 MB for a post.
- Secrets are read from `.env`, which is never committed.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer and [MongoDB](https://www.mongodb.com/try/download/community) running on your computer.

```bash
git clone https://github.com/KOUSTABHGOSWAMICR7/CodeMedia-Social-Media-Platform.git
cd CodeMedia-Social-Media-Platform
npm install
npm start
```

Open <http://localhost:8000>. To try the chat, sign in as a second person in a private window.

No settings are needed to start. For Google sign-in or email, copy `.env.example` to `.env` and fill in those lines.

## Tests

```bash
npm test
```

The 17 tests run the real app against a separate `codemedia_test` database. They cover sign-in, posts, pictures, comments, likes, friends, deletion rules, the API and the chat.

## API

| Request | Needs a token | What it does |
|---|---|---|
| `POST /api/v1/users/create-session` | No | Takes `email` and `password`, returns a token that lasts one day |
| `GET /api/v1/posts` | No | The 50 newest posts with their comments |
| `DELETE /api/v1/posts/:id` | Yes | Deletes your own post |

If a post has an `image`, its picture is at `/posts/images/<image>`.

Send the token as `Authorization: Bearer <token>`.

## Where things are

| Folder | What is in it |
|---|---|
| `models` | Users, posts, pictures, comments, likes, friendships and chat messages |
| `controllers`, `routes` | What each address does |
| `config` | Settings, sign-in, sessions, uploads and the chat server |
| `views`, `assets` | EJS pages, CSS and browser JavaScript |
| `services` | Sending email |
| `test` | The tests |
