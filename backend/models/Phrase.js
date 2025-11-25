// backend/models/Phrase.js
const mongoose = require('mongoose');

const PhraseSchema = new mongoose.Schema(
  {
    vi: { type: String, required: true, trim: true },
    ja: { type: String, required: true, trim: true },
    romaji: { type: String, trim: true },
    topicId: { type: String, trim: true },
    tags: { type: [String], default: [] },

    normalizedVi: { type: String, index: true },
    normalizedJa: { type: String, index: true },

    // 🔹 THÊM MỚI: tags đã bỏ dấu, dùng để search không dấu
    normalizedTags: { type: [String], index: true, default: [] },

    culturalNote: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Phrase', PhraseSchema);
