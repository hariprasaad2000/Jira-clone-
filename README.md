# Project Tracker — Full-Stack Trello-Style App (Jira Clone)

A full-stack project management app inspired by Trello/Jira, built from scratch with
Node.js, Express, and MongoDB. Users create organizations, add boards, and track
work as issues that move across a Kanban board (Up Next → In Progress → Done).

**Live app:** https://jira-clone-9sqf.onrender.com (the first load can take up to a minute)

![A board with issues in the Up next, In progress and Done columns](docs/board.jpg)

## Features

- **Authentication** — signup and signin with JWT (JSON Web Tokens)
- **Organizations** — any signed-in user can create an organization and becomes its admin
- **Members** — admins can add and remove members from an organization
- **Boards** — organizations contain boards
- **Issues** — boards contain issues, each with a status (`up next`, `in progress`, `done`)
- **Kanban board** — a three-column frontend; drag issues between columns in either
  direction (mouse or touch)
- **Role-based authorization** — only an organization's admin (or members, where
  allowed) can modify its data
- **Persistent storage** — all data is stored in MongoDB, so it survives server restarts

## Tech Stack

| Layer     | Technology                                        |
|-----------|---------------------------------------------------|
| Backend   | Node.js, Express                                  |
| Database  | MongoDB with Mongoose                             |
| Auth      | JSON Web Tokens, bcrypt password hashing          |
| Frontend  | React, React Router, react-dnd, Vite              |

## Project Structure

```
trello/
├── trello.js          # main server — all routes, starts on port 3008
├── config.js          # reads JWT_SECRET from the environment or .env
├── middleware.js      # authMiddleware: verifies the JWT, sets req.userId
├── models.js          # Mongoose schemas and models (User, Organization, Board, Issue)
├── client/            # React frontend source
│   └── src/
│       ├── api.js     # every request to the backend
│       ├── App.jsx    # routes and signed-in layout
│       ├── AddForm.jsx
│       ├── style.css
│       └── pages/     # Auth, Dashboard, Organization, Board
└── public/            # built frontend, served via express.static (don't edit by hand)
```

## Data Model

Records are linked by MongoDB ObjectId reference, forming a hierarchy:

```
User
Organization  { title, description, admin (User id), members [User ids] }
Board         { ... , organizationId }
Issue         { title, status, boardId }
```

To find which organization an issue belongs to, the server traverses
`issue.boardId -> board.organizationId -> organization`.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set `JWT_SECRET` to a long random string:
   ```bash
   cp .env.example .env
   ```
3. Make sure MongoDB is running locally:
   ```bash
   brew services start mongodb-community
   ```
   The app connects to `mongodb://localhost:27017/Trello` unless `MONGODB_URI` is set.
4. Start the server:
   ```bash
   node trello.js
   ```
5. Open the app in your browser:
   ```
   http://localhost:3008
   ```

### Changing the frontend

With the server running, start Vite (it forwards API calls to port 3008):

```bash
cd client
npm install
npm run dev
```

Run `npm run build` in `client/` before committing. It writes the finished
files to `public/`, which is what the deployed app serves.

### Deploying (Render)

Set `MONGODB_URI` to a MongoDB Atlas connection string and `JWT_SECRET` to a
long random string. Build command:
`npm install`. Start command: `npm start`. Atlas must allow connections from
Render's IP addresses under Network Access.

## API Routes

### Public
| Method | Route      | Body                     | Description           |
|--------|------------|--------------------------|-----------------------|
| POST   | `/signup`  | `{ username, password }` | Create a new user     |
| POST   | `/signin`  | `{ username, password }` | Log in, returns a JWT |

### Protected (require a `token` header)
| Method | Route                              | Description                              |
|--------|------------------------------------|------------------------------------------|
| GET    | `/my-organization`                 | List organizations you belong to         |
| POST   | `/onboarding`                      | Create an organization (creator = admin) |
| GET    | `/onboarding?organizationId=`      | View an organization (admin only)        |
| POST   | `/add-member-to-organization`      | Add a member by username (admin only)    |
| DELETE | `/remove-member-from-organization` | Remove a member by username (admin only) |
| POST   | `/board`                           | Create a board under an organization     |
| GET    | `/board?organizationId=`           | List boards for an organization          |
| POST   | `/issues`                          | Create an issue on a board               |
| GET    | `/issues?boardId=`                 | List issues for a board                  |
| PUT    | `/issues`                          | Move an issue (`{ issueId, status }`)    |

## How Authentication Works

1. On signin, the server signs a JWT containing the user's id and returns it.
2. The frontend stores the token in `localStorage`.
3. Every request to a protected route sends the token in the `token` header.
4. `authMiddleware` verifies the token, extracts the user id, and attaches it to
   `req.userId` before the route runs. Identity always comes from the verified
   token — never from the request body.

## Author

Hari Prasaad — github.com/hariprasaad2000
