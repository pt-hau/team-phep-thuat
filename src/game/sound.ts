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
function pref(key: string, defaultOn = true): boolean {
  try { const v = localStorage.getItem(key); return v === null ? defaultOn : v !== '0' } catch { return defaultOn }
}
function setPref(key: string, on: boolean) {
  try { localStorage.setItem(key, on ? '1' : '0') } catch { /* bỏ qua */ }
}
/** v60: giọng đọc mặc định TẮT (user thấy chưa hay, để đó khi cần bật lại
 *  trong modal tài khoản). Ai đã tự bật/tắt trước đó giữ nguyên pref đã lưu. */
let voiceOn = pref(VOICE_KEY, false)
let musicOn = pref(MUSIC_KEY)
let quoteFxOn = pref(QUOTE_FX_KEY)
export function isVoiceEnabled() { return voiceOn }
/** Tiếng chung đang tắt hay không (nút loa trên header). */
export function isSoundMuted() { return muted }
/** v70: giọng đọc thực sự sẽ kêu khi tung chiêu (💬 bật + 🗣️ bật + tiếng chung bật)
 *  — banner câu nói dựa vào đây để hiện 3 giây cho nghe hết câu, còn lại 1 giây. */
export function isVoiceAudible() { return quoteFxOn && voiceOn && !muted }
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

/* --- Giọng đọc: cao độ/tốc độ theo bậc. v54: giọng cợt nhả Gen Z — trẻ trung,
   lém lỉnh, nhịp nhanh vui; bậc càng cao càng điềm tĩnh ngầu nhẹ, không trẻ con. --- */
const VOICE_BY_RARITY: Record<string, { pitch: number; rate: number }> = {
  white: { pitch: 1.3, rate: 1.12 },   // N
  green: { pitch: 1.22, rate: 1.1 },   // R
  blue: { pitch: 1.12, rate: 1.08 },   // SR
  purple: { pitch: 1.0, rate: 1.02 },  // SSR
  orange: { pitch: 0.9, rate: 0.98 },  // UR
}
/* Chọn voice tiếng Việt tốt nhất máy có: ưu tiên giọng Natural/Online (Edge,
   nghe thật nhất), rồi giọng nam nhận diện được qua tên, tránh giọng robot cũ.
   Danh sách voice nạp bất đồng bộ nên cache + nghe voiceschanged để lần đọc
   sau chọn đúng; chưa có voice vi thì để trình duyệt tự chọn theo lang. */
let cachedViVoice: SpeechSynthesisVoice | null = null
let voicesHooked = false
function scoreViVoice(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase()
  let score = 0
  if (name.includes('natural')) score += 50
  if (name.includes('online')) score += 40
  if (name.includes('neural')) score += 35
  if (/namminh|nam minh|\bnam\b|male|\bminh\b|\bdung\b|\bhuy\b|\btuan\b|\bkhang\b|\bphuc\b|\blong\b|\bhai\b|\bson\b/.test(name)) score += 20
  if (/hoaimy|hoai my|female|\blinh\b|\blan\b|\bhuong\b|\btrang\b|\bchi\b|\bmy\b/.test(name)) score -= 10
  if (name.includes('google')) score += 5 // Google Tiếng Việt rõ hơn giọng hệ thống cũ
  if (!v.localService) score += 8 // giọng online thường mượt hơn giọng cài sẵn
  return score
}
function pickViVoice(): SpeechSynthesisVoice | null {
  try {
    const synth = window.speechSynthesis
    if (!synth) return null
    if (!voicesHooked) {
      voicesHooked = true
      synth.addEventListener?.('voiceschanged', () => { cachedViVoice = null })
    }
    if (cachedViVoice) return cachedViVoice
    const vi = synth.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('vi'))
    if (!vi.length) return null
    cachedViVoice = [...vi].sort((a, b) => scoreViVoice(b) - scoreViVoice(a))[0]
    return cachedViVoice
  } catch { return null }
}
/* --- v56: giọng thu sẵn (public/voice/<slug>.mp3, giọng cợt nhả Gen Z).
   Map theo đúng nguyên văn câu nói trong src/data/stamps.ts. Thiếu file
   (chưa đẩy thư mục voice lên repo / 404) thì tự fallback giọng trình duyệt. --- */
