# GamingDB

GamingDB is a game library and social prototype built by Team 04 for ICSI 418Y Software Engineering. Players can create an account, build a game library manually or through Steam, and view libraries shared by their friends.

**Team 04** — Zachary Casso, James Corino, James Finn, Vijayam Gupta, and Eric Maizner.

## Prerequisites
 
- [Node.js](https://nodejs.org/) 20 or newer (includes npm)
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, with your IP address allowed under Network Access
- A Steam Web API key (see [Configuration](#configuration))
 
## Installation
 
Clone the repository, then install dependencies for each part. Run these in two steps.
 
```bash
git clone https://github.com/YOUR_ORG/YOUR_REPO.git
cd YOUR_REPO
```
 
**Backend**
 
```bash
cd backend
npm install
```
 
**Frontend** (from the repository root)
 
```bash
cd frontend
npm install
```
 
## Configuration
 
The backend reads its settings from a `.env` file in the `backend/` folder.
 
1. Create the file:
 
   ```bash
   cd backend
   cp .env.example .env     # macOS / Linux
   copy .env.example .env   # Windows (Command Prompt)
   ```
 
   If there is no `.env.example`, create `backend/.env` by hand.
 
2. Put your own values in it, using the template below.
 
```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/
STEAM_API_KEY=YOUR_STEAM_API_KEY
PORT=5000
NODE_ENV=development
```
 
### Environment variables
 
| Variable | Used by | Example placeholder | Notes |
|---|---|---|---|
| `MONGODB_URI` | Backend | `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/` | Required. The app uses the `gamingdb` database. |
| `STEAM_API_KEY` | Backend | `YOUR_STEAM_API_KEY` | Required for Steam import. Created at [steamcommunity.com/dev/apikey](https://steamcommunity.com/dev/apikey). |
| `PORT` | Backend | `5000` | Optional. Defaults to `5000`. |
| `NODE_ENV` | Backend | `development` | Set to `production` to send cookies only over HTTPS. |


## Prototype progress

Snapshot of `main` at [`2ebec03`](https://github.com/vijayam99/gamingdb/commit/2ebec03336747b1b82c7a20dde94544bbaf1c6a5). The prototype uses React and Vite, an Express API, and MongoDB Atlas.

- **Account access.** Signup, login, session persistence after refresh, and logout are in place. Sign-in opens **My Library**. [Account PR](https://github.com/vijayam99/gamingdb/pull/4) · [Library integration PR](https://github.com/vijayam99/gamingdb/pull/8)
- **Manual library.** Players can add games and see saved entries in **My Library**. The team tested required-field and duplicate handling.
- **Steam.** Players can preview a public Steam library, select games to save, and see playtime and available achievement counts. A teammate reported importing three selected games. [Steam import commit](https://github.com/vijayam99/gamingdb/commit/1ccfa507aa1cd8d3e850c049d2934f90c4652049)
- **Friends and shared profiles.** The API supports player search and friend requests. The read-only profile loads real saved games. A two-account test confirmed that a friends-only library stayed hidden before and during a pending request and appeared after acceptance. [Friend requests PR](https://github.com/vijayam99/gamingdb/pull/5) · [Friend profiles PR](https://github.com/vijayam99/gamingdb/pull/9)

### Who’s working on what

| Teammate | Workstream | Current handoff |
| --- | --- | --- |
| Zachary Casso | Profile editing (US-01) | Finish the edit form and verify that changes save and invalid bios and avatars are rejected. |
| James Corino | Player search and friend requests (US-06) | The backend is merged. The browser flow for search, send, and accept still needs to be connected and tested. |
| James Finn | Steam library import and Steam data (US-02, US-04) | The import and Steam preview are integrated. Verify re-import, private-library handling, and playtime and achievements on saved entries. |
| Vijayam Gupta | Project setup, account access, library integration, and read-only friend profiles (US-07) | The two-account privacy test passed. Signed-in public-profile access and live Steam achievements still need verification. |
| Eric Maizner | Manual game entry and My Library (US-03) | The form, API, and library screen are integrated. Check the required-field highlighting against the acceptance criteria. |

**Ownership to confirm:** Editing and clearing progress and ratings (US-05), and signed-out public profiles (US-08).

### MVP checklist

Milestone 4 targets **at least 5 of the 8 MVP stories**. The status below reflects code and reported tests on the snapshot above. Use the Milestone 2 acceptance criteria to determine the final completion count in the prototype report.

| Story | Current progress | What remains |
| --- | --- | --- |
| US-01 · Personalized profiles | Profile editing supports bios, visibility, HTTPS avatar URLs, and PNG/JPEG/WebP/GIF uploads up to 1 MB. Uploaded avatars are saved with the profile. | Verify profile changes and invalid avatar uploads through the complete browser/API flow. |
| US-02 · Steam library import | The import screen supports selecting and saving games. A live import was reported. | Verify re-import behavior and the private-library and Steam-unavailable cases on the merged app. |
| US-03 · Manual game entry | The form and API are connected. Saved games appear in My Library. The form rejects blank fields and the API rejects duplicate title/platform pairs. | Check that the form highlights each missing field as specified in Milestone 2. |
| US-04 · Steam stats and achievements | The Steam preview displays playtime and achievement counts when available. Shared-profile achievement lookup was tested with mocked Steam responses. | Verify live Steam results and how available and unavailable data appear on saved library entries. |
| US-05 · Game progress and ratings | A player can choose an initial progress status when adding a game. | Connect **View / Rate** to editing, saving, and clearing progress and ratings on existing games. |
| US-06 · Search and friend requests | Search, send, accept, decline, cancel, and list routes are merged. The PR reports API tests with three accounts. | Connect a browser screen for searching, sending, and accepting requests. |
| US-07 · Read-only friend profiles | The Friends tab links to access-checked friend profiles showing available bio, avatar, games, progress, ratings, and achievements. The friends-only flow passed the two-account test. | Verify signed-in public-profile access and live Steam achievements on the merged app. |
| US-08 · Public profiles for visitors | The current profile API requires a signed-in session. | Add signed-out access to public profiles, with login prompts for restricted profiles and protected actions. |

## Run locally

Use Node.js 24, the version used during development. Clone the repository, then follow the database and backend steps below.

## Database setup for teammates

GamingDB uses a shared MongoDB Atlas database for development. Use test data because changes are visible to everyone on the team.

1. **Add your current IP in Atlas.** On the laptop and network you'll use for GamingDB, sign in to [MongoDB Atlas](https://cloud.mongodb.com/) with your own email. Open **GamingDB → Database & Network Access → IP Access List → Add IP Address**. Click **Add Current IP Address**, then **Confirm**.

2. **Get your connection string.** Go to **Clusters → Cluster0 → Connect → Drivers → Node.js** and copy the connection string template. Replace its username and password placeholders with your own database credentials. If you don't know your database password, go to **Database & Network Access → Database Users**, click **Edit** next to your own database user, and set a new password. If you can't access the GamingDB project or these settings, ask Vijayam.

3. **Install the backend dependencies.** Open a terminal in the `gamingdb` repo folder.

   **Windows PowerShell**

   ```powershell
   cd backend
   npm.cmd ci
   ```

   **macOS Terminal**

   ```bash
   cd backend
   npm ci
   ```

4. **Create your `.env` file.** In VS Code, create `backend/.env` next to `index.js` and paste your completed connection string:

   ```dotenv
   MONGODB_URI="paste-your-completed-Atlas-connection-string-here"
   ```

   Keep `.env` and your connection string private and out of GitHub.

5. **Start the backend.** Run this from the `backend` folder on Windows or macOS:

   ```sh
   node --env-file=.env index.js
   ```

6. **Check the connection.** Look for `Connected to MongoDB` in the terminal. Leave the server running and open [http://127.0.0.1:5000/api/health](http://127.0.0.1:5000/api/health). You should see `{"status":"ok"}`.

### Start the frontend

Leave the backend running. Open a second terminal at the repository root.

**Windows PowerShell**

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

**macOS Terminal**

```bash
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. The frontend forwards API requests to the backend on port `5000`. Sign in with a test account to open **My Library**.

### Enable Steam features

For Steam import, add your Steam Web API key to your local `backend/.env` and restart the backend.

```dotenv
STEAM_API_KEY="your-steam-web-api-key"
```

Keep your key private. Use a Steam account with public game details for the import walkthrough.
