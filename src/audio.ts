let audioContext: AudioContext | null = null;
let muted = false;

let ambientOscillator: OscillatorNode | null = null;
let ambientGain: GainNode | null = null;

function getContext(): AudioContext {
    if (!audioContext) {
        audioContext = new AudioContext();
    }

    return audioContext;
}

export async function initializeAudio() {
    const context = getContext();

    if (context.state === 'suspended') {
        await context.resume();
    }
}

function playTone(
    frequency: number,
    duration: number,
    volume = 0.08,
    delay = 0,
    type: OscillatorType = 'sine',
) {
    if (muted || !audioContext || audioContext.state !== 'running') return;

    const context = audioContext;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + delay;

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start(start);
    oscillator.stop(start + duration);

    oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
    };
}

export function playStartup() {
    playTone(110, 0.6, 0.06);
    playTone(220, 0.4, 0.05, 0.25);
    playTone(440, 0.3, 0.04, 0.55);
}

export function playClick() {
    playTone(320, 0.07, 0.025, 0, 'triangle');
}

export function playNotification() {
    playTone(400, 0.2);
    playTone(660, 0.25, 0.06, 0.15);
}

export function playEvidence() {
    playTone(523, 0.15);
    playTone(784, 0.25, 0.06, 0.12);
}

export function playCompletion() {
    playTone(392, 0.3);
    playTone(523, 0.3, 0.06, 0.2);
    playTone(784, 0.5, 0.06, 0.4);
}

export function startAmbience() {
    if (muted || ambientOscillator || !audioContext) return;

    const context = audioContext;

    ambientOscillator = context.createOscillator();
    ambientGain = context.createGain();

    ambientOscillator.type = 'sine';
    ambientOscillator.frequency.value = 55;
    ambientGain.gain.value = 0.018;

    ambientOscillator.connect(ambientGain);
    ambientGain.connect(context.destination);

    ambientOscillator.start();
}

export function stopAmbience() {
    ambientOscillator?.stop();
    ambientOscillator?.disconnect();
    ambientGain?.disconnect();

    ambientOscillator = null;
    ambientGain = null;
}

export function setAudioMuted(value: boolean) {
    muted = value;

    if (muted) {
        stopAmbience();
    }
}
