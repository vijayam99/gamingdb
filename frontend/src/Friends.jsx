import { ArrowUpRight, Gamepad2, Inbox, Search, UserRound, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";

const navButton =
  "cursor-pointer rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400";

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
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:px-8 md:grid-cols-[auto_minmax(0,1fr)_auto] lg:px-12">
          <a
            href="/"
            className="inline-flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-white hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
          >
            <span className="grid size-10 place-items-center rounded-xl border border-violet-300/20 bg-violet-400/15 text-violet-200">
              <Gamepad2 className="size-5" aria-hidden="true" />
            </span>
            <span>GamingDB</span>
          </a>

          <nav
            aria-label="Primary"
            className="col-span-2 row-start-2 flex flex-wrap items-center gap-1 text-slate-300 md:col-span-1 md:col-start-2 md:row-start-1 md:ml-3"
          >
            <button type="button" onClick={onLibrary} className={navButton}>
              My Library
            </button>
            <button
              type="button"
              aria-current="page"
              className="cursor-default rounded-md bg-violet-400/15 px-3 py-2 text-sm font-medium text-violet-100 focus-visible:outline-2 focus-visible:outline-violet-400"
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

          <button
            type="button"
            onClick={onSignOut}
            className="col-start-2 row-start-1 cursor-pointer rounded-md border border-slate-800 px-3 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 md:col-start-3"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl items-start gap-5 px-5 py-8 sm:px-8 sm:py-11 lg:grid-cols-2 lg:px-12">
        <h1 className="rounded-3xl border border-violet-300/15 bg-slate-900 bg-linear-to-br from-violet-500/15 to-slate-900 p-5 text-3xl font-bold tracking-tight text-white sm:p-7 sm:text-4xl lg:col-span-2">
          Friends
        </h1>
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
            <Search className="size-5 text-violet-300" aria-hidden="true" />
            Find Players
          </h2>

          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              searchPlayers();
            }}
            className="flex flex-wrap gap-2"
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
              className="min-w-40 flex-1 rounded-lg border border-slate-600 bg-slate-950 px-3.5 py-2.5 text-white focus:border-violet-400 focus:outline-2 focus:outline-violet-400"
            />
            <button
              type="submit"
              disabled={searching}
              className="cursor-pointer rounded-lg bg-violet-300 px-4 py-2.5 font-semibold text-slate-950 hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-60"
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
              <ul className="mt-4 space-y-2">
                {results.map((player) => (
                  <li
                    key={player.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/50 p-3"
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
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
            <Inbox className="size-5 text-violet-300" aria-hidden="true" />
            Friend Requests
          </h2>
          {requestsError && (
            <p role="alert" className="mb-3 text-sm text-rose-300">
              {requestsError}
            </p>
          )}

          <div className="mb-3 rounded-xl border border-slate-800 bg-slate-950/45 p-3.5">
            <h3 className="mb-2 text-sm font-semibold text-slate-200">Incoming</h3>
            {requests.incoming.length === 0 ? (
              <p className="text-sm text-slate-400">No incoming requests.</p>
            ) : (
              <ul className="divide-y divide-slate-800">
                {requests.incoming.map((req) => (
                  <li
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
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

          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/45 p-3.5">
            <h3 className="mb-2 text-sm font-semibold text-slate-200">Sent</h3>
            {requests.sent.length === 0 ? (
              <p className="text-sm text-slate-400">No sent requests.</p>
            ) : (
              <ul className="divide-y divide-slate-800">
                {requests.sent.map((req) => (
                  <li
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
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
          </div>
        </section>
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
            <UsersRound className="size-5 text-violet-300" aria-hidden="true" /> My Friends
          </h2>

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
            <ul className="space-y-2">
              {friends.map((friend) => (
                <li
                  key={friend.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3"
                >
                  <span className="flex min-w-0 items-center gap-2.5 font-medium text-slate-100">
                    <span className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-violet-400/15">
                      <UserRound className="size-full p-1.5 text-violet-200" aria-hidden="true" />
                      {friend.avatarUrl && (
                        <img
                          src={friend.avatarUrl}
                          alt=""
                          onError={(event) => { event.currentTarget.hidden = true }}
                          className="absolute inset-0 size-full object-cover"
                        />
                      )}
                    </span>
                    <span className="wrap-break-word">{friend.username}</span>
                  </span>
                  <a
                    href={`/friend-profile.html?friend=${encodeURIComponent(friend.username)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-sm font-semibold text-violet-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-violet-300"
                  >
                    View Profile
                    <ArrowUpRight className="size-4" aria-hidden="true" />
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
