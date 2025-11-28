import React from 'react';
import { AppProvider } from './contexts/AppContext';
import AppRouter from './router/AppRouter';
import TourGuide from './components/onboarding/TourGuide';
import HelpCenter from './components/onboarding/HelpCenter';
import './index.css';

function App() {
  return (
    <AppProvider>
      <AppRouter />
      <TourGuide />
      <HelpCenter />
    </AppProvider>
  );
}

export default App;