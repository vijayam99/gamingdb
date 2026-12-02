// Author: James Finn
// **************************************************
// Purpose: Used for getting json data from Steam API doesn't create own express server, will be used in index.js
// **************************************************
// Inputs: SteamID64(found on steam profile page)
// **************************************************
// Returns:
// ***Profile must be public***
// json object with steamId:username ,profileUrl, appID(game), playtimeHours, achievements%, review(if there is one)

const express = require('express')
const Game = require('./game')
const router = express.Router()
const STEAM_API_KEY = process.env.STEAM_API_KEY // has to be in .env file in backend folder

const STEAM_API =
  'https://api.steampowered.com'

// **************************************************
// Steam API helper
// **************************************************

async function steamRequest(endpoint, params = {}, signal) {
  const url = new URL(`${STEAM_API}/${endpoint}`)

  url.searchParams.set('key', STEAM_API_KEY)

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }

  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(`Steam API returned ${response.status}`)
  }

  return response.json()
}

// **************************************************
// Find a user's review for a specific game
// **************************************************

async function findUserReview(appId, steamId) {
  let cursor = '*'

  // Limit the number of pages searched.
  const maxPages = 10

  for (let page = 0; page < maxPages; page++) {
    const url = new URL(
      `https://store.steampowered.com/appreviews/${appId}`
    )

    url.searchParams.set('json', '1')
    url.searchParams.set('filter', 'recent')
    url.searchParams.set('language', 'all')
    url.searchParams.set('review_type', 'all')
    url.searchParams.set('purchase_type', 'all')
    url.searchParams.set('num_per_page', '100')
    url.searchParams.set('cursor', cursor)

    const response = await fetch(url)

    if (!response.ok) {
      console.warn(
        'Steam review request failed:',
        response.status
      )

      return null
    }

    const data = await response.json()

    const reviews = data.reviews || []

    const userReview = reviews.find(
      review => review.author?.steamid === steamId
    )

    if (userReview) {
      return {
        text: userReview.review,

        rating: userReview.voted_up
          ? 'Positive'
          : 'Negative',

        recommended: userReview.voted_up,

        playtimeAtReview:
          userReview.author.playtime_at_review,

        createdAt:
          userReview.timestamp_created,

        updatedAt:
          userReview.timestamp_updated
      }
    }

    if (!data.cursor || data.cursor === cursor) {
      break
    }

    cursor = data.cursor
  }

  return null
}

// **************************************************
// Achievement helper (never throws)
// **************************************************

async function getAchievements(steamId, appId, signal) {
  try {
    const data = await steamRequest(
      'ISteamUserStats/GetPlayerAchievements/v1/',
      { steamid: steamId, appid: appId, l: 'english' },
      signal
    )

    const list = data.playerstats?.achievements

    if (!Array.isArray(list)) {
      return { achievements: null, error: 'Game has no achievements.' }
    }

    const total = list.length
    const unlocked = list.filter(a => a.achieved === 1).length

    return {
      achievements: {
        unlocked,
        total,
        percentage: total > 0
          ? Number(((unlocked / total) * 100).toFixed(2))
          : null
      },
      error: null
    }
  } catch (error) {
    if (!signal?.aborted) console.warn('Achievement data unavailable:', appId, error.message)
    return { achievements: null, error: error.message }
  }
}

// **************************************************
// Run an async function over a list, a few at a time
// **************************************************

async function mapWithLimit(items, limit, fn) {
  const results = new Array(items.length)
  let next = 0

  async function worker() {
    while (next < items.length) {
      const index = next++
      results[index] = await fn(items[index])
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker)
  )

  return results
}

// Vijayam Gupta: Bound live Steam lookups so a slow provider can't hold up a friend profile.
async function getLibraryAchievements(games) {
  const signal = AbortSignal.timeout(4000)
  return mapWithLimit(games, 8, async ({ steamId, steamAppId, source }) => {
    if (!STEAM_API_KEY || source !== 'steam' || !steamId || !steamAppId || signal.aborted) return null

    const { achievements } = await getAchievements(steamId, steamAppId, signal)
    return achievements?.total ? achievements : null
  })
}

function steamCoverUrl(appId) {
  return `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/header.jpg`
}

// **************************************************
// GET game information from a Steam library
// **************************************************

