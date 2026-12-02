const express = require('express')
const { validateProfileUpdate } = require('./profile-validation')

function createProfileRouter(User) {
  const router = express.Router()

  router.use(express.json({ limit: '5kb' }))

  router.get('/', async (req, res) => {
    res.set('Cache-Control', 'no-store')
    const user = await User.findById(req.userId)
      .select('username bio avatarUrl profileVisibility')
      .lean()

    if (!user) return res.status(404).json({ error: 'Profile not found.' })
    return res.json({
      username: user.username,
      bio: user.bio ?? '',
      avatarUrl: user.avatarUrl ?? '',
      profileVisibility: user.profileVisibility ?? 'Friends-Only',
    })
  })

  router.put('/', async (req, res) => {
    res.set('Cache-Control', 'no-store')
    const { error, updates } = validateProfileUpdate(req.body)
    if (error) return res.status(400).json({ error })

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { returnDocument: 'after', runValidators: true },
    )
      .select('username bio avatarUrl profileVisibility')
      .lean()

    if (!user) return res.status(404).json({ error: 'Profile not found.' })
    return res.json({
      username: user.username,
      bio: user.bio ?? '',
      avatarUrl: user.avatarUrl ?? '',
      profileVisibility: user.profileVisibility ?? 'Friends-Only',
    })
  })

  router.use((error, _req, res, _next) => {
    if (error.status === 413) {
      return res.status(413).json({ error: 'Request is too large.' })
    }
    if (error.status === 400 || error.status === 415) {
      return res.status(error.status).json({ error: 'Send profile changes as JSON.' })
    }

    console.error('Profile request failed:', error.name, error.code ?? '')
    return res.status(500).json({ error: 'Could not update your profile. Please try again.' })
  })

  return router
}

module.exports = { createProfileRouter }
