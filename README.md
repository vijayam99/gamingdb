# GamingDB

GamingDB is a game library and social web app built by Team 04 for ICSI 418Y Software Engineering at the University at Albany. Players can organize their games, import selected titles from Steam, and share their libraries with friends.

## Features on main

| Story | What the app supports |
| --- | --- |
| US-01 · Personalized profiles | Edit your bio and visibility. Use an HTTPS avatar link or upload a PNG, JPEG, WebP, or GIF up to 1 MiB. |
| US-02 · Steam library import | Enter a SteamID64 with public game details, preview the library, and select which games to save. Existing entries are skipped. |
| US-03 · Manual game entry | Add games by title and platform. The API rejects duplicate title and platform combinations. |
| US-04 · Steam stats and achievements | The import preview shows playtime and achievements when Steam supplies them. Shared profiles can show available achievements for imported games. Live achievement display on saved games still needs verification. |
| US-05 · Game ratings and progress | Set an initial progress status when adding a game. Save or remove ratings in **View / Rate**. Editing progress from that screen is proposed in [PR #14](https://github.com/vijayam99/gamingdb/pull/14). |
| US-06 · Search and friend requests | Search by username, send requests, accept or decline incoming requests, and cancel outgoing requests in the Friends tab. |
| US-07 · Friend profiles | Open an accepted friend's read-only library to see their saved games, progress, and available ratings. A two-account test confirmed that a friends-only library stayed hidden until the request was accepted. |
| US-08 · Public profiles | Open a public profile link while signed out. A friends-only profile hides the shared library and offers a sign-in link. |

Players can sign up, log in, and log out. The final UI refresh added a signed-out homepage with a sample library and updated the library, manual entry, Friends, and profile screens.

The Steam import uses a public SteamID64 and does not verify Steam account ownership. Game recommendations (US-09) and Epic Games or GOG integrations (US-10) were stretch goals.

## Technology

The frontend uses React, Vite, Tailwind CSS, and Lucide React. The API uses Node.js and Express. Mongoose stores users, sessions, friend requests, and library entries in MongoDB Atlas. Authentication uses scrypt password hashing and HTTP-only session cookies.

## Run locally

Use Node.js 24, npm, Git, and a MongoDB Atlas connection string. If you use the team’s Atlas project, ask a project maintainer for access and add your current IP to the Atlas IP access list. Use test accounts on the shared development database.

```sh
git clone https://github.com/vijayam99/gamingdb.git
cd gamingdb
```

Create `backend/.env` next to `index.js`. Replace the placeholders with your own values. Keep `.env` out of Git.

```dotenv
MONGODB_URI="mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/"
STEAM_API_KEY="YOUR_STEAM_API_KEY"
PORT=5000
NODE_ENV=development
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Required database connection. The app uses the `gamingdb` database. |
| `STEAM_API_KEY` | Required for Steam import and live Steam data. Get a key from the [Steam Web API page](https://steamcommunity.com/dev/apikey). |
| `PORT` | Optional backend port. Defaults to `5000`. Keep it at `5000` for the default Vite proxy. |
| `NODE_ENV` | Use `development` locally. In `production`, the session cookie requires HTTPS. |

### Start the backend

From the repository root:

```sh
cd backend
npm ci
node --env-file=.env index.js
```

On Windows PowerShell, use `npm.cmd ci` if PowerShell blocks `npm`. Leave this terminal running and open [http://127.0.0.1:5000/api/health](http://127.0.0.1:5000/api/health). The response should be `{"status":"ok"}`.

### Start the frontend

Open a second terminal at the repository root:

```sh
cd frontend
npm ci
npm run dev
```

On Windows PowerShell, use `npm.cmd ci` and `npm.cmd run dev` if needed. Open the URL Vite prints, usually [http://localhost:5173](http://localhost:5173). Vite forwards API requests to the backend on port `5000`.

Run `npm run build` and `npm run lint` from `frontend` to check the frontend. The production build includes the homepage and the standalone profile page.

## Try the core workflows

- **Registered player.** Create a test account. Open **My Library → Add Game Manually** and add a game such as *Celeste* on PC.
- **Accepted friend.** Create a second account. Set the first profile to **Friends only**, then search for it in the **Friends** tab and send a request from the second account. Accept the request from the first account. In the second account, open **Friends → View Profile** to see the shared library.
- **Visitor.** Set the first profile to **Public**. In a private browser window, open `http://localhost:5173/friend-profile.html?friend=TEST_USERNAME`, replacing the username and port as needed. Confirm the games appear while signed out. Switch the profile to **Friends only** in the signed-in window and refresh the visitor tab to see the privacy notice.
- **Steam import.** With a Steam API key configured, choose **My Library → Import from Steam**, enter a SteamID64 with public game details, and select a few games to save.

## Team 04

| Contributor | Main contributions |
| --- | --- |
| Zachary Casso | Profile editing, avatar uploads, friend-profile navigation, and database design. |
| James Corino | Friend-request API, player search, Friends tab, and friendship testing. |
| James Finn | Steam import, playtime, and achievements. |
| Vijayam Gupta | Repository and application setup, account access, library integration, read-only friend profiles, visitor access, and UI refresh. |
| Eric Maizner | Manual entry, library UI, rating controls, and game editing work. |
