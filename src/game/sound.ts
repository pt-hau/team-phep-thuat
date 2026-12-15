/**
 * Âm thanh tổng hợp bằng WebAudio, không cần file nhạc.
 * Mỗi hiệu ứng là vài nốt/tần số ngắn. Không bao giờ ném lỗi ra ngoài.
 */
let ctx: AudioContext | null = null
let muted = false

export function setSoundMuted(m: boolean) {
  muted = m
  if (m) { cancelSpeech(); stopMusic() } else startMusic()
}

function audio(): AudioContext | null {
  if (muted) return null
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, delay = 0) {
  const ac = audio()
  if (!ac) return
  try {
    const t0 = ac.currentTime + delay
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(g).connect(ac.destination)
    osc.start(t0)
    osc.stop(t0 + dur + 0.05)
  } catch { /* bỏ qua */ }
}

/** Tiếng bấm nút. */
export function playClick() { tone(660, 0.07, 'triangle', 0.05) }
/** Tiếng đánh thường. */
export function playAttack() { tone(180, 0.12, 'sawtooth', 0.08); tone(90, 0.1, 'square', 0.05, 0.02) }
/** Tiếng tung chiêu: 3 nốt lên cao. */
export function playSkill() { tone(440, 0.1, 'triangle', 0.08); tone(587, 0.1, 'triangle', 0.08, 0.09); tone(880, 0.16, 'triangle', 0.09, 0.18) }
/** Tiếng trúng đòn. */
export function playHit() { tone(120, 0.14, 'sine', 0.1) }
/** Tiếng nhận xu / mở rương. */
export function playCoin() { tone(988, 0.09, 'sine', 0.07); tone(1319, 0.14, 'sine', 0.07, 0.08) }
/** Nhạc thắng: 4 nốt fanfare. */
export function playWin() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.12)) }
/** Nhạc thua: 3 nốt đi xuống. */
export function playLose() { [392, 330, 262].forEach((f, i) => tone(f, 0.18, 'triangle', 0.08, i * 0.13)) }

/* ============================================================================
   v49 — Giọng đọc câu nói (Web Speech API) + nhạc nền ambient (WebAudio).
   Lựa chọn bật/tắt lưu localStorage theo máy (không vào save/đám mây).
   Nút tắt tiếng chung (muted) tắt cả giọng đọc lẫn nhạc nền.
   ========================================================================== */
const VOICE_KEY = 'temPhepThuatSolo_voice_v1'
const MUSIC_KEY = 'temPhepThuatSolo_music_v1'
/** v50: hiệu ứng câu nói (banner + giọng đọc) khi tung chiêu; tắt thì chỉ còn hiệu ứng MOBA. */
const QUOTE_FX_KEY = 'temPhepThuatSolo_quoteFx_v1'
function pref(key: string): boolean {
  try { return localStorage.getItem(key) !== '0' } catch { return true }
}
function setPref(key: string, on: boolean) {
  try { localStorage.setItem(key, on ? '1' : '0') } catch { /* bỏ qua */ }
}
let voiceOn = pref(VOICE_KEY)
let musicOn = pref(MUSIC_KEY)
let quoteFxOn = pref(QUOTE_FX_KEY)
export function isVoiceEnabled() { return voiceOn }
export function isMusicEnabled() { return musicOn }
export function isQuoteFxEnabled() { return quoteFxOn }
export function setQuoteFxEnabled(on: boolean) {
  quoteFxOn = on; setPref(QUOTE_FX_KEY, on)
  if (!on) cancelSpeech()
  publishAudioDebug()
}
export function setVoiceEnabled(on: boolean) {
  voiceOn = on; setPref(VOICE_KEY, on)
  if (!on) cancelSpeech()
  publishAudioDebug()
}
export function setMusicEnabled(on: boolean) {
  musicOn = on; setPref(MUSIC_KEY, on)
  if (on) startMusic(); else stopMusic()
  publishAudioDebug()
}

/* --- Giọng đọc: cao độ/tốc độ theo bậc (thấp cao-nhanh hài, VIP trầm-chậm) --- */
const VOICE_BY_RARITY: Record<string, { pitch: number; rate: number }> = {
  white: { pitch: 1.5, rate: 1.15 },   // N
  green: { pitch: 1.35, rate: 1.1 },   // R
  blue: { pitch: 1.15, rate: 1.05 },   // SR
  purple: { pitch: 0.9, rate: 0.95 },  // SSR
  orange: { pitch: 0.7, rate: 0.9 },   // UR
}
export function cancelSpeech() {
  try { window.speechSynthesis?.cancel() } catch { /* bỏ qua */ }
}
export function speakQuote(text: string, rarity?: string) {
  if (muted || !voiceOn || !quoteFxOn || !text.trim()) return
  try {
    if (typeof window === 'undefined' || !window.speechSynthesis || document.hidden) return
    const synth = window.speechSynthesis
    synth.cancel() // câu mới tới thì hủy câu đang đọc dở, không đọc chồng
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'vi-VN'
    const vi = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith('vi'))
    if (vi) u.voice = vi
    const tone = VOICE_BY_RARITY[rarity ?? 'blue'] ?? VOICE_BY_RARITY.blue
    u.pitch = tone.pitch
    u.rate = tone.rate
    u.volume = 0.95
    synth.speak(u)
  } catch { /* trình duyệt không hỗ trợ giọng đọc: bỏ qua */ }
}

