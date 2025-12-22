import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

const defaultSettings = {
  font: 'default',
  backgroundColor: 'white',
  fontSize: 16, // numeric value in pixels (range: 12-24)
  darkMode: false,
  notifications: true,
  autoSaveHistory: true,
  cloudSync: false,
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);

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

  const updateSetting = (key, value) => {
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
  const saveSearchHistory = (query, results) => {
    if (!settings.autoSaveHistory) return;
    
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

  const getSearchHistory = () => {
    try {
      return JSON.parse(localStorage.getItem('searchHistory') || '[]');
    } catch (e) {
      return [];
    }
  };

  const clearSearchHistory = () => {
    localStorage.removeItem('searchHistory');
  };

  // Save viewed phrase to history
  const savePhraseView = (phrase) => {
    if (!settings.autoSaveHistory) return;
    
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

  const getViewedPhrases = () => {
    try {
      return JSON.parse(localStorage.getItem('viewedPhrases') || '[]');
    } catch (e) {
      return [];
    }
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
      getViewedPhrases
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
