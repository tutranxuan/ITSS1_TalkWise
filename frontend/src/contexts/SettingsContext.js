import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const SettingsContext = createContext();

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const defaultSettings = {
  font: 'default',
  backgroundColor: 'white',
  fontSize: 16, // numeric value in pixels (range: 12-24)
  darkMode: false,
  notifications: true,
  autoSaveHistory: true,
};

// Helper to get current user from localStorage
const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [currentUser, setCurrentUser] = useState(null);

  // Check for user changes (login/logout)
  useEffect(() => {
    const checkUser = () => {
      const user = getCurrentUser();
      setCurrentUser(user);
    };
    
    checkUser();
    
    // Listen for storage changes (login/logout in other tabs)
    window.addEventListener('storage', checkUser);
    
    // Check periodically for user changes
    const interval = setInterval(checkUser, 1000);
    
    return () => {
      window.removeEventListener('storage', checkUser);
      clearInterval(interval);
    };
  }, []);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...defaultSettings, ...parsed });
      } catch (e) {
        console.error('Error loading settings:', e);
      }
    }
  }, []);

  // Load settings from server when user logs in
  useEffect(() => {
    const loadServerSettings = async () => {
      if (currentUser?.id) {
        try {
          const response = await fetch(`${API_URL}/user/settings/${currentUser.id}`);
          const data = await response.json();
          if (data.success && data.settings) {
            const serverSettings = {
              font: data.settings.font_family || 'default',
              fontSize: data.settings.font_size || 16,
              darkMode: data.settings.dark_mode || false,
              backgroundColor: data.settings.dark_mode ? 'black' : 'white',
              notifications: data.settings.notifications_enabled ?? true,
              autoSaveHistory: data.settings.record_learning_history ?? true,
            };
            setSettings(prev => ({ ...prev, ...serverSettings }));
            localStorage.setItem('appSettings', JSON.stringify(serverSettings));
          }
        } catch (e) {
          console.error('Error loading server settings:', e);
        }
      }
    };
    
    loadServerSettings();
  }, [currentUser?.id]);

  // Apply settings to document whenever they change
  useEffect(() => {
    applySettingsToDocument(settings);
  }, [settings]);

  const applySettingsToDocument = (settings) => {
    const root = document.documentElement;
    const body = document.body;

    // Apply font family
    let fontFamily;
    switch (settings.font) {
      case 'gothic':
        fontFamily = '"Hiragino Kaku Gothic ProN", "ヒラギノ角ゴ ProN W3", "Yu Gothic", "游ゴシック", sans-serif';
        break;
      case 'mincho':
        fontFamily = '"Hiragino Mincho ProN", "ヒラギノ明朝 ProN W3", "Yu Mincho", "游明朝", serif';
        break;
      case 'meiryo':
        fontFamily = 'Meiryo, "メイリオ", sans-serif';
        break;
      default:
        fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Kaku Gothic ProN", "Hiragino Sans", Meiryo, sans-serif';
    }
    root.style.setProperty('--app-font-family', fontFamily);

    // Apply font size using scale factor (base is 16px, range 12-24px)
    const fontSize = typeof settings.fontSize === 'number' ? settings.fontSize : 16;
    const clampedSize = Math.min(Math.max(fontSize, 12), 24); // Clamp between 12-24px
    const scale = clampedSize / 16; // Calculate scale factor (1 = 16px)
    
    // Set CSS variable for font scale
    root.style.setProperty('--font-scale', scale.toString());
    root.style.setProperty('--app-font-size', `${clampedSize}px`);
    
    // Create or update dynamic style that forces all text to scale
    let textScaleStyle = document.getElementById('text-scale-style');
    if (!textScaleStyle) {
      textScaleStyle = document.createElement('style');
      textScaleStyle.id = 'text-scale-style';
      document.head.appendChild(textScaleStyle);
    }
    
    // Use CSS zoom on the main app container for universal scaling
    // This scales everything proportionally without breaking layouts
    textScaleStyle.textContent = `
      .App,
      .search-screen,
      .settings-screen,
      .profile-screen,
      .phrase-detail-screen,
      .login-container,
      .register-container {
        zoom: ${scale};
      }
      
      /* Firefox fallback */
      @-moz-document url-prefix() {
        .App,
        .search-screen,
        .settings-screen,
        .profile-screen,
        .phrase-detail-screen,
        .login-container,
        .register-container {
          transform: scale(${scale});
          transform-origin: top left;
          width: ${100 / scale}%;
        }
      }
    `;

    // Apply dark mode / background color
    const isDark = settings.darkMode || settings.backgroundColor === 'black';
    if (isDark) {
      body.classList.add('dark-mode');
      body.classList.remove('light-mode');
    } else {
      body.classList.add('light-mode');
      body.classList.remove('dark-mode');
    }

  };

  const updateSetting = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    
    // Special handling: if darkMode is toggled, sync backgroundColor
    if (key === 'darkMode') {
      newSettings.backgroundColor = value ? 'black' : 'white';
    }
    // If backgroundColor is changed, sync darkMode
    if (key === 'backgroundColor') {
      newSettings.darkMode = value === 'black';
    }
    
    setSettings(newSettings);
    localStorage.setItem('appSettings', JSON.stringify(newSettings));
    
    // Sync to server if user is logged in
    const user = getCurrentUser();
    if (user?.id) {
      try {
        await fetch(`${API_URL}/user/settings/${user.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dark_mode: newSettings.darkMode,
            font_size: newSettings.fontSize,
            font_family: newSettings.font,
            record_learning_history: newSettings.autoSaveHistory,
            notifications_enabled: newSettings.notifications,
          })
        });
      } catch (e) {
        console.error('Error syncing settings to server:', e);
      }
    }
    
    // Request notification permission if notifications are enabled
    if (key === 'notifications' && value === true) {
      requestNotificationPermission();
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        // Show a test notification
        new Notification('TalkWise', {
          body: '通知が有効になりました！',
          icon: '/favicon.ico'
        });
      } else if (permission === 'denied') {
        alert('通知が拒否されました。ブラウザの設定で通知を許可してください。');
        // Revert the setting
        const revertedSettings = { ...settings, notifications: false };
        setSettings(revertedSettings);
        localStorage.setItem('appSettings', JSON.stringify(revertedSettings));
      }
    } else {
      alert('このブラウザは通知をサポートしていません。');
    }
  };

  const showNotification = (title, body) => {
    if (settings.notifications && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.ico'
      });
    }
  };

  // Save search history if autoSaveHistory is enabled
  const saveSearchHistory = async (query, results) => {
    if (!settings.autoSaveHistory) return;
    
    const user = getCurrentUser();
    
    // If logged in, save to server
    if (user?.id) {
      try {
        await fetch(`${API_URL}/user/search-history/${user.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query,
            normalizedQuery: query.toLowerCase(),
            resultCount: results.length
          })
        });
      } catch (e) {
        console.error('Error saving search history to server:', e);
      }
    }
    
    // Also save to localStorage (for offline/guest use)
    try {
      const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
      const newEntry = {
        query,
        resultsCount: results.length,
        timestamp: new Date().toISOString()
      };
      
      // Remove existing entries with the same query to avoid duplicates
      const filteredHistory = history.filter(item => {
        const itemQuery = typeof item === 'string' ? item : item.query;
        return itemQuery !== query;
      });
      
      // Keep only last 100 entries
      const updatedHistory = [newEntry, ...filteredHistory].slice(0, 100);
      localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Error saving search history:', e);
    }
  };

  const getSearchHistory = useCallback(async () => {
    const user = getCurrentUser();
    
    // If logged in, get from server
    if (user?.id) {
      try {
        const response = await fetch(`${API_URL}/user/search-history/${user.id}?limit=100`);
        const data = await response.json();
        if (data.success && data.history) {
          // Transform server data to match local format
          return data.history.map(item => ({
            query: item.query,
            resultsCount: item.result_count,
            timestamp: item.searched_at,
            _id: item._id
          }));
        }
      } catch (e) {
        console.error('Error getting search history from server:', e);
      }
    }
    
    // Fallback to localStorage
    try {
      return JSON.parse(localStorage.getItem('searchHistory') || '[]');
    } catch (e) {
      return [];
    }
  }, []);

  const clearSearchHistory = async () => {
    const user = getCurrentUser();
    
    // If logged in, clear on server
    if (user?.id) {
      try {
        await fetch(`${API_URL}/user/search-history/${user.id}`, {
          method: 'DELETE'
        });
      } catch (e) {
        console.error('Error clearing search history on server:', e);
      }
    }
    
    // Also clear localStorage
    localStorage.removeItem('searchHistory');
  };

  // Save viewed phrase to history
  const savePhraseView = async (phrase) => {
    if (!settings.autoSaveHistory) return;
    
    const user = getCurrentUser();
    
    // If logged in, save to server
    if (user?.id) {
      try {
        await fetch(`${API_URL}/user/learning-history/${user.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phrase })
        });
      } catch (e) {
        console.error('Error saving learning history to server:', e);
      }
    }
    
    // Also save to localStorage
    try {
      const history = JSON.parse(localStorage.getItem('viewedPhrases') || '[]');
      const newEntry = {
        id: phrase._id || phrase.id,
        vi: phrase.vi,
        ja: phrase.ja,
        timestamp: new Date().toISOString()
      };
      
      // Remove duplicate if exists
      const filtered = history.filter(item => item.id !== newEntry.id);
      
      // Keep only last 50 entries
      const updatedHistory = [newEntry, ...filtered].slice(0, 50);
      localStorage.setItem('viewedPhrases', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Error saving phrase view:', e);
    }
  };

  const getViewedPhrases = useCallback(async (options = {}) => {
    const user = getCurrentUser();
    
    // If logged in, get from server
    if (user?.id) {
      try {
        const params = new URLSearchParams();
        if (options.limit) params.append('limit', options.limit);
        if (options.skip) params.append('skip', options.skip);
        if (options.startDate) params.append('startDate', options.startDate);
        if (options.endDate) params.append('endDate', options.endDate);
        
        const response = await fetch(`${API_URL}/user/learning-history/${user.id}?${params}`);
        const data = await response.json();
        if (data.success) {
          // Transform server data to match local format
          const history = data.history.map(item => ({
            id: item.phrase_id,
            vi: item.phrase_vi,
            ja: item.phrase_ja,
            timestamp: item.viewed_at,
            _id: item._id
          }));
          return { history, total: data.total };
        }
      } catch (e) {
        console.error('Error getting learning history from server:', e);
      }
    }
    
    // Fallback to localStorage
    try {
      const history = JSON.parse(localStorage.getItem('viewedPhrases') || '[]');
      return { history, total: history.length };
    } catch (e) {
      return { history: [], total: 0 };
    }
  }, []);

  const clearAllHistory = async () => {
    const user = getCurrentUser();
    
    // If logged in, clear on server
    if (user?.id) {
      try {
        await fetch(`${API_URL}/user/all-history/${user.id}`, {
          method: 'DELETE'
        });
      } catch (e) {
        console.error('Error clearing all history on server:', e);
      }
    }
    
    // Also clear localStorage
    localStorage.removeItem('searchHistory');
    localStorage.removeItem('viewedPhrases');
  };

  return (
    <SettingsContext.Provider value={{
      settings,
      updateSetting,
      showNotification,
      saveSearchHistory,
      getSearchHistory,
      clearSearchHistory,
      savePhraseView,
      getViewedPhrases,
      clearAllHistory
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export default SettingsContext;
