// Lightweight synthesized SFX/ambience — no audio files needed.
let ctx: AudioContext | null = null
let humGain: GainNode | null = null
let humSource: AudioBufferSourceNode | null = null
let enabled = false

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  return ctx
}

export function isSoundEnabled() {
  return enabled
}

export function playClick() {
  if (!enabled) return
  const c = getCtx()
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(720, c.currentTime)
  osc.frequency.exponentialRampToValueAtTime(220, c.currentTime + 0.09)
  gain.gain.setValueAtTime(0.06, c.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.12)
  osc.connect(gain).connect(c.destination)
  osc.start()
  osc.stop(c.currentTime + 0.13)
}

function startHum() {
  const c = getCtx()
  const bufferSize = 2 * c.sampleRate
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
  const data = buffer.getChannelData(0)
  let lastOut = 0
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1
    lastOut = (lastOut + 0.02 * white) / 1.02
    data[i] = lastOut * 3.2
  }
  humSource = c.createBufferSource()
  humSource.buffer = buffer
  humSource.loop = true
  humGain = c.createGain()
  humGain.gain.value = 0
  humSource.connect(humGain).connect(c.destination)
  humSource.start()
  humGain.gain.linearRampToValueAtTime(0.022, c.currentTime + 0.8)
}

function stopHum() {
  const source = humSource
  const gain = humGain
  if (gain) {
    const c = getCtx()
    gain.gain.linearRampToValueAtTime(0, c.currentTime + 0.4)
  }
  window.setTimeout(() => {
    source?.stop()
  }, 500)
  humSource = null
  humGain = null
}

export function toggleSound() {
  enabled = !enabled
  const c = getCtx()
  if (c.state === 'suspended') c.resume()
  if (enabled) {
    startHum()
    playClick()
  } else {
    stopHum()
  }
  return enabled
}
