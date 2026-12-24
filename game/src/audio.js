// Tiny WebAudio chimes, created only after the first user gesture.
export function createValeChimes() {
  let audioContext = null;

  function ensureAudioContext() {
    if (!audioContext && window.AudioContext) {
      audioContext = new window.AudioContext();
    }
    return audioContext;
  }

  function playTone(toneHz, toneSeconds, toneDelay) {
    const readyContext = ensureAudioContext();
    if (!readyContext) {
      return;
    }
    const oscillatorNode = readyContext.createOscillator();
    const gainNode = readyContext.createGain();
    const startAt = readyContext.currentTime + toneDelay;
    oscillatorNode.type = "triangle";
    oscillatorNode.frequency.value = toneHz;
    gainNode.gain.setValueAtTime(0.12, startAt);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startAt + toneSeconds);
    oscillatorNode.connect(gainNode);
    gainNode.connect(readyContext.destination);
    oscillatorNode.start(startAt);
    oscillatorNode.stop(startAt + toneSeconds + 0.02);
  }

  function playPickupChime() {
    playTone(660, 0.16, 0);
    playTone(990, 0.2, 0.09);
  }

  function playDeliveryFanfare() {
    playTone(523, 0.18, 0);
    playTone(659, 0.18, 0.12);
    playTone(784, 0.26, 0.24);
    playTone(1046, 0.34, 0.38);
  }

  function playSentryAlarm() {
    playTone(220, 0.22, 0);
    playTone(185, 0.28, 0.14);
  }

  return { playPickupChime, playDeliveryFanfare, playSentryAlarm };
}
