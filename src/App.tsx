import { useCallback, useState } from 'react';
import { LandingPage } from './components/LandingPage';
import { NotreDameExperience } from './components/NotreDameExperience';
import { PantheonExperience } from './components/PantheonExperience';
import { screenWakeLock } from './utils/screenWakeLock';
import { tourNarrator } from './utils/tourSpeech';

interface ActiveSession {
  monumentId: string;
  autoStartTour: boolean;
}

export default function App() {
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);

  const handleEnterMonument = useCallback((monumentId: string, autoStartTour = false) => {
    void screenWakeLock.ensureActive();
    if (autoStartTour) {
      tourNarrator.unlockOnUserGesture();
    }
    setActiveSession({ monumentId, autoStartTour });
  }, []);

  const handleExitToCatalog = useCallback(() => {
    tourNarrator.stop(true);
    screenWakeLock.stop();
    setActiveSession(null);
  }, []);

  if (!activeSession) {
    return <LandingPage onEnterMonument={handleEnterMonument} />;
  }

  switch (activeSession.monumentId) {
    case 'pantheon-roma':
      return (
        <PantheonExperience
          autoStartTour={activeSession.autoStartTour}
          onExitToCatalog={handleExitToCatalog}
        />
      );
    case 'notre-dame-de-paris':
    default:
      return (
        <NotreDameExperience
          autoStartTour={activeSession.autoStartTour}
          onExitToCatalog={handleExitToCatalog}
        />
      );
  }
}