const QUOTE_VOICE_FILES: Record<string, string> = {
  'Ựmmm......ừm.........': 'phuong-1',
  'Đi lazer hong?': 'phuong-2',
  'Em nghỉ là mình nên làm đơn giản thoi': 'phuong-3',
  'Ban đầu em có thiết kế như vầy đâu': 'phuong-4',
  'Anh Lũy, nay họp với bà Anna, anh nói gì với bả': 'phuong-5',
  'Tào lao, im đi!': 'triet-1',
  'Tui sao cũng được!': 'khoa-1',
  'Nay mọi người muốn uống gì?': 'luy-1',
  'Hết tháng này em báo cáo!': 'huy-1',
  'Anh Hậu ơi, xcsdf sdfsf werww': 'huy-pham-1',
  'Nhưng mà hồi nảy nó lỗi á!': 'hoa-1',
  'Ê nha bà!': 'mi-1',
  'Thả tim ngón giữa!': 'trang-1',
  'Cho em xin cục nước đá!': 'uyen-1',
  'Tối ngày AI AI!': 'triet-huy-1',
  'Sóng nước, cuốn phăng tất cả!': 'custom-water-1',
  'Thủy triều đã tới, đừng đứng đó nữa!': 'custom-water-2',
  'Nước lặng thì sâu, sóng này thì đau!': 'custom-water-3',
  'Ngọn lửa này không thể tắt!': 'custom-fire-1',
  'Cháy lên đi, đừng có nguội giữa chừng!': 'custom-fire-2',
  'Lửa đã nhóm, giờ tới lượt ngươi!': 'custom-fire-3',
  'Sấm sét, xé toạc bầu trời!': 'custom-lightning-1',
  'Nghe tiếng sấm chưa? Tới rồi đó!': 'custom-lightning-2',
  'Một tia sét thôi, đủ sáng cả sân!': 'custom-lightning-3',
}
let quoteAudio: HTMLAudioElement | null = null
let quoteAudioSeq = 0
let lastVoiceFile: string | null = null
function stopQuoteAudio() {
  quoteAudioSeq += 1
  if (quoteAudio) {
    try { quoteAudio.pause(); quoteAudio.removeAttribute('src'); quoteAudio.load() } catch { /* bỏ qua */ }
    quoteAudio = null
  }
}
export function cancelSpeech() {
  stopQuoteAudio()
  try { window.speechSynthesis?.cancel() } catch { /* bỏ qua */ }
}
function speakQuoteBrowser(text: string, rarity?: string) {
  try {
    if (typeof window === 'undefined' || !window.speechSynthesis || document.hidden) return
    const synth = window.speechSynthesis
    synth.cancel() // câu mới tới thì hủy câu đang đọc dở, không đọc chồng
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'vi-VN'
    const vi = pickViVoice()
    if (vi) u.voice = vi
    const tone = VOICE_BY_RARITY[rarity ?? 'blue'] ?? VOICE_BY_RARITY.blue
    u.pitch = tone.pitch
    u.rate = tone.rate
    u.volume = 1
    synth.speak(u)
  } catch { /* trình duyệt không hỗ trợ giọng đọc: bỏ qua */ }
}
export function speakQuote(text: string, rarity?: string) {
  if (muted || !voiceOn || !quoteFxOn || !text.trim()) return
  if (typeof window === 'undefined' || document.hidden) return
  cancelSpeech() // dừng file/giọng cũ trước khi phát câu mới
  const slug = QUOTE_VOICE_FILES[text]
  if (!slug) { speakQuoteBrowser(text, rarity); return }
  const seq = quoteAudioSeq
  try {
    const audio = new Audio(`voice/${slug}.mp3`)
    quoteAudio = audio
    lastVoiceFile = `${slug}.mp3`
    publishAudioDebug()
    let fellBack = false
    const fallback = () => {
      if (fellBack || seq !== quoteAudioSeq) return
      fellBack = true
      if (quoteAudio === audio) quoteAudio = null
      lastVoiceFile = null
      publishAudioDebug()
      if (!muted && voiceOn && quoteFxOn && !document.hidden) speakQuoteBrowser(text, rarity)
    }
    audio.addEventListener('error', fallback)
    audio.volume = 1
    const played = audio.play()
    if (played && typeof played.catch === 'function') played.catch(fallback)
  } catch {
    speakQuoteBrowser(text, rarity)
  }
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
      voiceOn, musicOn, quoteFxOn, muted, musicPlaying: musicTimer !== undefined, musicDucked, lastVoiceFile,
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
