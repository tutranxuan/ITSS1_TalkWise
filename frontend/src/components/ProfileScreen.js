import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useSettings } from '../contexts/SettingsContext';
import '../styles/ProfileScreen.css';

const ProfileScreen = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showAllHistoryModal, setShowAllHistoryModal] = useState(false);
  const [learningHistory, setLearningHistory] = useState([]);
  const { getViewedPhrases } = useSettings();
  
  // Pagination & Filter states for history modal
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFilter, setDateFilter] = useState('all'); // 'all', 'week', 'month'
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const ITEMS_PER_PAGE = 20;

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

  // Load learning history (async)
  const loadLearningHistory = useCallback(async () => {
    try {
      const result = await getViewedPhrases();
      const validHistory = (result.history || result || [])
        .filter(item => item && item.vi && item.ja && item.id)
        .map(item => ({
          id: item.id,
          keyword: `「${item.vi}」の意味を検索`,
          subtext: item.ja,
          date: formatHistoryDate(item.timestamp),
          timestamp: item.timestamp
        }));
      setLearningHistory(validHistory);
    } catch (e) {
      console.error('Error loading learning history:', e);
      setLearningHistory([]);
    }
  }, [getViewedPhrases]);

  useEffect(() => {
    loadLearningHistory();
  }, [loadLearningHistory]);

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

  // Filter history by date
  const filterHistoryByDate = (history) => {
    if (dateFilter === 'all') return history;
    
    const now = new Date();
    const filterDate = new Date();
    
    if (dateFilter === 'today') {
      // Set to start of today (00:00:00)
      filterDate.setHours(0, 0, 0, 0);
    } else if (dateFilter === 'week') {
      filterDate.setDate(now.getDate() - 7);
    } else if (dateFilter === 'month') {
      filterDate.setMonth(now.getMonth() - 1);
    }
    
    return history.filter(item => {
      const itemDate = new Date(item.timestamp);
      return itemDate >= filterDate;
    });
  };

  // Filter history by search query
  const filterHistoryBySearch = (history) => {
    if (!historySearchQuery.trim()) return history;
    
    const query = historySearchQuery.toLowerCase();
    return history.filter(item => 
      item.keyword.toLowerCase().includes(query) ||
      item.subtext.toLowerCase().includes(query)
    );
  };

  // Apply all filters
  const filteredHistory = filterHistoryBySearch(filterHistoryByDate(learningHistory));
  
  // Calculate pagination
  const totalPages = Math.ceil(filteredHistory.length / ITEMS_PER_PAGE);
  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [dateFilter, historySearchQuery]);

  // Reset modal state when opening
  const openHistoryModal = () => {
    setCurrentPage(1);
    setDateFilter('all');
    setHistorySearchQuery('');
    setShowAllHistoryModal(true);
  };

  return (
    <div className="profile-screen">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">TalkWise</div>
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
                  <h2 className="section-title">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                    個人情報
                  </h2>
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
                            onClick={openHistoryModal}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                            すべて表示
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
                学習履歴
              </h3>
              <button className="modal-close" onClick={() => setShowAllHistoryModal(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            
            {/* Filter & Search Bar */}
            <div className="history-filter-bar">
              <div className="history-search-box">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                <input
                  type="text"
                  placeholder="履歴を検索..."
                  value={historySearchQuery}
                  onChange={(e) => setHistorySearchQuery(e.target.value)}
                  className="history-search-input"
                />
                {historySearchQuery && (
                  <button 
                    className="clear-search-btn"
                    onClick={() => setHistorySearchQuery('')}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                )}
              </div>
              <div className="date-filter-buttons">
                <button 
                  className={`filter-btn ${dateFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setDateFilter('all')}
                >
                  すべて
                </button>
                <button 
                  className={`filter-btn ${dateFilter === 'today' ? 'active' : ''}`}
                  onClick={() => setDateFilter('today')}
                >
                  今日
                </button>
                <button 
                  className={`filter-btn ${dateFilter === 'week' ? 'active' : ''}`}
                  onClick={() => setDateFilter('week')}
                >
                  今週
                </button>
                <button 
                  className={`filter-btn ${dateFilter === 'month' ? 'active' : ''}`}
                  onClick={() => setDateFilter('month')}
                >
                  今月
                </button>
              </div>
            </div>

            {/* Results info */}
            <div className="history-results-info">
              <span>表示中: {filteredHistory.length}件</span>
              {filteredHistory.length !== learningHistory.length && (
                <span className="filter-active-indicator">
                  （フィルター適用中）
                </span>
              )}
            </div>

            <div className="modal-body">
              {paginatedHistory.length > 0 ? (
                <div className="history-list-modal">
                  {paginatedHistory.map((item, index) => (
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
              ) : (
                <div className="no-results-message">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.35-4.35"></path>
                  </svg>
                  <p>該当する履歴が見つかりませんでした</p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination-container">
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  title="最初のページ"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="11 17 6 12 11 7"></polyline>
                    <polyline points="18 17 13 12 18 7"></polyline>
                  </svg>
                </button>
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  title="前のページ"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                </button>
                
                <div className="pagination-info">
                  <span className="current-page">{currentPage}</span>
                  <span className="page-separator">/</span>
                  <span className="total-pages">{totalPages}</span>
                </div>
                
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  title="次のページ"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  title="最後のページ"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="13 17 18 12 13 7"></polyline>
                    <polyline points="6 17 11 12 6 7"></polyline>
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileScreen;
