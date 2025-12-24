import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import { useSettings } from '../contexts/SettingsContext';
import '../styles/PhraseDetailScreen.css';

const PhraseDetailScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { savePhraseView } = useSettings();
  const [phrase, setPhrase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Use ref to track if we've already saved this phrase view
  const savedViewRef = useRef(false);

  const API_URL = 'http://localhost:3001/api/search';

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

  useEffect(() => {
    // Reset saved view flag when id changes
    savedViewRef.current = false;
  }, [id]);

  useEffect(() => {
    const fetchPhrase = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_URL}/${id}`);
        const phraseData = response.data;
        setPhrase(phraseData);
        setError(null);
        
        // Save to viewed history only once per phrase
        if (phraseData && !savedViewRef.current) {
          savedViewRef.current = true;
          savePhraseView(phraseData);
        }
      } catch (err) {
        console.error('Error fetching phrase:', err);
        setError('データの読み込みに失敗しました');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPhrase();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]); // savePhraseView excluded to prevent infinite re-render

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  if (loading) {
    return (
      <div className="phrase-detail-screen">
        <header className="header">
          <div className="header-left">
            <div className="logo">TalkWise</div>
            <h1 className="app-title">ベトナム・日本文化会話辞典</h1>
          </div>
        </header>
        <div className="main-container">
          <Sidebar />
          <main className="main-content">
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>読み込み中...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error || !phrase) {
    return (
      <div className="phrase-detail-screen">
        <header className="header">
          <div className="header-left">
            <div className="logo">TalkWise</div>
            <h1 className="app-title">ベトナム・日本文化会話辞典</h1>
          </div>
        </header>
        <div className="main-container">
          <Sidebar />
          <main className="main-content">
            <div className="error-container">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <p>{error || 'データが見つかりませんでした'}</p>
              <button onClick={() => navigate('/')} className="back-button">
                検索画面に戻る
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="phrase-detail-screen">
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
          <div className="detail-container">
            {/* Back Button */}
            <button onClick={() => navigate(-1)} className="back-nav">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              <span>戻る</span>
            </button>

            {/* Phrase Title */}
            <div className="phrase-header">
              <h1 className="phrase-vi">{phrase.vi}</h1>
              <span className="phrase-ja">({phrase.ja})</span>
            </div>
            
            {phrase.romaji && (
              <div className="phrase-romaji">
                <span className="label">発音:</span> {phrase.romaji}
              </div>
            )}

            {/* Meaning Section */}
            <section className="detail-section">
              <h2 className="section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                </svg>
                定義と対訳 (Định nghĩa và Từ tương đương)
              </h2>
              <div className="section-content">
                <div className="meaning-row">
                  <span className="meaning-label">日本語:</span>
                  <span className="meaning-value">{phrase.ja}</span>
                </div>
                <div className="meaning-row">
                  <span className="meaning-label">ベトナム語:</span>
                  <span className="meaning-value">{phrase.vi}</span>
                </div>
              </div>
            </section>

            {/* Tags Section */}
            {phrase.tags && phrase.tags.length > 0 && (
              <section className="detail-section">
                <h2 className="section-title">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                    <line x1="7" y1="7" x2="7.01" y2="7"></line>
                  </svg>
                  関連タグ (Tags liên quan)
                </h2>
                <div className="tags-container">
                  {phrase.tags.map((tag, index) => (
                    <span key={index} className="detail-tag">{tag}</span>
                  ))}
                </div>
              </section>
            )}

            {/* Cultural Note Section */}
            {phrase.culturalNote && (
              <section className="detail-section cultural-section">
                <h2 className="section-title">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                  </svg>
                  文化的な注意点 (Lưu ý văn hóa)
                </h2>
                <div className="section-content cultural-content">
                  <p>{phrase.culturalNote}</p>
                </div>
              </section>
            )}

            {/* Example Conversations Section */}
            <section className="detail-section">
              <h2 className="section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                会話例と使用場面 (Ví dụ Hội thoại và Tình huống sử dụng)
              </h2>
              <div className="section-content">
                <div className="conversation-example">
                  <div className="conversation-context">
                    状況: 初対面の人と挨拶する場面 (Tình huống: Chào hỏi khi gặp người lần đầu)
                  </div>
                  <div className="conversation-lines">
                    <div className="conversation-line">
                      <span className="speaker speaker-a">A さん:</span>
                      <div className="speech-content">
                        <span className="speech-ja">{phrase.ja}</span>
                        <span className="speech-vi">{phrase.vi}</span>
                      </div>
                    </div>
                    <div className="conversation-line">
                      <span className="speaker speaker-b">B さん:</span>
                      <div className="speech-content">
                        <span className="speech-ja">こんにちは、お会いできて嬉しいです。</span>
                        <span className="speech-vi">Chào bạn, Tôi rất vui khi gặp bạn.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
};

export default PhraseDetailScreen;
