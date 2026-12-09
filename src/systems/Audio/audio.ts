let ctx: AudioContext | null = null
let musicTimer: number | undefined
let vols = { music: 0.5, sfx: 0.7 }

export function setVolumes(v: { music: number; sfx: number }): void { vols = { ...v } }

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, dur: number, vol: number, type: OscillatorType = 'sine', delay = 0): void {
  if (vol <= 0.0005) return
  const c = getCtx()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  const t = c.currentTime + delay
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g)
  g.connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

export type Sfx = 'coin' | 'bell' | 'click' | 'warn' | 'levelup' | 'order'

export function sfx(name: Sfx): void {
  const v = vols.sfx * 0.3
  switch (name) {
    case 'coin': tone(880, 0.12, v, 'triangle'); tone(1320, 0.22, v, 'triangle', 0.08); break
    case 'bell': tone(1046, 0.5, v, 'sine'); tone(1568, 0.6, v * 0.7, 'sine', 0.05); break
    case 'click': tone(520, 0.06, v * 0.7, 'square'); break
    case 'warn': tone(220, 0.25, v, 'sawtooth'); break
    case 'order': tone(660, 0.1, v, 'triangle'); tone(880, 0.14, v, 'triangle', 0.1); break
    case 'levelup': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, v, 'triangle', i * 0.1)); break
  }
}

export function startMusic(): void {
  stopMusic()
  const notes = [261.63, 329.63, 392, 440, 523.25, 392, 329.63, 293.66]
  let i = 0
  musicTimer = window.setInterval(() => {
    const f = notes[i++ % notes.length]
    tone(f, 1.6, vols.music * 0.06)
    if (i % 4 === 0) tone(f / 2, 2.4, vols.music * 0.05)
  }, 1200)
}

export function stopMusic(): void {
  if (musicTimer !== undefined) {
    window.clearInterval(musicTimer)
    musicTimer = undefined
  }
}
