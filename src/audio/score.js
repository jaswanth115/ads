import * as Tone from 'tone';

/**
 * Cinematic, minimal generative score for the Playbook ad.
 */
export function createScore() {
  const master = new Tone.Gain(0).toDestination();
  let mediaDest = null;
  const limiter = new Tone.Limiter(-1.2).connect(master);
  const reverb = new Tone.Reverb({ decay: 4.5, wet: 0.28, preDelay: 0.02 }).connect(limiter);
  const delay = new Tone.FeedbackDelay({ delayTime: 0.42, feedback: 0.18, wet: 0.12 }).connect(reverb);

  const droneFilter = new Tone.Filter({ frequency: 180, type: 'lowpass', Q: 0.7 }).connect(reverb);
  const droneGain = new Tone.Gain(0).connect(droneFilter);
  const drone = new Tone.Oscillator({ type: 'sine', frequency: 55 }).connect(droneGain);
  const subGain = new Tone.Gain(0.07).connect(droneFilter);
  const sub = new Tone.Oscillator({ type: 'sine', frequency: 36 }).connect(subGain);

  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 2.5, decay: 1.2, sustain: 0.55, release: 4 },
    volume: -22,
  }).connect(delay);

  const bell = new Tone.MetalSynth({
    frequency: 220,
    envelope: { attack: 0.001, decay: 1.6, release: 0.4 },
    harmonicity: 4.2,
    modulationIndex: 18,
    resonance: 2800,
    octaves: 1.4,
    volume: -14,
  }).connect(reverb);

  const tick = new Tone.MembraneSynth({
    pitchDecay: 0.008,
    octaves: 1.2,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.04 },
    volume: -28,
  }).connect(limiter);

  const clickFilter = new Tone.Filter(2400, 'bandpass').connect(limiter);
  const click = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.001, decay: 0.02, sustain: 0, release: 0.01 },
    volume: -36,
  }).connect(clickFilter);

  const ping = new Tone.Synth({
    oscillator: { type: 'sine' },
    envelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.3 },
    volume: -18,
  }).connect(delay);

  const heart = new Tone.MembraneSynth({
    pitchDecay: 0.05,
    octaves: 2.5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.35, sustain: 0.01, release: 0.2 },
    volume: -20,
  }).connect(droneFilter);

  const noiseFilter = new Tone.Filter(900, 'lowpass').connect(reverb);
  const noiseBurst = new Tone.NoiseSynth({
    noise: { type: 'brown' },
    envelope: { attack: 0.4, decay: 0.8, sustain: 0.25, release: 1.5 },
    volume: -32,
  }).connect(noiseFilter);

  let started = false;
  let scheduled = false;

  function schedule() {
    const t = Tone.getTransport();

    t.schedule((time) => {
      droneGain.gain.setValueAtTime(0, time);
      droneGain.gain.linearRampToValueAtTime(0.22, time + 3);
      droneFilter.frequency.setValueAtTime(120, time);
      droneFilter.frequency.linearRampToValueAtTime(220, time + 8);
    }, 0);

    t.schedule((time) => {
      bell.triggerAttackRelease('C4', '2n', time, 0.7);
      bell.triggerAttackRelease('G4', '2n', time + 0.08, 0.35);
    }, 5.4);

    new Tone.Loop((time) => {
      tick.triggerAttackRelease('C2', '32n', time, 0.25);
    }, '4n')
      .start(8)
      .stop(31);

    new Tone.Loop((time) => {
      if (Math.random() > 0.45) click.triggerAttackRelease('16n', time);
    }, '8n')
      .start(12)
      .stop(52);

    t.schedule((time) => {
      pad.triggerAttackRelease(['A2', 'E3'], 8, time, 0.35);
    }, 12);

    t.schedule((time) => {
      pad.triggerAttackRelease(['F2', 'C3', 'A3'], 6, time, 0.28);
    }, 22);

    t.schedule((time) => {
      droneGain.gain.linearRampToValueAtTime(0.32, time + 4);
      droneFilter.frequency.linearRampToValueAtTime(480, time + 10);
      noiseBurst.triggerAttackRelease(8, time);
    }, 32);

    t.schedule((time) => {
      noiseBurst.triggerAttackRelease(6, time);
      pad.triggerAttackRelease(['Bb2', 'F3'], 5, time, 0.2);
    }, 42);

    t.schedule((time) => {
      droneGain.gain.linearRampToValueAtTime(0.08, time + 0.3);
      droneFilter.frequency.linearRampToValueAtTime(140, time + 0.5);
    }, 56);

    new Tone.Loop((time) => {
      heart.triggerAttackRelease('C1', '8n', time, 0.55);
      heart.triggerAttackRelease('C1', '8n', time + 0.55, 0.35);
    }, 2)
      .start(57)
      .stop(72);

    t.schedule((time) => {
      pad.triggerAttackRelease(['G2', 'D3'], 6, time, 0.22);
    }, 65);

    [74.5, 78.0, 81.0, 84.0].forEach((sec, i) => {
      t.schedule((time) => {
        ping.triggerAttackRelease(i % 2 === 0 ? 'E5' : 'B4', '8n', time, 0.4);
      }, sec);
    });

    t.schedule((time) => {
      droneGain.gain.linearRampToValueAtTime(0.14, time + 2);
      droneFilter.frequency.linearRampToValueAtTime(260, time + 3);
      pad.triggerAttackRelease(['A2', 'E3', 'B3'], 10, time, 0.4);
    }, 91);

    t.schedule((time) => {
      pad.triggerAttackRelease(['F2', 'C3', 'A3'], 8, time, 0.35);
    }, 98);

    t.schedule((time) => {
      droneGain.gain.linearRampToValueAtTime(0.18, time + 1);
      pad.triggerAttackRelease(['E3', 'B3'], 12, time, 0.45);
      bell.triggerAttackRelease('E4', '1n', time + 0.4, 0.25);
    }, 106);

    t.schedule((time) => {
      master.gain.linearRampToValueAtTime(0.55, time + 4);
    }, 114);

    t.schedule((time) => {
      master.gain.linearRampToValueAtTime(0, time + 3);
    }, 118);
  }

  async function start() {
    await Tone.start();
    await reverb.generate();
    if (!started) {
      drone.start();
      sub.start();
      started = true;
    }
    Tone.getTransport().cancel(0);
    Tone.getTransport().bpm.value = 60;
    Tone.getTransport().position = 0;
    schedule();
    scheduled = true;
    master.gain.rampTo(1, 0.4);
    Tone.getTransport().start('+0.05');
  }

  function stop() {
    Tone.getTransport().stop();
    Tone.getTransport().position = 0;
    master.gain.rampTo(0, 0.25);
  }

  function getAudioStream() {
    if (!mediaDest) {
      mediaDest = Tone.getContext().createMediaStreamDestination();
      master.connect(mediaDest);
    }
    return mediaDest.stream;
  }

  return { start, stop, getAudioStream, get scheduled() { return scheduled; } };
}
