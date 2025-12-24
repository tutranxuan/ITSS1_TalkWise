const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  query: {
    type: String,
    required: true,
    trim: true
  },
  normalized_query: {
    type: String,
    trim: true
  },
  result_count: {
    type: Number,
    default: 0
  },
  searched_at: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient queries
searchHistorySchema.index({ user_id: 1, searched_at: -1 });

// Static method to get user's search history
searchHistorySchema.statics.getByUser = async function(userId, limit = 100) {
  return this.find({ user_id: userId })
    .sort({ searched_at: -1 })
    .limit(limit);
};

// Static method to add search history (avoid duplicates, keep latest)
searchHistorySchema.statics.addSearch = async function(userId, query, normalizedQuery, resultCount) {
  // Remove existing entry with same query for this user
  await this.deleteMany({ user_id: userId, query: query });
  
  // Add new entry
  return this.create({
    user_id: userId,
    query: query,
    normalized_query: normalizedQuery || query,
    result_count: resultCount,
    searched_at: new Date()
  });
};

// Static method to clear all history for a user
searchHistorySchema.statics.clearByUser = async function(userId) {
  return this.deleteMany({ user_id: userId });
};

// Static method to delete a specific history item
searchHistorySchema.statics.deleteOne = async function(userId, historyId) {
  return this.findOneAndDelete({ _id: historyId, user_id: userId });
};

module.exports = mongoose.model('SearchHistory', searchHistorySchema);
