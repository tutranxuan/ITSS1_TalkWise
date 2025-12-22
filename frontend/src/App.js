import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import { SettingsProvider } from './contexts/SettingsContext';
import SearchScreen from './components/SearchScreen';
import RegisterScreen from './components/RegisterScreen';
import LoginScreen from './components/LoginScreen';
import PhraseDetailScreen from './components/PhraseDetailScreen';
import ProfileScreen from './components/ProfileScreen';
import SettingsScreen from './components/SettingsScreen';

function App() {
  return (
    <SettingsProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<SearchScreen />} />
            <Route path="/register" element={<RegisterScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/phrase/:id" element={<PhraseDetailScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="/settings" element={<SettingsScreen />} />
          </Routes>
        </div>
      </Router>
    </SettingsProvider>
  );
}

export default App;
