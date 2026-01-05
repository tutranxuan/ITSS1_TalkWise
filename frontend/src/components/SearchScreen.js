import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import { useSettings } from '../contexts/SettingsContext';
import '../styles/SearchScreen.css';

const SearchScreen = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { saveSearchHistory } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [currentUser, setCurrentUser] = useState(null);
  
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);
  const debounceTimer = useRef(null);

  const API_URL = 'http://localhost:3001/api/search';

  // Load current user from localStorage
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

  // Load search history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('searchHistory');
    if (savedHistory) {
      try {
        setSearchHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Error loading search history:', e);
      }
    }
  }, []);

  // Handle URL query parameter
  useEffect(() => {
    const queryParam = searchParams.get('q');
    if (queryParam && queryParam !== searchQuery) {
      setSearchQuery(queryParam);
      performSearch(queryParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch suggestions from API
  const fetchSuggestions = async (query) => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/suggest`, {
        params: { q: query }
      });
      setSuggestions(response.data.suggestions || []);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    }
  };

  // Handle input change with debounce
  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    setActiveSuggestionIndex(-1);

    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Set new timer for auto-suggest
    debounceTimer.current = setTimeout(() => {
      if (value.trim().length >= 2) {
        fetchSuggestions(value);
      } else {
        setSuggestions([]);
      }
    }, 300);
  };

  const handleInputFocus = () => {
    setShowDropdown(true);
    if (searchQuery.trim().length >= 2) {
      fetchSuggestions(searchQuery);
    }
  };

  // Perform search
  const performSearch = async (query) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setShowDropdown(false);

    // Update URL with query parameter
    setSearchParams({ q: query });

    try {
      console.log('🔍 Searching for:', query);
      const response = await axios.get(`${API_URL}/`, {
        params: { q: query }
      });
      
      console.log('✅ Search response:', response.data);
      const results = response.data.items || [];
      setSearchResults(results);
      
      // Save to search history via context (handles deduplication)
      saveSearchHistory(query, results);
      
      // Update local state from localStorage to reflect changes
      const updatedHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
      setSearchHistory(updatedHistory);
      
    } catch (error) {
      console.error('❌ Error performing search:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = () => {
    performSearch(searchQuery);
  };

  const handleSuggestionClick = (suggestion) => {
    const query = suggestion.vi || suggestion.ja;
    setSearchQuery(query);
    performSearch(query);
  };

  const handleHistoryClick = (historyItem) => {
    // historyItem is now always a string (extracted from map)
    setSearchQuery(historyItem);
    performSearch(historyItem);
  };

  const handleDeleteHistoryItem = (e, itemToDelete) => {
    e.stopPropagation();
    const newHistory = searchHistory.filter(item => {
      // Handle both string and object formats
      if (typeof item === 'string' && typeof itemToDelete === 'string') {
        return item !== itemToDelete;
      }
      if (typeof item === 'object' && typeof itemToDelete === 'object') {
        return item.query !== itemToDelete.query || item.timestamp !== itemToDelete.timestamp;
      }
      return true;
    });
    setSearchHistory(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
  };

  const handleClearAllHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (activeSuggestionIndex >= 0 && suggestions[activeSuggestionIndex]) {
        handleSuggestionClick(suggestions[activeSuggestionIndex]);
      } else {
        handleSearch();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIndex(prev => 
        prev < suggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  const shouldShowHistory = showDropdown && searchQuery.trim().length === 0 && searchHistory.length > 0;
  const shouldShowSuggestions = showDropdown && searchQuery.trim().length >= 2 && suggestions.length > 0;

  return (
    <div className="search-screen">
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
              <div className="user-greeting">Xin chào, ユーザー!</div>
            </>
          )}
        </div>
      </header>

      <div className="main-container">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="main-content">
          <div className="search-container">
            <div className="search-wrapper">
              <input
                ref={searchInputRef}
                type="text"
                className="search-input"
                placeholder="ベトナム語または日本語で検索..."
                value={searchQuery}
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                onKeyDown={handleKeyDown}
                disabled={isSearching}
              />
              <button 
                className="search-button" 
                onClick={handleSearch}
                disabled={isSearching || !searchQuery.trim()}
              >
                <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                <span className="search-button-text">{isSearching ? '検索中...' : '検索'}</span>
              </button>

              {/* Dropdown: Search History */}
              {shouldShowHistory && (
                <div ref={dropdownRef} className="search-dropdown">
                  <div className="dropdown-header">
                    <span className="dropdown-title">検索履歴</span>
                    <button className="clear-btn" onClick={handleClearAllHistory}>
                      すべて削除
                    </button>
                  </div>
                  <ul className="dropdown-list">
                    {searchHistory.map((item, index) => {
                      // Handle both string and object formats
                      const query = typeof item === 'string' ? item : item.query;
                      return (
                        <li key={index} className="dropdown-item" onClick={() => handleHistoryClick(query)}>
                          <svg className="item-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                          </svg>
                          <span className="item-text">{query}</span>
                          <button 
                            className="delete-btn" 
                            onClick={(e) => handleDeleteHistoryItem(e, item)}
                            aria-label="削除"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <line x1="18" y1="6" x2="6" y2="18"></line>
                              <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Dropdown: Auto-Suggestions */}
              {shouldShowSuggestions && (
                <div ref={dropdownRef} className="search-dropdown">
                  <div className="dropdown-header">
                    <span className="dropdown-title">候補</span>
                  </div>
                  <ul className="dropdown-list">
                    {suggestions.map((suggestion, index) => (
                      <li 
                        key={index} 
                        className={`dropdown-item suggestion-item ${index === activeSuggestionIndex ? 'active' : ''}`}
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        <svg className="item-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="11" cy="11" r="8"></circle>
                          <path d="m21 21-4.35-4.35"></path>
                        </svg>
                        <div className="suggestion-content">
                          <span className="suggestion-main">{suggestion.vi}</span>
                          <span className="suggestion-sub">{suggestion.ja}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="search-results">
                <h2 className="results-title">検索結果 ({searchResults.length}件)</h2>
                <div className="results-list">
                  {searchResults.map((result, index) => (
                    <div 
                      key={result._id || index} 
                      className="result-card clickable"
                      onClick={() => navigate(`/phrase/${result._id}`)}
                    >
                      <div className="result-main">
                        <span className="result-vi">{result.vi}</span>
                        <span className="result-ja">({result.ja})</span>
                      </div>
                      {result.romaji && (
                        <div className="result-romaji">{result.romaji}</div>
                      )}
                      {result.tags && result.tags.length > 0 && (
                        <div className="result-tags">
                          {result.tags.map((tag, idx) => (
                            <span key={idx} className="result-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                      <div className="result-arrow">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {searchResults.length === 0 && searchQuery && !isSearching && (
              <div className="no-results">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                <p>検索結果が見つかりませんでした</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SearchScreen;
