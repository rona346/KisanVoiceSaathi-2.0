import { useEffect, useState } from 'react';
import { AssistantView } from './components/assistant/AssistantView';
import { LandingPage } from './components/landing/LandingPage';
import './App.css';

function getRouteFromHash() {
  if (typeof window === 'undefined') return '/';
  const hash = window.location.hash || '#/';
  if (hash === '#/assistant' || hash.startsWith('#/assistant/')) {
    return '/assistant';
  }
  return '/';
}

export default function App() {
  const [language, setLanguage] = useState('hi');
  const [route, setRoute] = useState(getRouteFromHash);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleHashChange = () => {
      setRoute(getRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (route === '/assistant') {
    return (
      <AssistantView language={language} onToggleLanguage={setLanguage} />
    );
  }

  return (
    <LandingPage language={language} onToggleLanguage={setLanguage} />
  );
}
