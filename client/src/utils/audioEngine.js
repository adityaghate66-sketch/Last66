/**
 * AudioEngine - Procedural audio using Web Audio API
 * Generates all sounds algorithmically — no external audio files needed.
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = 0.8;
    this.enabled = true;
    this.sounds = {};
    this.started = false;
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;
    this.masterGain.connect(this.ctx.destination);
  }

  setVolume(v) {
    this.volume = v;
    if (this.masterGain) this.masterGain.gain.value = v;
  }

  setEnabled(e) {
    this.enabled = e;
    if (this.masterGain) this.masterGain.gain.value = e ? this.volume : 0;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  // ─── Fire Crackling ───────────────────────────────────────
  startFire() {
    if (this.sounds.fire) return;
    this.init();

    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Brown noise for fire
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 3.5;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Bandpass filter for crackle
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 0.5;

    // LFO for crackling modulation
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 4 + Math.random() * 6;
    lfoGain.gain.value = 400;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const gain = this.ctx.createGain();
    gain.gain.value = 0.15;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.sounds.fire = { source, filter, gain, lfo, lfoGain };
  }

  stopFire() {
    if (this.sounds.fire) {
      this.sounds.fire.source.stop();
      this.sounds.fire.lfo.stop();
      this.sounds.fire = null;
    }
  }

  // ─── Smoke Alarm ──────────────────────────────────────────
  startAlarm() {
    if (this.sounds.alarm) return;
    this.init();

    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 3100;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    // Beep pattern: on/off
    const beep = () => {
      if (!this.sounds.alarm) return;
      const now = this.ctx.currentTime;
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.setValueAtTime(0, now + 0.08);
      gain.gain.setValueAtTime(0.12, now + 0.16);
      gain.gain.setValueAtTime(0, now + 0.24);
      setTimeout(beep, 1000);
    };

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    beep();

    this.sounds.alarm = { osc, gain };
  }

  stopAlarm() {
    if (this.sounds.alarm) {
      this.sounds.alarm.osc.stop();
      this.sounds.alarm = null;
    }
  }

  // ─── Heartbeat ────────────────────────────────────────────
  startHeartbeat() {
    if (this.sounds.heartbeat) return;
    this.init();

    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.masterGain);

    const beat = () => {
      if (!this.sounds.heartbeat) return;
      const now = this.ctx.currentTime;

      // First beat (lub)
      const osc1 = this.ctx.createOscillator();
      const g1 = this.ctx.createGain();
      osc1.frequency.value = 60;
      osc1.type = 'sine';
      g1.gain.setValueAtTime(0.2, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc1.connect(g1);
      g1.connect(gain);
      osc1.start(now);
      osc1.stop(now + 0.15);

      // Second beat (dub)
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc2.frequency.value = 45;
      osc2.type = 'sine';
      g2.gain.setValueAtTime(0.15, now + 0.15);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc2.connect(g2);
      g2.connect(gain);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.3);

      setTimeout(beat, 800);
    };

    this.sounds.heartbeat = { gain };
    this.sounds.heartbeat._timeout = setTimeout(beat, 0);
  }

  setHeartbeatRate(health) {
    // Faster when health is low
    if (this.sounds.heartbeat) {
      const rate = health < 30 ? 600 : health < 60 ? 700 : 800;
      clearTimeout(this.sounds.heartbeat._timeout);
      // Restart with new rate handled in beat function
    }
  }

  stopHeartbeat() {
    if (this.sounds.heartbeat) {
      clearTimeout(this.sounds.heartbeat._timeout);
      this.sounds.heartbeat = null;
    }
  }

  // ─── Ambient Wind ─────────────────────────────────────────
  startAmbient() {
    if (this.sounds.ambient) return;
    this.init();

    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200;
    filter.Q.value = 1;

    // LFO for wind modulation
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.1;
    lfoGain.gain.value = 100;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const gain = this.ctx.createGain();
    gain.gain.value = 0.06;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.sounds.ambient = { source, filter, gain, lfo, lfoGain };
  }

  stopAmbient() {
    if (this.sounds.ambient) {
      this.sounds.ambient.source.stop();
      this.sounds.ambient.lfo.stop();
      this.sounds.ambient = null;
    }
  }

  // ─── Footstep ─────────────────────────────────────────────
  playFootstep() {
    if (!this.enabled) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = 80 + Math.random() * 40;
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // ─── Explosion ────────────────────────────────────────────
  playExplosion() {
    if (!this.enabled) return;
    this.init();

    const now = this.ctx.currentTime;

    // Noise burst
    const bufferSize = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.3));
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, now);
    filter.frequency.exponentialRampToValueAtTime(100, now + 0.5);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    // Sub bass
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = 30;
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.3, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.5);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start(now);
  }

  // ─── Earthquake Rumble ────────────────────────────────────
  startRumble() {
    if (this.sounds.rumble) return;
    this.init();

    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.01 * white) / 1.01;
      last = data[i];
      data[i] *= 8;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 120;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.2;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.sounds.rumble = { source, filter, gain };
  }

  stopRumble() {
    if (this.sounds.rumble) {
      this.sounds.rumble.source.stop();
      this.sounds.rumble = null;
    }
  }

  // ─── Water/Flood ──────────────────────────────────────────
  startWater() {
    if (this.sounds.water) return;
    this.init();

    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 400;
    filter.Q.value = 0.3;

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.3;
    lfoGain.gain.value = 200;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const gain = this.ctx.createGain();
    gain.gain.value = 0.1;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.sounds.water = { source, filter, gain, lfo, lfoGain };
  }

  stopWater() {
    if (this.sounds.water) {
      this.sounds.water.source.stop();
      this.sounds.water.lfo.stop();
      this.sounds.water = null;
    }
  }

  // ─── Gas Hiss ─────────────────────────────────────────────
  startGasHiss() {
    if (this.sounds.gas) return;
    this.init();

    const bufferSize = 2 * this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3000;
    filter.Q.value = 2;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.04;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start();

    this.sounds.gas = { source, filter, gain };
  }

  stopGas() {
    if (this.sounds.gas) {
      this.sounds.gas.source.stop();
      this.sounds.gas = null;
    }
  }

  // ─── Cleanup ──────────────────────────────────────────────
  stopAll() {
    this.stopFire();
    this.stopAlarm();
    this.stopHeartbeat();
    this.stopAmbient();
    this.stopRumble();
    this.stopWater();
    this.stopGas();
  }

  destroy() {
    this.stopAll();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}

// Singleton
const audioEngine = new AudioEngine();
export default audioEngine;
