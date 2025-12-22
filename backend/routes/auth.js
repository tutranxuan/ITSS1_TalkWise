const express = require('express');
const router = express.Router();
const User = require('../models/User');

// POST /api/auth/register - ユーザー登録
router.post('/register', async (req, res) => {
  try {
    const { email, displayName, password, passwordConfirm } = req.body;

    // バリデーション
    if (!email || !displayName || !password || !passwordConfirm) {
      return res.status(400).json({
        success: false,
        message: 'すべてのフィールドを入力してください'
      });
    }

    // パスワード一致確認
    if (password !== passwordConfirm) {
      return res.status(400).json({
        success: false,
        message: 'パスワードが一致しません'
      });
    }

    // パスワードの長さチェック
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'パスワードは6文字以上で入力してください'
      });
    }

    // メールアドレスの重複チェック
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'このメールアドレスは既に登録されています'
      });
    }

    // 新規ユーザー作成
    const newUser = new User({
      email,
      displayName,
      password
    });

    await newUser.save();

    // パスワードを除外してレスポンス
    const userResponse = {
      id: newUser._id,
      email: newUser.email,
      displayName: newUser.displayName,
      createdAt: newUser.createdAt
    };

    res.status(201).json({
      success: true,
      message: '登録が完了しました',
      user: userResponse
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    // Mongooseバリデーションエラー
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages[0] || '入力内容に誤りがあります'
      });
    }

    res.status(500).json({
      success: false,
      message: 'サーバーエラーが発生しました'
    });
  }
});

// POST /api/auth/login - ユーザーログイン
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // バリデーション
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'メールアドレスとパスワードを入力してください'
      });
    }

    // ユーザー検索
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'メールアドレスまたはパスワードが正しくありません'
      });
    }

    // パスワード確認
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'メールアドレスまたはパスワードが正しくありません'
      });
    }

    // ログイン成功
    const userResponse = {
      id: user._id,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt
    };

    res.status(200).json({
      success: true,
      message: 'ログインしました',
      user: userResponse
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'サーバーエラーが発生しました'
    });
  }
});

// POST /api/auth/change-password - パスワード変更
router.post('/change-password', async (req, res) => {
  try {
    const { userId, currentPassword, newPassword, newPasswordConfirm } = req.body;

    // バリデーション
    if (!userId || !currentPassword || !newPassword || !newPasswordConfirm) {
      return res.status(400).json({
        success: false,
        message: 'すべてのフィールドを入力してください'
      });
    }

    // 新しいパスワード一致確認
    if (newPassword !== newPasswordConfirm) {
      return res.status(400).json({
        success: false,
        message: '新しいパスワードが一致しません'
      });
    }

    // 新しいパスワードの長さチェック
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'パスワードは6文字以上で入力してください'
      });
    }

    // ユーザー検索
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ユーザーが見つかりません'
      });
    }

    // 現在のパスワード確認
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '現在のパスワードが正しくありません'
      });
    }

    // パスワード更新
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'パスワードが変更されました'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'サーバーエラーが発生しました'
    });
  }
});

// POST /api/auth/update-profile - プロフィール更新
router.post('/update-profile', async (req, res) => {
  try {
    const { userId, displayName } = req.body;

    // バリデーション
    if (!userId || !displayName) {
      return res.status(400).json({
        success: false,
        message: '表示名を入力してください'
      });
    }

    // ユーザー検索と更新
    const user = await User.findByIdAndUpdate(
      userId,
      { displayName },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ユーザーが見つかりません'
      });
    }

    const userResponse = {
      id: user._id,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt
    };

    res.status(200).json({
      success: true,
      message: 'プロフィールが更新されました',
      user: userResponse
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'サーバーエラーが発生しました'
    });
  }
});

module.exports = router;
