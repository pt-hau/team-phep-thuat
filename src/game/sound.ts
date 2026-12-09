/**
 * Âm thanh tổng hợp bằng WebAudio, không cần file nhạc.
 * Mỗi hiệu ứng là vài nốt/tần số ngắn. Không bao giờ ném lỗi ra ngoài.
 */
let ctx: AudioContext | null = null
let muted = false

export function setSoundMuted(m: boolean) {
  muted = m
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
