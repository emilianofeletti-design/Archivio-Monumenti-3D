type SpeakingListener = (speaking: boolean) => void;

function splitIntoSpeechChunks(text: string, maxLen = 210): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];

  // Split by sentence-ending punctuation first
  const rawSentences = clean.split(/(?<=[.!?…])\s+/);
  const chunks: string[] = [];

  for (const sentence of rawSentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (trimmed.length <= maxLen) {
      chunks.push(trimmed);
      continue;
    }

    // Sub-split overly long sentences on commas, semicolons, or colons so Chrome Web Speech never stalls
    const clauses = trimmed.split(/(?<=[,;:])\s+/);
    let current = '';
    for (const clause of clauses) {
      if (!current) {
        current = clause;
      } else if (current.length + 1 + clause.length <= maxLen) {
        current += ' ' + clause;
      } else {
        chunks.push(current);
        current = clause;
      }
    }
    if (current) {
      chunks.push(current);
    }
  }

  return chunks;
}

class ItalianTourNarrator {
  private supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  private preferredVoice: SpeechSynthesisVoice | null = null;
  private muted = false;
  private speaking = false;
  private paused = false;
  private sessionId = 0;

  private chunks: string[] = [];
  private chunkIndex = 0;
  private watchdogTimer: number | null = null;
  private listeners = new Set<SpeakingListener>();

  constructor() {
    if (!this.supported) return;
    this.selectItalianVoice();
    window.speechSynthesis.addEventListener?.('voiceschanged', this.handleVoicesChanged);
  }

  private handleVoicesChanged = () => {
    this.selectItalianVoice();
  };

  private selectItalianVoice() {
    if (!this.supported) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    const italianVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('it'));
    if (!italianVoices.length) return;

    // Prefer high-quality natural/neural Italian voices if present
    const preferredOrder = [
      'google italiano',
      'alice',
      'federica',
      'elsa',
      'isabella',
      'paola',
      'luca',
      'cosimo',
      'natural',
    ];

    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -1;

    for (const v of italianVoices) {
      const nameLower = v.name.toLowerCase();
      let score = v.lang.toLowerCase() === 'it-it' ? 10 : 5;
      if (v.localService) score += 2;
      for (let i = 0; i < preferredOrder.length; i++) {
        if (nameLower.includes(preferredOrder[i])) {
          score += 30 - i * 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }

    this.preferredVoice = best ?? italianVoices[0];
  }

  public isSupported(): boolean {
    return this.supported;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  public subscribe(listener: SpeakingListener): () => void {
    this.listeners.add(listener);
    listener(this.speaking);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setSpeaking(next: boolean) {
    if (this.speaking === next) return;
    this.speaking = next;
    this.listeners.forEach((fn) => fn(next));
  }

  private clearWatchdog() {
    if (this.watchdogTimer !== null) {
      window.clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }

  /**
   * Call synchronously inside a user-click handler ("Avvia Tour Guidato")
   * to unlock browser Web Speech audio before asynchronous tour arrivals.
   */
  public unlockOnUserGesture() {
    if (!this.supported || this.muted) return;
    try {
      this.selectItalianVoice();
      if (!window.speechSynthesis.speaking) {
        const u = new SpeechSynthesisUtterance(' ');
        u.lang = 'it-IT';
        u.volume = 0;
        u.rate = 2;
        window.speechSynthesis.speak(u);
      }
    } catch {
      // Ignore if browser restricts empty utterance
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stop(false);
    }
  }

  public speak(text: string) {
    this.stop(false);
    if (!this.supported || this.muted) {
      this.setSpeaking(false);
      return;
    }

    this.selectItalianVoice();
    this.chunks = splitIntoSpeechChunks(text);
    this.chunkIndex = 0;
    this.paused = false;

    if (!this.chunks.length) {
      this.setSpeaking(false);
      return;
    }

    this.setSpeaking(true);
    const currentSession = this.sessionId;
    this.speakCurrentChunk(currentSession);
  }

  public pause() {
    if (!this.supported || !this.speaking) return;
    this.paused = true;
    this.sessionId += 1;
    this.clearWatchdog();
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser quirks
    }
    this.setSpeaking(false);
  }

  public resume() {
    if (!this.supported || this.muted || !this.paused) return;
    if (this.chunkIndex >= this.chunks.length) {
      this.paused = false;
      this.setSpeaking(false);
      return;
    }

    this.paused = false;
    this.setSpeaking(true);
    const currentSession = ++this.sessionId;
    this.speakCurrentChunk(currentSession);
  }

  public stop(clearQueue = true) {
    this.sessionId += 1;
    this.clearWatchdog();
    this.paused = false;
    if (clearQueue) {
      this.chunks = [];
      this.chunkIndex = 0;
    }
    if (this.supported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser quirks
      }
    }
    this.setSpeaking(false);
  }

  private speakCurrentChunk(activeSession: number) {
    if (!this.supported || this.muted || this.paused) return;
    if (activeSession !== this.sessionId) return;

    if (this.chunkIndex >= this.chunks.length) {
      this.setSpeaking(false);
      return;
    }

    const chunkText = this.chunks[this.chunkIndex];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    utterance.lang = 'it-IT';
    if (this.preferredVoice) {
      utterance.voice = this.preferredVoice;
    }
    utterance.rate = 0.98;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    let handled = false;
    const advance = () => {
      if (handled || activeSession !== this.sessionId || this.paused) return;
      handled = true;
      this.clearWatchdog();
      this.chunkIndex += 1;
      if (this.chunkIndex < this.chunks.length) {
        this.speakCurrentChunk(activeSession);
      } else {
        this.setSpeaking(false);
      }
    };

    utterance.onend = advance;
    utterance.onerror = advance;

    // Conservative watchdog so stalled Chromium speechSynthesis never deadlocks the tour
    const maxExpectedMs = Math.max(7000, chunkText.length * 115);
    this.clearWatchdog();
    this.watchdogTimer = window.setTimeout(advance, maxExpectedMs);

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      advance();
    }
  }

  public dispose() {
    this.stop(true);
    if (this.supported) {
      window.speechSynthesis.removeEventListener?.('voiceschanged', this.handleVoicesChanged);
    }
    this.listeners.clear();
  }
}

export const tourNarrator = new ItalianTourNarrator();
