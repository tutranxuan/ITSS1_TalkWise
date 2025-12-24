const mongoose = require('mongoose');

const userSettingsSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  dark_mode: {
    type: Boolean,
    default: false
  },
  font_size: {
    type: Number,
    default: 16,
    min: 12,
    max: 24
  },
  font_family: {
    type: String,
    default: 'default',
    enum: ['default', 'gothic', 'mincho', 'meiryo']
  },
  language: {
    type: String,
    default: 'ja',
    enum: ['ja', 'vi', 'en']
  },
  record_learning_history: {
    type: Boolean,
    default: true
  },
  notifications_enabled: {
    type: Boolean,
    default: true
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
userSettingsSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// Static method to get or create settings for a user
userSettingsSchema.statics.getOrCreate = async function(userId) {
  let settings = await this.findOne({ user_id: userId });
  
  if (!settings) {
    settings = await this.create({ user_id: userId });
  }
  
  return settings;
};

// Static method to update settings
userSettingsSchema.statics.updateSettings = async function(userId, newSettings) {
  const allowedFields = [
    'dark_mode', 'font_size', 'font_family', 'language',
    'record_learning_history', 'notifications_enabled'
  ];
  
  const updateData = {};
  for (const field of allowedFields) {
    if (newSettings[field] !== undefined) {
      updateData[field] = newSettings[field];
    }
  }
  updateData.updated_at = new Date();
  
  return this.findOneAndUpdate(
    { user_id: userId },
    { $set: updateData },
    { new: true, upsert: true }
  );
};

module.exports = mongoose.model('UserSettings', userSettingsSchema);
