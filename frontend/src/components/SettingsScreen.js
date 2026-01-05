import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useSettings } from '../contexts/SettingsContext';
import '../styles/SettingsScreen.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const SettingsScreen = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const { settings, updateSetting, clearSearchHistory, getSearchHistory, getViewedPhrases } = useSettings();
  
  // Password change modal state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    newPasswordConfirm: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Clear history modal
  const [showClearHistoryModal, setShowClearHistoryModal] = useState(false);

  // Font size slider preview (only apply on release)
  const [fontSizePreview, setFontSizePreview] = useState(null);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Error loading user:', e);
      }
    }
  }, []);

  const handleSettingChange = (key, value) => {
    updateSetting(key, value);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
    navigate('/login');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currentUser) {
      setPasswordError('ログインが必要です');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.newPasswordConfirm) {
      setPasswordError('新しいパスワードが一致しません');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('パスワードは6文字以上で入力してください');
      return;
    }

    setIsChangingPassword(true);

    try {
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: currentUser.id,
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
          newPasswordConfirm: passwordForm.newPasswordConfirm
        }),
      });

      const data = await response.json();

      if (data.success) {
        setPasswordSuccess('パスワードが変更されました');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          newPasswordConfirm: ''
        });
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordSuccess('');
        }, 2000);
      } else {
        setPasswordError(data.message || 'パスワードの変更に失敗しました');
      }
    } catch (error) {
      console.error('Password change error:', error);
      setPasswordError('サーバーに接続できません');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleClearHistory = () => {
    clearSearchHistory();
    localStorage.removeItem('viewedPhrases');
    setShowClearHistoryModal(false);
  };

  const historyCount = getSearchHistory().length;
  const viewedCount = getViewedPhrases().length;

  return (
    <div className="settings-screen">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <Link to="/" className="logo-link">
            <div className="logo">TalkWise</div>
          </Link>
          <h1 className="app-title">ベトナム・日本文化会話辞典</h1>
        </div>
        <div className="header-right">
          {currentUser ? (
            <>
              <div className="user-greeting">Xin chào, {currentUser.displayName}!</div>
              <button onClick={handleLogout} className="logout-button">ログアウト</button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">ログイン</Link>
              <Link to="/register" className="register-link">新規登録</Link>
            </>
          )}
        </div>
      </header>

      <div className="main-container">
        <Sidebar />
        
        <main className="main-content">
          <div className="settings-container">
            <h1 className="page-title">設定</h1>

            {/* Display Settings - 表示設定 */}
            <section className="settings-section">
              <h2 className="section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                  <line x1="12" y1="17" x2="12" y2="21"></line>
                </svg>
                表示設定
              </h2>
              
              <div className="settings-group">
                {/* ① Font */}
                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">フォント</span>
                    <span className="setting-description">表示フォントを選択</span>
                  </div>
                  <select 
                    className="setting-select"
                    value={settings.font}
                    onChange={(e) => handleSettingChange('font', e.target.value)}
                  >
                    <option value="default">デフォルト</option>
                    <option value="gothic">ゴシック</option>
                    <option value="mincho">明朝</option>
                    <option value="meiryo">メイリオ</option>
                  </select>
                </div>

                {/* ③ Background Color */}
                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">背景色</span>
                    <span className="setting-description">画面の背景色を選択</span>
                  </div>
                  <select 
                    className="setting-select"
                    value={settings.backgroundColor}
                    onChange={(e) => handleSettingChange('backgroundColor', e.target.value)}
                  >
                    <option value="purple-blue">紫青 (Purple Blue) - デフォルト</option>
                    <option value="blue">青 (Blue)</option>
                    <option value="green">緑 (Green)</option>
                    <option value="orange-pink">オレンジピンク (Orange Pink)</option>
                    <option value="purple">紫 (Purple)</option>
                    <option value="sunset">夕焼け (Sunset)</option>
                    <option value="ocean">海 (Ocean)</option>
                    <option value="forest">森 (Forest)</option>
                    <option value="gray">グレー (Gray)</option>
                    <option value="white">白 (White)</option>
                    <option value="black">黒 (Black)</option>
                  </select>
                </div>

                {/* ④ Font Size */}
                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">フォントサイズ</span>
                    <span className="setting-description">テキストの大きさ (12px - 24px) - 離すと適用</span>
                  </div>
                  <div className="font-size-slider-container">
                    <input
                      type="range"
                      min="12"
                      max="24"
                      step="1"
                      value={fontSizePreview !== null ? fontSizePreview : (typeof settings.fontSize === 'number' ? settings.fontSize : 16)}
                      onChange={(e) => {
                        setFontSizePreview(parseInt(e.target.value));
                        setIsDraggingSlider(true);
                      }}
                      onMouseUp={(e) => {
                        if (fontSizePreview !== null) {
                          handleSettingChange('fontSize', fontSizePreview);
                          setFontSizePreview(null);
                          setIsDraggingSlider(false);
                        }
                      }}
                      onTouchEnd={(e) => {
                        if (fontSizePreview !== null) {
                          handleSettingChange('fontSize', fontSizePreview);
                          setFontSizePreview(null);
                          setIsDraggingSlider(false);
                        }
                      }}
                      className="font-size-slider"
                    />
                    <span className={`font-size-value ${isDraggingSlider ? 'preview' : ''}`}>
                      {fontSizePreview !== null ? fontSizePreview : (typeof settings.fontSize === 'number' ? settings.fontSize : 16)}px
                      {isDraggingSlider && <small className="preview-hint"> (プレビュー)</small>}
                    </span>
                  </div>
                </div>

                {/* ⑤ Dark Mode */}
                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">ダークモード</span>
                    <span className="setting-description">暗い背景で表示</span>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.darkMode}
                      onChange={(e) => handleSettingChange('darkMode', e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </section>

            {/* Notifications & Data - 通知・データ */}
            <section className="settings-section">
              <h2 className="section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                通知・データ
              </h2>
              
              <div className="settings-group">
                {/* ⑥ Notifications */}
                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">通知を許可</span>
                    <span className="setting-description">アプリからの通知を受け取る</span>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.notifications}
                      onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                {/* ⑦ Auto Save History */}
                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">学習履歴の自動保存</span>
                    <span className="setting-description">学習した単語やトピックを自動的に記録</span>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.autoSaveHistory}
                      onChange={(e) => handleSettingChange('autoSaveHistory', e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                {/* ⑧ Cloud Sync */}
                <div className="setting-item">
                  <div className="setting-info">
                    <span className="setting-label">クラウド同期</span>
                    <span className="setting-description">データをクラウドに保存・同期</span>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.cloudSync}
                      onChange={(e) => handleSettingChange('cloudSync', e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </section>

            {/* Account Settings - アカウント設定 */}
            <section className="settings-section">
              <h2 className="section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                アカウント設定
              </h2>
              
              <div className="settings-group">
                {/* ⑨ Change Password */}
                {currentUser ? (
                  <div className="setting-item clickable" onClick={() => setShowPasswordModal(true)}>
                    <div className="setting-info">
                      <span className="setting-label">パスワード変更</span>
                      <span className="setting-description">アカウントのパスワードを変更</span>
                    </div>
                    <svg className="arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </div>
                ) : (
                  <div className="setting-item">
                    <div className="setting-info">
                      <span className="setting-label">パスワード変更</span>
                      <span className="setting-description">ログインするとパスワードを変更できます</span>
                    </div>
                    <Link to="/login" className="login-link-small">ログイン</Link>
                  </div>
                )}

                {/* Clear History */}
                <div className="setting-item clickable" onClick={() => setShowClearHistoryModal(true)}>
                  <div className="setting-info">
                    <span className="setting-label">履歴を削除</span>
                    <span className="setting-description">検索履歴: {historyCount}件 / 閲覧履歴: {viewedCount}件</span>
                  </div>
                  <svg className="arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </div>

                {/* ⑩ Logout */}
                {currentUser && (
                  <div className="setting-item logout-item" onClick={handleLogout}>
                    <div className="setting-info">
                      <span className="setting-label logout-label">ログアウト</span>
                      <span className="setting-description">現在のセッションを終了</span>
                    </div>
                    <svg className="logout-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                      <polyline points="16 17 21 12 16 7"></polyline>
                      <line x1="21" y1="12" x2="9" y2="12"></line>
                    </svg>
                  </div>
                )}
              </div>
            </section>

          </div>
        </main>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>パスワード変更</h2>
              <button className="modal-close" onClick={() => setShowPasswordModal(false)}>×</button>
            </div>
            <form onSubmit={handlePasswordChange} className="password-form">
              {passwordError && <div className="error-message">{passwordError}</div>}
              {passwordSuccess && <div className="success-message">{passwordSuccess}</div>}
              
              <div className="form-group">
                <label>現在のパスワード</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>新しいパスワード</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  required
                  minLength={6}
                />
              </div>
              
              <div className="form-group">
                <label>新しいパスワード（確認）</label>
                <input
                  type="password"
                  value={passwordForm.newPasswordConfirm}
                  onChange={(e) => setPasswordForm({...passwordForm, newPasswordConfirm: e.target.value})}
                  required
                  minLength={6}
                />
              </div>
              
              <button type="submit" className="submit-btn" disabled={isChangingPassword}>
                {isChangingPassword ? '変更中...' : 'パスワードを変更'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Clear History Confirmation Modal */}
      {showClearHistoryModal && (
        <div className="modal-overlay" onClick={() => setShowClearHistoryModal(false)}>
          <div className="modal-content confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>履歴を削除</h2>
              <button className="modal-close" onClick={() => setShowClearHistoryModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <p>すべての履歴を削除しますか？</p>
              <p className="history-info">検索履歴: {historyCount}件 / 閲覧履歴: {viewedCount}件</p>
              <p className="warning-text">この操作は取り消せません。</p>
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowClearHistoryModal(false)}>キャンセル</button>
              <button className="delete-btn" onClick={handleClearHistory}>削除する</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsScreen;
