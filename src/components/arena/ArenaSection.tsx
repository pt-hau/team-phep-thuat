import { StampCard } from '../StampCard'
import { PlayerAvatar } from '../PlayerAvatar'
import { NftSlot } from '../NftSlot'
import { HONOUR_MILESTONES, HONOUR_TO_UNLOCK_STAGE8, RANK_LABEL, STAMP_MAP, gradeStars, rivalsForDay, stampMapWithRarity } from '../../data/stamps'
import { StampArtImg } from '../StampArt'
import { ElementIcon } from '../ElementIcon'
import { todayKey } from '../../game/engine'
import type { GameState, Grade, StampDef, TeamSlot } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { LIVE_LOSE_HONOUR, LIVE_WIN_HONOUR, TURN_SECONDS } from '../../lib/live'
import type { BattleRow, LeaderboardRow, OnlineUser, OpponentProfile } from '../../lib/online'
import { useState, type ReactNode } from 'react'
import { Bot, Globe, RefreshCw, ScrollText, Search, Shield, Trophy, Zap, type LucideIcon } from 'lucide-react'
import bgArenaImg from '../../assets/scenes/bg-arena.webp'
import bgCampImg from '../../assets/scenes/bg-camp.webp'
import bgCollectionImg from '../../assets/scenes/bg-collection.webp'
import bgGateImg from '../../assets/scenes/bg-gate.webp'
import bgLobbyImg from '../../assets/scenes/bg-lobby.webp'
import bgTeamImg from '../../assets/scenes/bg-team.webp'

interface OnlineArenaProps {
  enabled: boolean
  user: OnlineUser | null
  displayName: string
  opponents: OpponentProfile[]
  leaderboard: LeaderboardRow[]
  /** v73: tập id đang online (presence toàn game) cho chấm xanh cạnh avatar. */
  onlineIds: Set<string>
  recentBattles: BattleRow[]
  onRefresh: () => void
  onStartOnline: (opp: OpponentProfile) => void
}

