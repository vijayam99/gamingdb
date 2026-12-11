const mongoose = require('mongoose')

const gameSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  gameName: { type: String, required: true, trim: true },
  platform: { type: String, default: 'PC' },
  hours: { type: Number, default: 0, min: 0 },
  completionStatus: { type: String, default: 'Backlog' },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  gameImage: { type: String, default: '' },
  source: { type: String, default: 'manual' },
  // Vijayam Gupta: Keep the Steam identifiers needed to look up achievements for US-07.
  steamId: { type: String, select: false },
  steamAppId: { type: Number, select: false },
  achievements: 
  {
    unlocked: { type: Number, default: null },
    total: { type: Number, default: null },
  },
}, { timestamps: true })

// Vijayam Gupta: Reject duplicate games per user and platform through the shared model.
gameSchema.index({ user: 1, gameName: 1, platform: 1 }, { unique: true })

// Reuse the model if another file already registered it.
module.exports = mongoose.models.LibraryEntry || mongoose.model('LibraryEntry', gameSchema, 'libraryentries')
