import { Gamepad2 } from "lucide-react";
import { useEffect, useState } from "react";

const navButton =
  "cursor-pointer hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-violet-400";

export default function Friends({ onLibrary, onEditProfile, onSignOut }) {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState({ incoming: [], sent: [] });
  const [requestsError, setRequestsError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0); // make friends list reload on refresh
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searchError, setSearchError] = useState("");
  const [searching, setSearching] = useState(false);

  // Load the friends list once when the page opens
  useEffect(() => {
    const controller = new AbortController();

    async function loadFriends() {
      try {
        const response = await fetch("/api/friends", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Could not load friends");
        const data = await response.json();
        if (!controller.signal.aborted) setFriends(data);
      } catch {
        if (!controller.signal.aborted)
          setError("Could not load your friends. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadFriends();
    return () => controller.abort();
  }, [refreshKey]);

  // Load incoming and sent pending requests
  useEffect(() => {
    const controller = new AbortController();

    async function loadRequests() {
      try {
        const response = await fetch("/api/friends/requests", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Could not load requests");
        const data = await response.json();
        if (!controller.signal.aborted) setRequests(data);
      } catch {
        if (!controller.signal.aborted)
          setRequestsError("Could not load friend requests. Please try again.");
      }
    }

    loadRequests();
    return () => controller.abort();
  }, [refreshKey]);

  // Accept, decline, or cancel a request, then reload both lists
  async function respond(id, action) {
    setBusyId(id);
    setRequestsError("");
    try {
      const response = await fetch(`/api/friends/requests/${id}/${action}`, {
        method: "PUT",
      });
      if (!response.ok) {
        const result = await response.json();
        setRequestsError(result.error || "Could not update the request.");
        return;
      }
      setRefreshKey((key) => key + 1);
    } catch {
      setRequestsError("Could not reach the server. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  // Search players by username; labels come from the backend
  async function searchPlayers(text = query) {
    const q = text.trim();
    if (!q) return;
    setSearching(true);
    setSearchError("");
    try {
      const response = await fetch(
        `/api/friends/search?q=${encodeURIComponent(q)}`,
        { cache: "no-store" },
      );
      if (!response.ok) throw new Error("Search failed");
      setResults(await response.json());
    } catch {
      setSearchError("Could not search players. Please try again.");
    } finally {
      setSearching(false);
    }
  }

  // Send a friend request, then refresh search labels and the request lists
  async function addFriend(username) {
    setSearchError("");
    try {
      const response = await fetch("/api/friends/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      if (!response.ok) {
        const result = await response.json();
        setSearchError(result.error || "Could not send the request.");
        return;
      }
      setRefreshKey((key) => key + 1);
      searchPlayers();
    } catch {
      setSearchError("Could not reach the server. Please try again.");
    }
  }

  return (
    <div className="min-h-svh bg-slate-950 font-sans text-slate-100 antialiased [color-scheme:dark]">
      {/* Same header as My Library, with Friends as the active tab */}
      <header className="border-b border-slate-800/80">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-6">
            <a
              href="/"
              className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-violet-500/15 text-violet-300">
                <Gamepad2 className="size-5" aria-hidden="true" />
              </span>
              <span>GamingDB</span>
            </a>

            <nav
              aria-label="Primary"
              className="flex items-center gap-5 text-sm font-medium text-slate-300"
            >
              <button type="button" onClick={onLibrary} className={navButton}>
                My Library
              </button>
              <button
                type="button"
                aria-current="page"
                className="cursor-default text-white"
              >
                Friends
              </button>
              <button
                type="button"
                onClick={onEditProfile}
                className={navButton}
              >
                Profile
              </button>
            </nav>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="cursor-pointer rounded-md text-sm font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-7 sm:px-8 sm:py-11">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Friends
        </h1>
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Find Players
          </h2>

          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              searchPlayers();
            }}
            className="flex gap-2"
          >
            <label htmlFor="player-search" className="sr-only">
              Search by username
            </label>
            <input
              id="player-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by username"
              autoComplete="off"
              className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-white focus:border-violet-400 focus:outline-2 focus:outline-violet-400"
            />
            <button
              type="submit"
              disabled={searching}
              className="cursor-pointer rounded-lg bg-violet-300 px-4 py-2 font-semibold text-slate-950 hover:bg-violet-200 disabled:opacity-60"
            >
              {searching ? "Searching…" : "Search"}
            </button>
          </form>

          {searchError && (
            <p role="alert" className="mt-3 text-sm text-rose-300">
              {searchError}
            </p>
          )}

          {results &&
            (results.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">No players found.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-800">
                {results.map((player) => (
                  <li
                    key={player.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <span className="font-medium text-slate-100">
                      {player.username}
                    </span>
                    {player.label === "Add Friend" ? (
                      <button
                        type="button"
                        onClick={() => addFriend(player.username)}
                        className="cursor-pointer rounded-lg bg-violet-300 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-violet-200"
                      >
                        Add Friend
                      </button>
                    ) : (
                      <span className="text-sm text-slate-400">
                        {player.label === "Respond"
                          ? "Sent you a request"
                          : player.label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ))}
        </section>
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Friend Requests
          </h2>
          {requestsError && (
            <p role="alert" className="mb-3 text-sm text-rose-300">
              {requestsError}
            </p>
          )}

          <h3 className="mb-2 text-sm font-medium text-slate-400">Incoming</h3>
          {requests.incoming.length === 0 ? (
            <p className="mb-5 text-sm text-slate-500">No incoming requests.</p>
          ) : (
            <ul className="mb-5 divide-y divide-slate-800">
              {requests.incoming.map((req) => (
                <li
                  key={req.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <span className="font-medium text-slate-100">{req.from}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => respond(req.id, "accept")}
                      className="cursor-pointer rounded-lg bg-violet-300 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-violet-200 disabled:opacity-60"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      disabled={busyId === req.id}
                      onClick={() => respond(req.id, "decline")}
                      className="cursor-pointer rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
                    >
                      Decline
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <h3 className="mb-2 text-sm font-medium text-slate-400">Sent</h3>
          {requests.sent.length === 0 ? (
            <p className="text-sm text-slate-500">No sent requests.</p>
          ) : (
            <ul className="divide-y divide-slate-800">
              {requests.sent.map((req) => (
                <li
                  key={req.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <span className="font-medium text-slate-100">
                    {req.to}{" "}
                    <span className="text-sm text-slate-500">(pending)</span>
                  </span>
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => respond(req.id, "cancel")}
                    className="cursor-pointer rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-white">My Friends</h2>

          {loading ? (
            <p role="status" className="text-slate-400">
              Loading friends…
            </p>
          ) : error ? (
            <p role="alert" className="text-rose-300">
              {error}
            </p>
          ) : friends.length === 0 ? (
            <p className="text-slate-400">
              No friends yet. Find players to add some.
            </p>
          ) : (
            <ul className="divide-y divide-slate-800">
              {friends.map((friend) => (
                <li
                  key={friend.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <span className="font-medium text-slate-100">
                    {friend.username}
                  </span>
                  <a
                    href={`/friend-profile.html?friend=${encodeURIComponent(friend.username)}`}
                    className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-semibold hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300"
                  >
                    View Profile
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