/** 1 cụm trong đấu trường: nền ảnh cảnh riêng + lớp tối để chữ đọc rõ. */
function ArenaCard({ bg, testId, children }: { bg: string; testId?: string; children: ReactNode }) {
  return (
    <div data-testid={testId} className="relative overflow-hidden rounded-2xl ring-1 ring-white/20"
      style={{ backgroundImage: `linear-gradient(rgba(6,3,18,.78), rgba(6,3,18,.86)), url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="relative p-3">{children}</div>
    </div>
  )
}

const MINI_RING: Record<StampDef['rarity'], string> = {
  white: 'ring-slate-300/70', green: 'ring-emerald-400/80', blue: 'ring-sky-400/80',
  purple: 'ring-fuchsia-400/90', orange: 'ring-amber-300',
}

/** v94 — tem mini thật (ảnh + bậc + sao + icon hệ) thay ô emoji B1/B2
 *  trên thẻ đối thủ giả lập/online. */
function MiniStamp({ def, grade }: { def: StampDef; grade: Grade }) {
  return (
    <span className={`relative block min-w-0 flex-1 overflow-hidden rounded-lg bg-gradient-to-br ${def.gradient} ring-2 ${MINI_RING[def.rarity]}`}
      title={`${def.name} · ${RANK_LABEL[def.rarity]} · Bậc ${grade}`}>
      <span className="relative block aspect-[3/4]">
        {def.art
          ? <StampArtImg src={def.art} fallback={def.artFallback} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
          : <span className="absolute inset-0 flex items-center justify-center"><ElementIcon element={def.element} size={30} /></span>}
        <span className="absolute left-0.5 top-0.5"><ElementIcon element={def.element} size={15} /></span>
        <span className="absolute right-0.5 top-0.5 rounded bg-black/55 px-1 text-[9px] font-black leading-tight text-amber-200">{RANK_LABEL[def.rarity]}</span>
        <span className="absolute inset-x-0 bottom-0 bg-black/55 py-px text-center text-[9px] font-black leading-tight text-amber-300">{gradeStars(grade)}</span>
      </span>
    </span>
  )
}

type ArenaTab = 'live' | 'online' | 'defense' | 'sim' | 'rank'
const ARENA_TABS: { id: ArenaTab; icon: LucideIcon; label: string }[] = [
  { id: 'online', icon: Globe, label: 'Online' },
  { id: 'defense', icon: Shield, label: 'Đội thủ' },
  { id: 'live', icon: Zap, label: 'Trực tiếp' },
  { id: 'sim', icon: Bot, label: 'Giả lập' },
  { id: 'rank', icon: Trophy, label: 'Xếp hạng' },
]

/**
 * Đấu trường (v67): chia tab kiểu sảnh Liên Quân — danh vọng gọn trên cùng,
 * nội dung từng mục ở giữa, thanh tab icon + nhãn nhỏ dính dưới cùng với nút
 * Trực tiếp to nổi bật ở giữa. Chức năng/dữ liệu giữ nguyên.
 */
export function ArenaSection({ state, g, defsMap, teamSlotsOwned, onStartArena, onDetail, online, live, onOpenAccount }: {
  state: GameState; g: GameApi; defsMap: Record<string, StampDef>
  teamSlotsOwned: (TeamSlot | null)[]; onStartArena: (idx: number) => void
  onDetail: (key: string, grade: Grade) => void
  online: OnlineArenaProps
  live: { queueing: boolean; teamReady: boolean; onFindMatch: () => void; onCancelQueue: () => void }
  onOpenAccount: () => void
}) {
  const [showDefense, setShowDefense] = useState(false)
  const [tab, setTab] = useState<ArenaTab>('live')
  const rivals = rivalsForDay(todayKey())
  const defenseCount = state.defenseTeam.filter(Boolean).length
  const loggedIn = online.enabled && !!online.user
  const owned: { key: string; grade: Grade; count: number }[] = []
  Object.entries(state.collection).forEach(([k, count]) => {
    if (count <= 0 || k.startsWith('mat|')) return
    const [key, gr] = k.split('|')
    owned.push({ key, grade: Number(gr) as Grade, count })
  })

  const loginHint = (
    <ArenaCard bg={bgGateImg} testId="arena-login-hint">
      <p className="font-black">Đấu với người thật</p>
      <p className="mt-1 text-xs text-white/70">{online.enabled
        ? 'Đăng nhập để đấu trực tiếp, thách đấu và lên bảng danh vọng.'
        : 'Chưa kết nối máy chủ — tab Giả lập vẫn chơi bình thường.'}</p>
      <button data-testid="arena-open-account" onClick={onOpenAccount} className="mt-2 nft-btn btn-gold btn-sm">Mở tài khoản</button>
    </ArenaCard>
  )

  return (
    <section className="arena-page relative">
      {/* Danh vọng gọn 1 hàng. */}
      <div data-testid="arena-summary" className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl bg-gradient-to-r from-violet-600/40 via-slate-900/85 to-amber-500/30 px-3 py-2 ring-1 ring-amber-300/40">
        <p className="flex items-center gap-1 text-xl font-black leading-none"><Shield className="h-5 w-5 text-violet-300" />{state.honour}</p>
        <div className="min-w-[140px] flex-1">
          <p className="mb-0.5 text-[11px] font-bold text-white/75">Mở Tử Thần Trận: {state.honour}/{HONOUR_TO_UNLOCK_STAGE8}</p>
          <div className="h-2 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/20">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300" style={{ width: `${Math.min(100, (state.honour / HONOUR_TO_UNLOCK_STAGE8) * 100)}%` }} />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {HONOUR_MILESTONES.map((m) => (
            <span key={m.at} title={`${m.label}: +${m.coins} xu, +${m.gems} ngọc${m.chaos ? `, +${m.chaos} 🌀` : ''}`}
              className={`rounded-full px-2 py-1 text-xs font-bold ring-1 ${state.honourRewards.includes(m.at) ? 'bg-emerald-500/30 ring-emerald-300/50' : 'bg-white/10 ring-white/20'}`}>
              {state.honourRewards.includes(m.at) ? '✅ ' : ''}{m.at}🛡️
            </span>
          ))}
        </div>
      </div>

      {/* Nội dung tab đang chọn. */}
      <div className="arena-tab-content grid gap-3">
        {tab === 'live' ? (loggedIn ? (
          <ArenaCard bg={bgArenaImg} testId="live-arena">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-amber-200 ring-1 ring-amber-300/35"><Zap size={19} /></span>
              <h3 className="font-black">Trực tiếp 1v1</h3>
            </div>
            <p className="mb-2 text-xs text-white/70">{TURN_SECONDS}s/lượt · thắng +{LIVE_WIN_HONOUR} · thua +{LIVE_LOSE_HONOUR} 🛡️</p>
            {live.queueing ? (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold">⏳ Đang tìm đối thủ…</p>
                <button data-testid="live-cancel" onClick={live.onCancelQueue} className="nft-btn btn-ghost">Hủy</button>
              </div>
            ) : (
              <button data-testid="live-find" disabled={!live.teamReady} onClick={live.onFindMatch}
                className="nft-btn btn-primary disabled:opacity-40">
                {live.teamReady ? <span className="inline-flex items-center gap-1.5"><Search size={15} />Tìm trận</span> : 'Cần đủ 5 tem đội Công'}
              </button>
            )}
          </ArenaCard>
        ) : loginHint) : null}

        {tab === 'online' ? (loggedIn ? (
          <ArenaCard bg={bgLobbyImg}>
            <div className="mb-2 flex items-center gap-2">
              <h3 className="font-black">Đối thủ online</h3>
              <button data-testid="online-refresh" title="Làm mới" onClick={online.onRefresh}
                className="nft-chip" aria-label="Làm mới"><RefreshCw size={14} /></button>
            </div>
            {online.opponents.length === 0 ? (
              <p className="text-sm text-white/70">Chưa có đối thủ xếp đủ đội thủ. Xếp đủ đội thủ ở tab 🛡️ rồi quay lại sau.</p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {online.opponents.map((opp, i) => {
                  const oppDefs = stampMapWithRarity(opp.customStamps, opp.rarityUp)
                  return (
                    <div key={opp.id} className="nft-inner">
                      <div className="flex items-center gap-2">
                        <PlayerAvatar name={opp.displayName} seed={opp.id} online={online.onlineIds.has(opp.id)} />
                        <div className="min-w-0">
                          <p className="truncate font-black">{opp.displayName}</p>
                          <p className="text-xs text-white/60">🛡️ {opp.honour} · {opp.arenaWins}T/{opp.arenaLosses}B</p>
                        </div>
                      </div>
                      <div className="my-2 flex gap-1">
                        {opp.defenseTeam.filter(Boolean).map((t, j) => {
                          const d = oppDefs[t!.key]
                          if (!d) return null
                          return <MiniStamp key={j} def={d} grade={t!.grade} />
                        })}
                      </div>
                      <button data-testid={`online-arena-${i}`} disabled={teamSlotsOwned.length === 0} onClick={() => online.onStartOnline(opp)}
                        className="w-full nft-btn btn-jade disabled:opacity-40">Thách đấu</button>
                    </div>
                  )
                })}
              </div>
            )}
          </ArenaCard>
        ) : loginHint) : null}

        {tab === 'defense' ? (
          <ArenaCard bg={bgTeamImg}>
            <h3 className="font-black">Đội thủ ({defenseCount}/5)</h3>
            <p className="mb-2 text-xs text-white/60">Bấm ô đã xếp để gỡ · không tốn tem trong kho.</p>
            <button data-testid="defense-picker-toggle" onClick={() => setShowDefense(!showDefense)}
              className="mb-3 nft-btn btn-ghost">{showDefense ? '▴ Ẩn danh sách' : '▾ Chọn tem'}</button>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {state.defenseTeam.map((s, i) => (
                <button key={i} data-testid={`defense-slot-${i}`} onClick={() => g.setDefenseSlot(i, null)}
                  className="nft-btn btn-ghost btn-sm">
                  {i + 1}. {s ? `${defsMap[s.key].emoji} ${defsMap[s.key].name} · B${s.grade}` : 'Ô trống'}
                </button>
              ))}
            </div>
            {showDefense ? (
              <div className="nft-grid">
                {owned.map((gr) => {
                  const def = defsMap[gr.key]
                  const inDefense = state.defenseTeam.some((s) => s?.key === gr.key && s?.grade === gr.grade)
                  return (
                    <div key={`${gr.key}-${gr.grade}`} className="nft-inner nft-inner-sm">
                      <NftSlot rarity={def.rarity}><StampCard def={def} grade={gr.grade} count={gr.count} compact onClick={() => onDetail(gr.key, gr.grade)} /></NftSlot>
                      <button data-testid={`defense-select-${gr.key}-${gr.grade}`} disabled={inDefense || defenseCount >= 5}
                        onClick={() => { const empty = state.defenseTeam.findIndex((s) => !s); if (empty >= 0) g.setDefenseSlot(empty, { key: gr.key, grade: gr.grade }) }}
                        className="mt-1.5 w-full nft-btn btn-ghost btn-sm disabled:opacity-40">
                        {inDefense ? 'Đã trong đội' : 'Vào đội thủ'}
                      </button>
                    </div>
                  )
                })}
                {owned.length === 0 ? <p className="text-white/70">Chưa có tem nào.</p> : null}
              </div>
            ) : null}
          </ArenaCard>
        ) : null}

        {tab === 'sim' ? (
          <ArenaCard bg={bgCampImg}>
            <h3 className="font-black">Giả lập hôm nay</h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {rivals.map((rival, i) => (
                <div key={rival.name} className="nft-inner">
                  <div className="flex items-center gap-2">
                    <PlayerAvatar name={rival.name} seed={rival.name} size={40} />
                    <p className="min-w-0 font-black">{rival.name} · <span className="text-amber-200">{rival.title}</span></p>
                  </div>
                  <div className="my-2 flex gap-1">
                    {rival.team.map((t, j) => {
                      const d = STAMP_MAP[t.key]
                      return <MiniStamp key={j} def={d} grade={t.grade} />
                    })}
                  </div>
                  <p className="mb-2 text-xs text-white/70">Thắng: +{rival.honour} 🛡️{state.arenaCoinsDate === todayKey() && state.arenaCoinsClaimed.includes(rival.name) ? ' · xu đã nhận' : `, +${rival.coins} xu`}</p>
                  <button data-testid={`arena-${i}`} disabled={teamSlotsOwned.length === 0} onClick={() => onStartArena(i)}
                    className="w-full nft-btn btn-danger disabled:opacity-40">Thách đấu</button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-white/70">Đối thủ đổi mỗi ngày · xu mỗi đối thủ 1 lần/ngày.</p>
          </ArenaCard>
        ) : null}

        {tab === 'rank' ? (loggedIn ? (
          <>
            <ArenaCard bg={bgGateImg} testId="leaderboard">
              <p className="mb-2 font-black">Bảng danh vọng</p>
              {online.leaderboard.length === 0 ? <p className="text-xs text-white/60">Chưa có dữ liệu.</p> : online.leaderboard.slice(0, 10).map((row, i) => (
                <p key={row.id} className={`flex items-center gap-2 py-1 text-sm ${row.id === online.user?.id ? 'font-black text-amber-300' : ''}`}>
                  <span className="w-6 shrink-0 text-right">{i + 1}.</span>
                  <PlayerAvatar name={row.displayName} seed={row.id} online={online.onlineIds.has(row.id)} size={26} />
                  <span className="min-w-0 flex-1 truncate">{row.displayName}</span>
                  <span className="shrink-0">🛡️ {row.honour} · {row.arenaWins}T/{row.arenaLosses}B</span>
                </p>
              ))}
            </ArenaCard>
            <ArenaCard bg={bgCollectionImg} testId="battle-history">
              <p className="mb-2 flex items-center gap-1.5 font-black"><ScrollText size={16} className="text-amber-300" />Lịch sử đấu</p>
              {online.recentBattles.length === 0 ? <p className="text-xs text-white/60">Chưa có trận online nào.</p> : online.recentBattles.slice(0, 5).map((b) => {
                const meAttacker = b.attackerId === online.user?.id
                const iWon = b.winnerId === online.user?.id
                const foe = meAttacker ? b.defenderName : b.attackerName
                const foeId = meAttacker ? b.defenderId : b.attackerId
                return (
                  <p key={b.id} className="flex items-center gap-2 py-1 text-sm">
                    <PlayerAvatar name={foe} seed={foeId} online={online.onlineIds.has(foeId)} size={26} />
                    <span>{iWon ? '✅ Thắng' : '❌ Thua'} {meAttacker ? 'thách đấu' : 'bị thách đấu bởi'} <b>{foe}</b></span>
                    <span className="text-xs text-white/70"> · {new Date(b.createdAt).toLocaleString('vi-VN')}</span>
                  </p>
                )
              })}
            </ArenaCard>
          </>
        ) : loginHint) : null}
      </div>

      {/* Thanh tab dưới cùng kiểu sảnh Liên Quân: icon + nhãn nhỏ, nút chính
          Trực tiếp to nổi bật ở giữa. */}
      <nav data-testid="arena-tabbar" className="arena-tabbar" aria-label="Mục đấu trường">
        {ARENA_TABS.map((t) => (
          <button key={t.id} data-testid={`arena-tab-${t.id}`} aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`arena-tab ${t.id === 'live' ? 'arena-tab--main' : ''} ${tab === t.id ? 'arena-tab--active' : ''}`}>
            <span className="arena-tab-icon flex items-center justify-center" aria-hidden><t.icon size={t.id === 'live' ? 26 : 22} strokeWidth={2.2} /></span>
            <span className="arena-tab-label">{t.label}</span>
          </button>
        ))}
      </nav>
    </section>
  )
}
