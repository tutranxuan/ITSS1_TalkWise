const express = require('express');
const router = express.Router();
const UserSettings = require('../models/UserSettings');
const SearchHistory = require('../models/SearchHistory');
const LearningHistory = require('../models/LearningHistory');

// ================== USER SETTINGS ==================

// GET /api/user/settings/:userId - Get user settings
router.get('/settings/:userId', async (req, res) => {
  try {
    const settings = await UserSettings.getOrCreate(req.params.userId);
    res.json({ success: true, settings });
  } catch (error) {
    console.error('Error getting settings:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// PUT /api/user/settings/:userId - Update user settings
router.put('/settings/:userId', async (req, res) => {
  try {
    const settings = await UserSettings.updateSettings(req.params.userId, req.body);
    res.json({ success: true, settings });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// ================== SEARCH HISTORY ==================

// GET /api/user/search-history/:userId - Get user's search history
router.get('/search-history/:userId', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const history = await SearchHistory.getByUser(req.params.userId, limit);
    res.json({ success: true, history });
  } catch (error) {
    console.error('Error getting search history:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// POST /api/user/search-history/:userId - Add search to history
router.post('/search-history/:userId', async (req, res) => {
  try {
    const { query, normalizedQuery, resultCount } = req.body;
    
    if (!query) {
      return res.status(400).json({ success: false, message: '検索クエリが必要です' });
    }
    
    const history = await SearchHistory.addSearch(
      req.params.userId,
      query,
      normalizedQuery,
      resultCount || 0
    );
    
    res.json({ success: true, history });
  } catch (error) {
    console.error('Error adding search history:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// DELETE /api/user/search-history/:userId - Clear all search history
router.delete('/search-history/:userId', async (req, res) => {
  try {
    await SearchHistory.clearByUser(req.params.userId);
    res.json({ success: true, message: '検索履歴を削除しました' });
  } catch (error) {
    console.error('Error clearing search history:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// DELETE /api/user/search-history/:userId/:historyId - Delete specific history item
router.delete('/search-history/:userId/:historyId', async (req, res) => {
  try {
    await SearchHistory.deleteOne(req.params.userId, req.params.historyId);
    res.json({ success: true, message: '履歴項目を削除しました' });
  } catch (error) {
    console.error('Error deleting history item:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// ================== LEARNING HISTORY ==================

// GET /api/user/learning-history/:userId - Get user's learning history
router.get('/learning-history/:userId', async (req, res) => {
  try {
    const { limit, skip, startDate, endDate } = req.query;
    
    const options = {
      limit: parseInt(limit) || 50,
      skip: parseInt(skip) || 0,
      startDate,
      endDate
    };
    
    const [history, total] = await Promise.all([
      LearningHistory.getByUser(req.params.userId, options),
      LearningHistory.countByUser(req.params.userId, { startDate, endDate })
    ]);
    
    res.json({ success: true, history, total });
  } catch (error) {
    console.error('Error getting learning history:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// POST /api/user/learning-history/:userId - Add phrase to learning history
router.post('/learning-history/:userId', async (req, res) => {
  try {
    const { phrase } = req.body;
    
    if (!phrase || !phrase._id) {
      return res.status(400).json({ success: false, message: 'フレーズデータが必要です' });
    }
    
    const history = await LearningHistory.addView(req.params.userId, phrase);
    res.json({ success: true, history });
  } catch (error) {
    console.error('Error adding learning history:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// DELETE /api/user/learning-history/:userId - Clear all learning history
router.delete('/learning-history/:userId', async (req, res) => {
  try {
    await LearningHistory.clearByUser(req.params.userId);
    res.json({ success: true, message: '学習履歴を削除しました' });
  } catch (error) {
    console.error('Error clearing learning history:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// DELETE /api/user/learning-history/:userId/:historyId - Delete specific learning history item
router.delete('/learning-history/:userId/:historyId', async (req, res) => {
  try {
    await LearningHistory.deleteOne(req.params.userId, req.params.historyId);
    res.json({ success: true, message: '学習履歴項目を削除しました' });
  } catch (error) {
    console.error('Error deleting learning history item:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

// ================== CLEAR ALL USER DATA ==================

// DELETE /api/user/all-history/:userId - Clear all history (search + learning)
router.delete('/all-history/:userId', async (req, res) => {
  try {
    await Promise.all([
      SearchHistory.clearByUser(req.params.userId),
      LearningHistory.clearByUser(req.params.userId)
    ]);
    res.json({ success: true, message: 'すべての履歴を削除しました' });
  } catch (error) {
    console.error('Error clearing all history:', error);
    res.status(500).json({ success: false, message: 'サーバーエラーが発生しました' });
  }
});

module.exports = router;
