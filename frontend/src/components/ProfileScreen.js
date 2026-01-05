import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import { useSettings } from '../contexts/SettingsContext';
import '../styles/ProfileScreen.css';

const API_URL = 'http://localhost:3001/api/auth';

const ProfileScreen = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showAllHistoryModal, setShowAllHistoryModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ displayName: '' });
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const { getViewedPhrases } = useSettings();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Error loading user:', e);
      }
    }

    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      try {
        setSearchHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Error loading search history:', e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
    navigate('/login');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '未設定';
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatHistoryDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).replace(/\//g, '/');
  };

  const handleEditProfile = () => {
    setEditForm({ displayName: currentUser.displayName });
    setEditError('');
    setEditSuccess('');
    setShowEditModal(true);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditSuccess('');

    if (!editForm.displayName.trim()) {
      setEditError('表示名を入力してください');
      return;
    }

    setIsUpdating(true);

    try {
      const response = await axios.post(`${API_URL}/update-profile`, {
        userId: currentUser.id,
        displayName: editForm.displayName.trim()
      });

      if (response.data.success) {
        setEditSuccess('プロフィールが更新されました');
        // Update local user data
        const updatedUser = { ...currentUser, displayName: editForm.displayName.trim() };
        setCurrentUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        setTimeout(() => {
          setShowEditModal(false);
          setEditSuccess('');
        }, 1500);
      }
    } catch (error) {
      if (error.response && error.response.data) {
        setEditError(error.response.data.message || 'プロフィールの更新に失敗しました');
      } else {
        setEditError('サーバーに接続できませんでした');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  // Get real learning history from viewedPhrases - filter out invalid entries
  const viewedPhrases = getViewedPhrases();
  const learningHistory = viewedPhrases
    .filter(item => item && item.vi && item.ja && item.id) // Only valid entries
    .map(item => ({
      id: item.id,
      keyword: `「${item.vi}」の意味を検索`,
      subtext: item.ja,
      date: formatHistoryDate(item.timestamp)
    }));

  return (
    <div className="profile-screen">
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
          <div className="profile-container">
            <h1 className="page-title">プロフィール</h1>

            {currentUser ? (
              <>
                {/* Personal Info Section */}
                <section className="profile-section">
                  <div className="section-header">
                    <h2 className="section-title">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      個人情報
                    </h2>
                    <button className="edit-profile-btn" onClick={handleEditProfile}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                      </svg>
                      編集
                    </button>
                  </div>
                  <div className="info-card">
                    <div className="info-row">
                      <span className="info-label">ユーザー名:</span>
                      <span className="info-value">{currentUser.displayName}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">メールアドレス:</span>
                      <span className="info-value">{currentUser.email}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">学習開始日:</span>
                      <span className="info-value">{formatDate(currentUser.createdAt)}</span>
                    </div>
                  </div>
                </section>

                {/* Learning History Section */}
                <section className="profile-section">
                  <h2 className="section-title">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    学習履歴
                  </h2>
                  <div className="history-list">
                    {learningHistory.length > 0 ? (
                      <>
                        {learningHistory.slice(0, 3).map((item, index) => (
                          <div 
                            key={item.id || index} 
                            className="history-item clickable"
                            onClick={() => item.id && navigate(`/phrase/${item.id}`)}
                          >
                            <div className="history-content">
                              <svg className="history-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                              </svg>
                              <div className="history-text-container">
                                <span className="history-text">{item.keyword}</span>
                                {item.subtext && <span className="history-subtext">{item.subtext}</span>}
                              </div>
                            </div>
                            <span className="history-date">{item.date}</span>
                          </div>
                        ))}
                        {learningHistory.length > 3 && (
                          <button 
                            className="view-all-btn"
                            onClick={() => setShowAllHistoryModal(true)}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                            すべて表示 ({learningHistory.length}件)
                          </button>
                        )}
                      </>
                    ) : (
                      <p className="no-history">まだ学習履歴がありません</p>
                    )}
                  </div>
                </section>

                {/* Search History Section */}
                <section className="profile-section">
                  <h2 className="section-title">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"></circle>
                      <path d="m21 21-4.35-4.35"></path>
                    </svg>
                    最近の検索
                  </h2>
                  <div className="search-history-list">
                    {searchHistory.length > 0 ? (
                      searchHistory.slice(0, 5).map((item, index) => {
                        // Handle both string and object formats
                        const query = typeof item === 'string' ? item : item.query;
                        return (
                          <div 
                            key={index} 
                            className="search-history-item"
                            onClick={() => navigate(`/?q=${encodeURIComponent(query)}`)}
                          >
                            <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="11" cy="11" r="8"></circle>
                              <path d="m21 21-4.35-4.35"></path>
                            </svg>
                            <span>{query}</span>
                          </div>
                        );
                      })
                    ) : (
                      <p className="no-history">検索履歴がありません</p>
                    )}
                  </div>
                </section>

                {/* Settings Link */}
                <div className="settings-link-container">
                  <Link to="/settings" className="settings-link">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="3"></circle>
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                    </svg>
                    設定画面へ
                  </Link>
                </div>
              </>
            ) : (
              <div className="login-prompt">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <h2>ログインが必要です</h2>
                <p>プロフィールを表示するにはログインしてください</p>
                <Link to="/login" className="login-button">ログイン</Link>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* All Learning History Modal */}
      {showAllHistoryModal && (
        <div className="modal-overlay" onClick={() => setShowAllHistoryModal(false)}>
          <div className="modal-content history-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                学習履歴 ({learningHistory.length}件)
              </h3>
              <button className="modal-close" onClick={() => setShowAllHistoryModal(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div className="history-list-modal">
                {learningHistory.map((item, index) => (
                  <div 
                    key={item.id || index} 
                    className="history-item clickable"
                    onClick={() => {
                      setShowAllHistoryModal(false);
                      item.id && navigate(`/phrase/${item.id}`);
                    }}
                  >
                    <div className="history-content">
                      <svg className="history-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                      </svg>
                      <div className="history-text-container">
                        <span className="history-text">{item.keyword}</span>
                        {item.subtext && <span className="history-subtext">{item.subtext}</span>}
                      </div>
                    </div>
                    <span className="history-date">{item.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>プロフィール編集</h2>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            <form onSubmit={handleUpdateProfile} className="profile-edit-form">
              {editError && <div className="error-message">{editError}</div>}
              {editSuccess && <div className="success-message">{editSuccess}</div>}
              
              <div className="form-group">
                <label htmlFor="displayName">表示名</label>
                <input
                  type="text"
                  id="displayName"
                  value={editForm.displayName}
                  onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                  placeholder="表示名を入力"
                  required
                  disabled={isUpdating}
                />
              </div>
              
              <div className="form-group">
                <label>メールアドレス</label>
                <input
                  type="email"
                  value={currentUser?.email || ''}
                  disabled
                  className="disabled-input"
                />
                <small className="form-hint">メールアドレスは変更できません</small>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="cancel-btn" 
                  onClick={() => setShowEditModal(false)}
                  disabled={isUpdating}
                >
                  キャンセル
                </button>
                <button type="submit" className="submit-btn" disabled={isUpdating}>
                  {isUpdating ? '更新中...' : '更新する'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileScreen;
