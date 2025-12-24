const mongoose = require('mongoose');

const learningHistorySchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  phrase_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Phrase',
    required: true
  },
  phrase_vi: {
    type: String,
    required: true
  },
  phrase_ja: {
    type: String,
    required: true
  },
  viewed_at: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient queries
learningHistorySchema.index({ user_id: 1, viewed_at: -1 });
learningHistorySchema.index({ user_id: 1, phrase_id: 1 });

// Static method to get user's learning history
learningHistorySchema.statics.getByUser = async function(userId, options = {}) {
  const { limit = 50, skip = 0, startDate, endDate } = options;
  
  const query = { user_id: userId };
  
  if (startDate || endDate) {
    query.viewed_at = {};
    if (startDate) query.viewed_at.$gte = new Date(startDate);
    if (endDate) query.viewed_at.$lte = new Date(endDate);
  }
  
  return this.find(query)
    .sort({ viewed_at: -1 })
    .skip(skip)
    .limit(limit);
};

// Static method to count user's learning history
learningHistorySchema.statics.countByUser = async function(userId, options = {}) {
  const { startDate, endDate } = options;
  
  const query = { user_id: userId };
  
  if (startDate || endDate) {
    query.viewed_at = {};
    if (startDate) query.viewed_at.$gte = new Date(startDate);
    if (endDate) query.viewed_at.$lte = new Date(endDate);
  }
  
  return this.countDocuments(query);
};

// Static method to add learning history (update if exists, keep latest view time)
learningHistorySchema.statics.addView = async function(userId, phrase) {
  // Remove existing entry for this phrase to avoid duplicates
  await this.deleteMany({ user_id: userId, phrase_id: phrase._id || phrase.id });
  
  // Add new entry with current timestamp
  return this.create({
    user_id: userId,
    phrase_id: phrase._id || phrase.id,
    phrase_vi: phrase.vi,
    phrase_ja: phrase.ja,
    viewed_at: new Date()
  });
};

// Static method to clear all history for a user
learningHistorySchema.statics.clearByUser = async function(userId) {
  return this.deleteMany({ user_id: userId });
};

// Static method to delete a specific history item
learningHistorySchema.statics.deleteOne = async function(userId, historyId) {
  return this.findOneAndDelete({ _id: historyId, user_id: userId });
};

module.exports = mongoose.model('LearningHistory', learningHistorySchema);
