import React, { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

const defaultSettings = {
  font: 'default',
  backgroundColor: 'purple-blue', // Mặc định là màu xanh tím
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

    // Apply background color gradient
    const getBackgroundGradient = (bgColor) => {
      const gradients = {
        'purple-blue': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'blue': 'linear-gradient(135deg, #00c6fb 0%, #005bea 100%)',
        'green': 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
        'orange-pink': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'purple': 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
        'sunset': 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
        'ocean': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'forest': 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)',
        'gray': 'linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)',
        'white': 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
        'black': 'linear-gradient(135deg, #1a202c 0%, #2d3748 100%)',
      };
      return gradients[bgColor] || gradients['purple-blue'];
    };

    // Get accent colors and logo gradient based on background color
    // For colored backgrounds (except white and black), change accent colors
    const getAccentColors = (bgColor) => {
      const neutralColors = ['white', 'black'];
      if (neutralColors.includes(bgColor)) {
        // Keep default colors for white and black
        return {
          accentColor: '#667eea',
          accentColorHover: '#764ba2',
          logoGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        };
      }

      // Color mappings for each background
      const colorMap = {
        'purple-blue': {
          accentColor: '#667eea',
          accentColorHover: '#764ba2',
          logoGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        },
        'blue': {
          accentColor: '#00c6fb',
          accentColorHover: '#005bea',
          logoGradient: 'linear-gradient(135deg, #00c6fb 0%, #005bea 100%)'
        },
        'green': {
          accentColor: '#11998e',
          accentColorHover: '#38ef7d',
          logoGradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)'
        },
        'orange-pink': {
          accentColor: '#f093fb',
          accentColorHover: '#f5576c',
          logoGradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
        },
        'purple': {
          accentColor: '#a8edea',
          accentColorHover: '#fed6e3',
          logoGradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
        },
        'sunset': {
          accentColor: '#fa709a',
          accentColorHover: '#fee140',
          logoGradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
        },
        'ocean': {
          accentColor: '#667eea',
          accentColorHover: '#764ba2',
          logoGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        },
        'forest': {
          accentColor: '#134e5e',
          accentColorHover: '#71b280',
          logoGradient: 'linear-gradient(135deg, #134e5e 0%, #71b280 100%)'
        },
        'gray': {
          accentColor: '#bdc3c7',
          accentColorHover: '#2c3e50',
          logoGradient: 'linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)'
        }
      };

      return colorMap[bgColor] || colorMap['purple-blue'];
    };

    const backgroundGradient = getBackgroundGradient(settings.backgroundColor);
    root.style.setProperty('--accent-gradient', backgroundGradient);

    // Apply accent colors and logo gradient for colored backgrounds
    const accentColors = getAccentColors(settings.backgroundColor);
    root.style.setProperty('--accent-color', accentColors.accentColor);
    root.style.setProperty('--accent-color-hover', accentColors.accentColorHover);
    root.style.setProperty('--logo-gradient', accentColors.logoGradient);

    // Apply dark mode (only based on darkMode setting, not background color)
    if (settings.darkMode) {
      body.classList.add('dark-mode');
      body.classList.remove('light-mode');
    } else {
      body.classList.add('light-mode');
      body.classList.remove('dark-mode');
    }

  };

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    
    // Special handling: if darkMode is toggled, don't change backgroundColor
    // Background color and dark mode are now independent
    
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
