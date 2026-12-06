import { useCallback, useState } from 'react';
import { ChartresExperience } from './components/ChartresExperience';
import { FirenzeExperience } from './components/FirenzeExperience';
import { LandingPage } from './components/LandingPage';
import { NotreDameExperience } from './components/NotreDameExperience';
import { PantheonExperience } from './components/PantheonExperience';
import { SainteChapelleExperience } from './components/SainteChapelleExperience';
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
    case 'cattedrale-di-chartres':
      return (
        <ChartresExperience
          autoStartTour={activeSession.autoStartTour}
          onExitToCatalog={handleExitToCatalog}
        />
      );
    case 'sainte-chapelle':
      return (
        <SainteChapelleExperience
          autoStartTour={activeSession.autoStartTour}
          onExitToCatalog={handleExitToCatalog}
        />
      );
    case 'santa-maria-del-fiore':
      return (
        <FirenzeExperience
          autoStartTour={activeSession.autoStartTour}
          onExitToCatalog={handleExitToCatalog}
        />
      );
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
