# Simple Express API Server

A small Express-based REST API I'm using to practice basic CRUD routes, middleware, and error handling.

## What it does

- Runs an HTTP API on `http://localhost:3000`
- Exposes CRUD routes for `users`
- Stores data in memory (resets on server restart)
- Logs each request (method + URL) to the console

## Tech

- Node.js
- Express (`express@^5.2.1`)
- Package manager: `pnpm` (see `package.json`)

## Getting started

Install dependencies:

```bash
pnpm install
```

Start the server:

```bash
node index.js
```

You should see:

```text
Server is running on port 3000
```

## API

### `GET /users`
Returns all users.

```bash
curl http://localhost:3000/users
```

### `GET /users/:id`
Returns one user by ID.

```bash
curl http://localhost:3000/users/1
```

### `POST /users`
Creates a new user.

Body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```

Example:

```bash
curl -X POST http://localhost:3000/users ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Jane Doe\",\"email\":\"jane@example.com\"}"
```

### `PUT /users/:id`
Replaces an existing user (requires both `name` and `email`).

```bash
curl -X PUT http://localhost:3000/users/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Alice Updated\",\"email\":\"alice.updated@example.com\"}"
```

### `DELETE /users/:id`
Deletes a user.

```bash
curl -X DELETE http://localhost:3000/users/1
```

## Notes

- Data is stored in an in-memory array in `index.js`, so it resets whenever the server restarts.
- If request logs show an `undefined` URL, the logger middleware is likely referencing `res.url` instead of `req.url` / `req.originalUrl`.