router.get('/game/:steamId/:appId', async (req, res) => {
  try {
    const { steamId, appId } = req.params

    // Validate SteamID64
    if (!/^\d{17}$/.test(steamId)) {
      return res.status(400).json({
        error: 'Invalid SteamID64.'
      })
    }

    // Validate AppID
    if (!/^\d+$/.test(appId)) {
      return res.status(400).json({
        error: 'Invalid Steam AppID.'
      })
    }

    if (!STEAM_API_KEY) {
      return res.status(500).json({
        error: 'Steam API key is not configured.'
      })
    }

    // Get Steam profile

    const profileData = await steamRequest(
      'ISteamUser/GetPlayerSummaries/v2/',
      {
        steamids: steamId
      }
    )

    const player =
      profileData.response?.players?.[0]

    if (!player) {
      return res.status(404).json({
        error: 'Steam profile not found.'
      })
    }

    // Steam visibility state 3 means public.
    if (player.communityvisibilitystate !== 3) {
      return res.status(403).json({
        error: 'Steam profile is private.',
        publicProfileRequired: true
      })
    }

    // Get owned games and playtime

    const ownedGamesData = await steamRequest(
      'IPlayerService/GetOwnedGames/v1/',
      {
        steamid: steamId,
        include_appinfo: '1',
        include_played_free_games: '1'
      }
    )

    const ownedGames =
      ownedGamesData.response?.games

    if (!Array.isArray(ownedGames)) {
      return res.status(403).json({
        error: 'Steam game details are private or unavailable.',
        gameLibraryPublicRequired: true
      })
    }

    const game = ownedGames.find(
      ownedGame => ownedGame.appid === Number(appId)
    )

    if (!game) {
      return res.status(404).json({
        error: 'Game not found in the visible Steam library.'
      })
    }

    const playtimeMinutes =
      game.playtime_forever || 0

    // 3. Get achievement stats (if any)
    const { achievements, error: achievementsError } =
      await getAchievements(steamId, appId)


    // Get the user's review, if possible. 
    // This is a separate request to the Steam store, 
    // not the API, and may fail if the review is not public or if the game has no reviews.

    let review = null

    try {
      review = await findUserReview(
        Number(appId),
        steamId
      )
    } catch (error) {
      console.warn(
        'Review data unavailable:',
        error.message
      )
    }

    // Return combined data

    return res.json({
      steamId: player.steamid,
      username: player.personaname,
      avatar: player.avatarfull,
      profileUrl: player.profileurl,

      game: {
        appId: Number(appId),
        name: game.name,

        playtimeMinutes,

        playtimeHours: Number(
          (playtimeMinutes / 60).toFixed(2)
        ),

        achievements,
        achievementsError,

        review
      }
    })
  } catch (error) {
    console.error('Steam API error:', error.message)

    return res.status(500).json({
      error: 'Failed to retrieve Steam data.'
    })
  }
})

router.get('/library/:steamId', async (req, res) => {
  try {
    const { steamId } = req.params

    if (!/^\d{17}$/.test(steamId)) {
      return res.status(400).json({ error: 'Invalid SteamID64.' })
    }

    if (!STEAM_API_KEY) {
      return res.status(500).json({ error: 'Steam API key is not configured.' })
    }

    const profileData = await steamRequest(
      'ISteamUser/GetPlayerSummaries/v2/',
      { steamids: steamId }
    )

    const player = profileData.response?.players?.[0]

    if (!player) {
      return res.status(404).json({ error: 'Steam profile not found.' })
    }

    if (player.communityvisibilitystate !== 3) {
      return res.status(403).json({
        error: 'Steam profile is private.',
        publicProfileRequired: true
      })
    }

    const ownedGamesData = await steamRequest(
      'IPlayerService/GetOwnedGames/v1/',
      {
        steamid: steamId,
        include_appinfo: '1',
        include_played_free_games: '1'
      }
    )

    const ownedGames = ownedGamesData.response?.games

    if (!Array.isArray(ownedGames)) {
      return res.status(403).json({
        error: 'Steam game details are private or unavailable.',
        gameLibraryPublicRequired: true
      })
    }

    // Most played first.
    const sorted = [...ownedGames].sort(
      (a, b) => (b.playtime_forever || 0) - (a.playtime_forever || 0)
    )

    // Achievements need one Steam request per game, so only look up games
    // that have been played, and only a few at a time.
    const games = await mapWithLimit(sorted, 8, async (game) => {
      const playtimeMinutes = game.playtime_forever || 0

      let achievements = null
      let achievementsError = null

      if (playtimeMinutes > 0) {
        ;({ achievements, error: achievementsError } =
          await getAchievements(steamId, game.appid))
      } else {
        achievementsError = 'Not played yet.'
      }

      return {
        appId: game.appid,
        name: game.name,
        iconUrl: game.img_icon_url
          ? `https://media.steampowered.com/steamcommunity/public/images/apps/${game.appid}/${game.img_icon_url}.jpg`
          : null,
        playtimeMinutes,
        playtimeHours: Number((playtimeMinutes / 60).toFixed(2)),
        achievements,
        achievementsError
      }
    })

    return res.json({
      steamId: player.steamid,
      username: player.personaname,
      avatar: player.avatarfull,
      profileUrl: player.profileurl,
      gameCount: games.length,
      games
    })
  } catch (error) {
    console.error('Steam library error:', error.message)

    return res.status(500).json({ error: 'Failed to retrieve Steam library.' })
  }
})

