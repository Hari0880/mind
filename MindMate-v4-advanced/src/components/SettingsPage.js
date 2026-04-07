import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme, LANGUAGES } from '../contexts/ThemeContext';
import AmbientBackground from './AmbientBackground';

const SettingsPage = () => {
  const { isDark, setIsDark, language, setLanguage, t } = useTheme();
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => { setSaved(false); navigate('/chatbot'); }, 1200);
  };

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-500 ${
      isDark
        ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-slate-900'
        : 'bg-gradient-to-br from-emerald-50 via-sky-50 to-purple-50'
    }`}>
      <AmbientBackground />

      {/* Header */}
      <div className="relative z-10 p-4 sm:p-6">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          <Link
            to="/chatbot"
            className={`inline-flex items-center text-sm transition-colors ${
              isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <span className="mr-1">←</span> {t.chat}
          </Link>
          <span className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
            ⚙️ {t.settingsTitle}
          </span>
        </div>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-4 pb-12 space-y-5">

        {/* Appearance Card */}
        <div className={`rounded-2xl shadow-xl overflow-hidden transition-colors duration-300 ${
          isDark ? 'bg-gray-800/80 border border-gray-700' : 'bg-white/80 backdrop-blur-md border border-white/30'
        }`}>
          <div className="bg-gradient-to-r from-healing-400 to-nature-400 px-6 py-4">
            <h2 className="text-white font-semibold text-lg">🎨 {t.appearance}</h2>
          </div>

          <div className="p-6 space-y-4">
            <p className={`text-sm font-medium mb-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {t.themeLabel}
            </p>

            {/* Theme toggle */}
            <div className="grid grid-cols-2 gap-3">
              {/* Light mode */}
              <button
                onClick={() => setIsDark(false)}
                className={`relative rounded-xl p-5 border-2 transition-all duration-200 text-center ${
                  !isDark
                    ? 'border-healing-400 bg-healing-50 shadow-md scale-[1.02]'
                    : isDark
                      ? 'border-gray-600 bg-gray-700/50 hover:border-gray-500'
                      : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                }`}
              >
                <div className="text-4xl mb-2">☀️</div>
                <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {t.lightMode}
                </p>
                <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  🍂 Falling leaves
                </p>
                {!isDark && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-healing-400 flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </button>

              {/* Dark mode */}
              <button
                onClick={() => setIsDark(true)}
                className={`relative rounded-xl p-5 border-2 transition-all duration-200 text-center ${
                  isDark
                    ? 'border-healing-400 bg-gray-700 shadow-md scale-[1.02]'
                    : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                }`}
              >
                <div className="text-4xl mb-2">🌙</div>
                <p className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                  {t.darkMode}
                </p>
                <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>
                  ✨ Fireflies
                </p>
                {isDark && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-healing-400 flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </button>
            </div>

            {/* Live preview */}
            <div className={`rounded-xl p-4 mt-2 border transition-colors duration-300 ${
              isDark
                ? 'bg-gray-900 border-gray-700'
                : 'bg-gradient-to-r from-emerald-50 to-sky-50 border-gray-200'
            }`}>
              <p className={`text-xs font-medium mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Preview
              </p>
              <div className="flex gap-2">
                <div className={`px-3 py-2 rounded-xl text-xs max-w-[60%] ${
                  isDark
                    ? 'bg-gray-700 text-gray-200'
                    : 'bg-white shadow-sm text-gray-700 border border-gray-100'
                }`}>
                  Hello! How are you feeling? 🌿
                </div>
              </div>
              <div className="flex justify-end mt-2">
                <div className="px-3 py-2 rounded-xl text-xs bg-gradient-to-r from-healing-400 to-nature-400 text-white max-w-[60%]">
                  I feel peaceful today 😊
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Language Card */}
        <div className={`rounded-2xl shadow-xl overflow-hidden transition-colors duration-300 ${
          isDark ? 'bg-gray-800/80 border border-gray-700' : 'bg-white/80 backdrop-blur-md border border-white/30'
        }`}>
          <div className="bg-gradient-to-r from-nature-400 to-healing-400 px-6 py-4">
            <h2 className="text-white font-semibold text-lg">🌐 {t.language}</h2>
          </div>

          <div className="p-6">
            <p className={`text-sm font-medium mb-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {t.langLabel}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.entries(LANGUAGES).map(([code, { label, flag }]) => (
                <button
                  key={code}
                  onClick={() => setLanguage(code)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm border transition-all duration-150 ${
                    language === code
                      ? 'border-healing-400 bg-healing-50 text-healing-700 font-medium shadow-sm'
                      : isDark
                        ? 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500 hover:bg-gray-700'
                        : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 hover:bg-white'
                  }`}
                >
                  <span className="text-lg">{flag}</span>
                  <span className="truncate">{label}</span>
                  {language === code && <span className="ml-auto text-healing-500 text-xs">✓</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Crisis resources card */}
        <div className={`rounded-2xl overflow-hidden shadow-xl ${
          isDark ? 'bg-gray-800/80 border border-gray-700' : 'bg-white/80 backdrop-blur-md border border-white/30'
        }`}>
          <div className="bg-gradient-to-r from-red-400 to-orange-400 px-6 py-4">
            <h2 className="text-white font-semibold text-lg">{t.crisisTitle}</h2>
          </div>
          <div className="p-6">
            <p className={`text-sm mb-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{t.crisisBody}</p>
            <div className="space-y-2">
              {[
                { label: '🇮🇳 iCall (India)', val: '9152987821' },
                { label: '🇮🇳 Vandrevala Foundation (24/7)', val: '1860-2662-345' },
                { label: '📱 Crisis Text Line', val: 'Text HOME to 741741' },
                { label: '🌍 IASP Directory', val: 'iasp.info/resources/Crisis_Centres' },
              ].map(({ label, val }) => (
                <div key={label} className={`flex items-center justify-between px-4 py-2 rounded-lg ${
                  isDark ? 'bg-gray-700' : 'bg-red-50'
                }`}>
                  <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{label}</span>
                  <span className={`text-xs font-bold ${isDark ? 'text-red-400' : 'text-red-600'}`}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          className={`w-full py-4 rounded-2xl font-semibold text-white text-sm transition-all duration-200 shadow-lg ${
            saved
              ? 'bg-green-500 scale-95'
              : 'bg-gradient-to-r from-healing-400 to-nature-400 hover:from-healing-500 hover:to-nature-500 hover:shadow-xl hover:scale-[1.01]'
          }`}
        >
          {saved ? '✅ Saved! Returning to chat…' : t.saveSettings}
        </button>

        <p className={`text-center text-xs ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
          MindMate v2.0 · Free AI · No data sold · Your privacy matters
        </p>
      </div>
    </div>
  );
};

export default SettingsPage;
