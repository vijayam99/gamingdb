const express = require('express')
const mongoose = require('mongoose')

const allowedPlatforms = ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Other']
const allowedStatuses = ['Not started', 'Backlog', 'Playing', 'Completed']

const LibraryEntry = require('./game')
const { getLibraryAchievements } = require('./steam-route')

const router = express.Router()
const parseLibraryJson = express.json({ limit: '16kb' })

// Logged-in user's id is req.userId

// GET /api/library
router.get('/', async (req, res) =>
{
    try
    {
        const rawEntries = await LibraryEntry.find({ user: req.userId })
            .select('+steamId +steamAppId')
            .sort({ createdAt: -1 })
            .lean()

        const achievementList = await getLibraryAchievements(rawEntries)

        const entries = rawEntries.map((entry, index) =>
        {
            const { steamId, steamAppId, ...publicEntry } = entry
            return {
                ...publicEntry,
                achievements: achievementList[index] || null,
            }
        })

        return res.json({ entries })
    }
    catch (err)
    {
        console.error('Error loading library:', err)
        return res.status(500).json({ error: 'Could not load game library.' })
    }
})

// POST /api/library
router.post('/', parseLibraryJson, async (req, res) =>
{
    const { gameName, platform, hours, completionStatus, gameImage } = req.body ?? {}

    const cleanName = typeof gameName === 'string' ? gameName.trim() : ''
    if (!cleanName || cleanName.length > 120)
        return res.status(400).json({ error: 'Game title is required (max 120 characters).' })

    if (!allowedPlatforms.includes(platform))
        return res.status(400).json({ error: 'Select a valid platform.' })
    
    const numericHours = hours === undefined || hours === '' ? 0 : Number(hours)
    if (!Number.isFinite(numericHours) || numericHours < 0)
        return res.status(400).json({ error: 'Hours played must be 0 or greater.' })
    
    const status = completionStatus || 'Not started'
    if (!allowedStatuses.includes(status))
        return res.status(400).json({ error: 'Invalid completion status.' })
    
    const cleanImage = typeof gameImage === 'string' ? gameImage.trim() : ''
    if (cleanImage && !/^https?:\/\/.+/i.test(cleanImage))
        return res.status(400).json({ error: 'Cover image must be a valid http or https URL.' })
    
    try
    {
        const entry = await LibraryEntry.create(
        {
            user: req.userId,
            gameName: cleanName,
            platform,
            hours: numericHours,
            completionStatus: status,
            gameImage: cleanImage,
            source: 'manual',
        })

        return res.status(201).json({ entry })
    }
    catch (error)
    {
        if (error.code === 11000)
            return res.status(409).json({ error: 'This game is already in your library for that platform.' })
        
        throw error
    }
})

router.patch('/:id', async (req, res) =>
{
    try
    {
        if (!mongoose.Types.ObjectId.isValid(req.params.id))
            return res.status(400).json({ error: 'Invalid game ID.' })
        

        const updates = {}

        if (req.body.rating !== undefined)
        {
            const numericRating = Number(req.body.rating)
            if (Number.isNaN(numericRating) || numericRating < 0 || numericRating > 5)
                return res.status(400).json({ error: 'Rating must be between 0 and 5.' })
            
            updates.rating = numericRating
        }

        if (req.body.hours !== undefined)
        {
            const numericHours = Number(req.body.hours)
            if (Number.isNaN(numericHours) || numericHours < 0)
                return res.status(400).json({ error: 'Hours played must be 0 or greater.' })
            
            updates.hours = numericHours
        }

        if (req.body.completionStatus !== undefined)
        {
            if (!allowedStatuses.includes(req.body.completionStatus))
                return res.status(400).json({ error: 'Invalid completion status.' })
            
            updates.completionStatus = req.body.completionStatus
        }

        if (req.body.gameImage !== undefined)
            updates.gameImage = String(req.body.gameImage).trim()
        

        const updated = await LibraryEntry.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            { $set: updates },
            { new: true, runValidators: true }
        )

        if (!updated)
            return res.status(404).json({ error: 'Game not found in your library.' })
        

        return res.json({ entry: updated })
    }
    catch (err)
    {
        console.error('Error updating game:', err)
        return res.status(500).json({ error: 'Could not update game.' })
    }
})

router.delete('/:id', async (req, res) =>
{
    try
    {
        if (!mongoose.Types.ObjectId.isValid(req.params.id))
        {
            return res.status(400).json({ error: 'Invalid game ID.' })
        }

        const deleted = await LibraryEntry.findOneAndDelete(
        {
            _id: req.params.id,
            user: req.userId,
            source: 'manual',
        })

        if (!deleted)
        {
            return res.status(404).json({ error: 'Manual game not found in your library.' })
        }

        return res.json({ deletedId: deleted._id })
    }
    catch (err)
    {
        console.error('Error deleting game:', err)
        return res.status(500).json({ error: 'Could not delete game.' })
    }
})

router.use((error, _req, res, _next) =>
{
    if (error.status === 413)
        return res.status(413).json({ error: 'Request is too large.' })
    

    if (error.status === 400 || error.status === 415)
        return res.status(error.status).json({ error: 'Send the game details as JSON.' })
    

    console.error('Library request failed:', error.name, error.code ?? '')
    return res.status(500).json({ error: 'Could not complete the request. Please try again.' })
})

module.exports = { router, LibraryEntry }