// **************************************************
// POST selected Steam games into the user's profile (database)
// Body: { steamId, appIds: [number, ...] }
// Requires requireUser (uses req.userId).
// Names and hours come from Steam again, not from the browser.
// **************************************************

router.post('/import', express.json({ limit: '100kb' }), async (req, res) => {
  try {
    const { steamId, appIds } = req.body ?? {}

    if (typeof steamId !== 'string' || !/^\d{17}$/.test(steamId)) {
      return res.status(400).json({ error: 'Invalid SteamID64.' })
    }

    if (
      !Array.isArray(appIds) ||
      appIds.length === 0 ||
      appIds.length > 5000 ||
      !appIds.every(id => Number.isInteger(id) && id > 0)
    ) {
      return res.status(400).json({ error: 'Select at least one game to add.' })
    }

    if (!STEAM_API_KEY) {
      return res.status(500).json({ error: 'Steam API key is not configured.' })
    }

    const ownedGamesData = await steamRequest(
      'IPlayerService/GetOwnedGames/v1/',
      { steamid: steamId, include_appinfo: '1', include_played_free_games: '1' }
    )

    const ownedGames = ownedGamesData.response?.games

    if (!Array.isArray(ownedGames)) {
      return res.status(403).json({
        error: 'Steam game details are private or unavailable.',
        gameLibraryPublicRequired: true
      })
    }

    const wanted = new Set(appIds)
    const picked = ownedGames.filter(game => wanted.has(game.appid))

    if (picked.length === 0) {
      return res.status(404).json({ error: 'None of the selected games were found in that library.' })
    }

    // Skip games already on this user's profile (any source).
    const existing = await Game.find({
      user: req.userId,
      gameName: { $in: picked.map(game => game.name) }
    }).select('gameName gameImage source +steamId +steamAppId').lean()

    const existingNames = new Set(existing.map(game => game.gameName))

    const docs = picked
      .filter(game => !existingNames.has(game.name))
      .map(game => {
        const hours = Math.round((game.playtime_forever || 0) / 60)

        return {
          user: req.userId,
          gameName: game.name,
          platform: 'PC',
          hours,
          // Assumption: change these labels to match your app's statuses.
          completionStatus: hours > 0 ? 'Playing' : 'Backlog',
          rating: 0,
          gameImage: steamCoverUrl(game.appid),
          source: 'steam',
          steamId,
          steamAppId: game.appid,
        }
      })

    if (docs.length > 0) {
      await Game.insertMany(docs)
    }

    // Vijayam Gupta: Re-import can fill in legacy Steam IDs without changing saved progress or ratings.
    const appIdsByCover = new Map(picked.map(game => [steamCoverUrl(game.appid), game.appid]))
    const legacyUpdates = existing.flatMap(entry => {
      const steamAppId = appIdsByCover.get(entry.gameImage)
      if (entry.source !== 'steam' || entry.steamId || entry.steamAppId || !steamAppId) return []

      return [{
        updateOne: {
          filter: { _id: entry._id, user: req.userId, steamId: null, steamAppId: null },
          update: { $set: { steamId, steamAppId } },
        },
      }]
    })
    const backfilled = legacyUpdates.length ? (await Game.bulkWrite(legacyUpdates)).modifiedCount : 0

    return res.status(201).json({
      added: docs.length,
      skipped: picked.length - docs.length,
      backfilled,
    })
  } catch (error) {
    console.error('Steam import error:', error.message)

    return res.status(500).json({ error: 'Failed to add games to your profile.' })
  }
})

module.exports = router
module.exports.getLibraryAchievements = getLibraryAchievements