/* --- Nhạc nền ambient: pad hợp âm chậm + arpeggio thưa, loop bằng lịch hẹn --- */
let musicGain: GainNode | null = null
let musicTimer: number | undefined
let arpTimer: number | undefined
let chordIdx = 0
let musicDucked = false
const CHORDS: number[][] = [
  [220, 261.63, 329.63, 493.88],   // Am add9
  [174.61, 220, 261.63, 329.63],   // Fmaj7
  [130.81, 196, 261.63, 329.63],   // Cmaj7 (trầm)
  [196, 246.94, 293.66, 329.63],   // G6
]
function publishAudioDebug() {
  try {
    ;(window as unknown as { __temAudioState?: unknown }).__temAudioState = {
      voiceOn, musicOn, quoteFxOn, muted, musicPlaying: musicTimer !== undefined, musicDucked,
    }
  } catch { /* bỏ qua */ }
}
function playChord(ac: AudioContext) {
  if (!musicGain) return
  const notes = CHORDS[chordIdx % CHORDS.length]
  chordIdx += 1
  const t0 = ac.currentTime
  for (const f of notes) {
    for (const detune of [-4, 4]) {
      const osc = ac.createOscillator()
      const g = ac.createGain()
      osc.type = 'triangle'
      osc.frequency.value = f
      osc.detune.value = detune
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(0.16, t0 + 1.6)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 8.4)
      osc.connect(g).connect(musicGain)
      osc.start(t0)
      osc.stop(t0 + 8.6)
    }
  }
}
function playArp(ac: AudioContext) {
  if (!musicGain || Math.random() < 0.35) return
  const notes = CHORDS[(chordIdx - 1 + CHORDS.length) % CHORDS.length]
  const f = notes[Math.floor(Math.random() * notes.length)] * 2
  const t0 = ac.currentTime
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = 'sine'
  osc.frequency.value = f
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.03)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4)
  osc.connect(g).connect(musicGain)
  osc.start(t0)
  osc.stop(t0 + 1.5)
}
export function startMusic() {
  if (muted || !musicOn || musicTimer !== undefined) { publishAudioDebug(); return }
  const ac = audio()
  if (!ac) { publishAudioDebug(); return }
  try {
    if (!musicGain) {
      musicGain = ac.createGain()
      const filter = ac.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1400
      musicGain.connect(filter).connect(ac.destination)
    }
    musicGain.gain.cancelScheduledValues(ac.currentTime)
    musicGain.gain.setValueAtTime(musicGain.gain.value, ac.currentTime)
    musicGain.gain.linearRampToValueAtTime(musicDucked ? 0.02 : 0.045, ac.currentTime + 1.2)
    playChord(ac)
    musicTimer = window.setInterval(() => playChord(ac), 8000)
    arpTimer = window.setInterval(() => playArp(ac), 1400)
  } catch { /* bỏ qua */ }
  publishAudioDebug()
}
export function stopMusic() {
  if (musicTimer !== undefined) window.clearInterval(musicTimer)
  if (arpTimer !== undefined) window.clearInterval(arpTimer)
  musicTimer = undefined
  arpTimer = undefined
  try {
    if (ctx && musicGain) {
      musicGain.gain.cancelScheduledValues(ctx.currentTime)
      musicGain.gain.setValueAtTime(musicGain.gain.value, ctx.currentTime)
      musicGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4)
    }
  } catch { /* bỏ qua */ }
  publishAudioDebug()
}
/** Vào trận giảm nhẹ nhạc nền để không át hiệu ứng/giọng đọc. */
export function setMusicDucked(ducked: boolean) {
  musicDucked = ducked
  try {
    if (ctx && musicGain && musicTimer !== undefined) {
      musicGain.gain.cancelScheduledValues(ctx.currentTime)
      musicGain.gain.setValueAtTime(musicGain.gain.value, ctx.currentTime)
      musicGain.gain.linearRampToValueAtTime(ducked ? 0.02 : 0.045, ctx.currentTime + 0.8)
    }
  } catch { /* bỏ qua */ }
  publishAudioDebug()
}
