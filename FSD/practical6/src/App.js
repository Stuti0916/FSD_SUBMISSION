import React, { useState, useEffect } from 'react';
import Todo from './Todo';
import './App.css';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    document.body.className = darkMode ? 'dark' : '';
  }, [darkMode]);

  return (
    <div className="app-container">
      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? '🌞 Light' : '🌙 Dark'}
      </button>
      <Todo />
    </div>
  );
}

export default App;
