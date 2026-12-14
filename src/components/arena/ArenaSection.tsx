import { StampCard } from '../StampCard'
import { NftSlot } from '../NftSlot'
import { HONOUR_MILESTONES, HONOUR_TO_UNLOCK_STAGE8, STAMP_MAP, rivalsForDay, stampMapWith } from '../../data/stamps'
import { todayKey } from '../../game/engine'
import type { GameState, Grade, StampDef, TeamSlot } from '../../game/types'
import type { GameApi } from '../../game/useGame'
import { LIVE_LOSE_HONOUR, LIVE_WIN_HONOUR, TURN_SECONDS } from '../../lib/live'
import type { BattleRow, LeaderboardRow, OnlineUser, OpponentProfile } from '../../lib/online'
import { useState, type ReactNode } from 'react'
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

/**
 * Tab Đấu trường (v29): gom cụm lại thay vì 1 cột dài xếp chồng.
 * - Trên cùng: thông tin quan trọng (danh vọng, tiến độ mốc 100 mở Tử Thần Trận).
 * - Bên trái: màn tìm trận (trực tiếp, đối thủ online, đội thủ, giả lập).
 * - Bên phải: bảng danh vọng + lịch sử đấu (chỉ khi đã đăng nhập).
 * Mỗi cụm có ảnh nền cảnh riêng. Cụm tài khoản đã dời ra modal ở header.
 * Chức năng giữ nguyên: giả lập, online, trực tiếp, danh vọng, lịch sử.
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
  const rivals = rivalsForDay(todayKey())
  const defenseCount = state.defenseTeam.filter(Boolean).length
  const showRight = online.enabled && !!online.user
  const owned: { key: string; grade: Grade; count: number }[] = []
  Object.entries(state.collection).forEach(([k, count]) => {
    if (count <= 0 || k.startsWith('mat|')) return
    const [key, gr] = k.split('|')
    owned.push({ key, grade: Number(gr) as Grade, count })
  })
  return (
    <section>
      <h2 className="mb-1 text-lg font-black">⚔️ Đấu trường</h2>

      {/* Cụm trên cùng: thông tin quan trọng nhất. */}
      <div data-testid="arena-summary" className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-gradient-to-r from-violet-600/40 via-slate-900/85 to-amber-500/30 p-3 ring-1 ring-amber-300/40">
        <div>
          <p className="text-xs font-bold text-white/70">Danh vọng của bạn</p>
          <p className="text-2xl font-black leading-none">🛡️ {state.honour}</p>
        </div>
        <div className="min-w-[180px] flex-1">
          <p className="mb-1 text-xs font-bold text-white/80">Tiến độ mở Tử Thần Trận (màn 8): {state.honour}/{HONOUR_TO_UNLOCK_STAGE8}</p>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/20">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-amber-300" style={{ width: `${Math.min(100, (state.honour / HONOUR_TO_UNLOCK_STAGE8) * 100)}%` }} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {HONOUR_MILESTONES.map((m) => (
            <span key={m.at} className={`rounded-full px-3 py-1.5 text-sm font-bold ring-1 ${state.honourRewards.includes(m.at) ? 'bg-emerald-500/30 ring-emerald-300/50' : 'bg-white/10 ring-white/20'}`}>
              {state.honourRewards.includes(m.at) ? '✅ ' : ''}{m.label}: +{m.coins} xu, +{m.gems} ngọc{m.chaos ? `, +${m.chaos} 🌀` : ''}
            </span>
          ))}
        </div>
        <p className="w-full text-xs text-white/70">Thắng được danh vọng và xu · đủ <b className="text-amber-300">{HONOUR_TO_UNLOCK_STAGE8} danh vọng</b> mở Tử Thần Trận (màn 8).</p>
      </div>

      <div className={showRight ? 'grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_330px]' : 'grid items-start gap-3'}>
        {/* Cột trái: màn tìm trận. */}
        <div className="grid gap-3">
          {online.enabled && online.user ? (
            <>
              <ArenaCard bg={bgArenaImg} testId="live-arena">
                <h3 className="font-black">⚡ Đấu trực tiếp · 1v1 theo lượt</h3>
                <p className="mb-2 text-xs text-white/70">Mỗi lượt {TURN_SECONDS} giây · thắng +{LIVE_WIN_HONOUR}, thua +{LIVE_LOSE_HONOUR} danh vọng · cần đủ 5 tem đội Công.</p>
                {live.queueing ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold">⏳ Đang tìm đối thủ…</p>
                    <button data-testid="live-cancel" onClick={live.onCancelQueue} className="nft-btn btn-ghost">Hủy tìm trận</button>
                  </div>
                ) : (
                  <button data-testid="live-find" disabled={!live.teamReady} onClick={live.onFindMatch}
                    className="nft-btn btn-primary disabled:opacity-40">
                    {live.teamReady ? '🔍 Tìm trận trực tiếp' : 'Cần đủ 5 tem ở đội Công để tìm trận'}
                  </button>
                )}
              </ArenaCard>

              <ArenaCard bg={bgLobbyImg}>
                <div className="mb-2 flex items-center gap-2">
                  <h3 className="font-black">🌐 Đối thủ online · đội thủ thật của người chơi khác</h3>
                  <button data-testid="online-refresh" onClick={online.onRefresh}
                    className="nft-chip">🔄 Làm mới</button>
                </div>
                {online.opponents.length === 0 ? (
                  <p className="text-sm text-white/70">Chưa có đối thủ nào xếp đủ đội thủ. Xếp đủ 5 tem đội thủ bên dưới để người khác thách đấu bạn, và quay lại sau.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {online.opponents.map((opp, i) => {
                      const oppDefs = stampMapWith(opp.customStamps)
                      return (
                        <div key={opp.id} className="nft-inner">
                          <p className="font-black">{opp.displayName}</p>
                          <p className="text-xs text-white/60">🛡️ {opp.honour} danh vọng · Thắng {opp.arenaWins} · Thua {opp.arenaLosses}</p>
                          <div className="my-2 flex gap-1">
                            {opp.defenseTeam.filter(Boolean).map((t, j) => {
                              const d = oppDefs[t!.key]
                              if (!d) return null
                              return <span key={j} className="flex-1 rounded-lg bg-white/5 p-1 text-center text-[10px] ring-1 ring-white/10" title={`${d.name} · Bậc ${t!.grade}`}>{d.emoji}<br />B{t!.grade}</span>
                            })}
                          </div>
                          <button data-testid={`online-arena-${i}`} disabled={teamSlotsOwned.length === 0} onClick={() => online.onStartOnline(opp)}
                            className="w-full nft-btn btn-jade disabled:opacity-40">Thách đấu online 5v5</button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </ArenaCard>
            </>
          ) : (
            <ArenaCard bg={bgGateImg} testId="arena-login-hint">
              <p className="font-black">🌐 Đấu với người thật</p>
              <p className="mt-1 text-xs text-white/70">{online.enabled
                ? 'Đăng nhập để đấu trực tiếp, thách đấu đội thủ của người khác và lên bảng danh vọng.'
                : 'Chưa kết nối máy chủ — đấu trường giả lập bên dưới vẫn chơi bình thường.'}</p>
              <button data-testid="arena-open-account" onClick={onOpenAccount} className="mt-2 nft-btn btn-gold btn-sm">Mở tài khoản</button>
            </ArenaCard>
          )}

          <ArenaCard bg={bgTeamImg}>
            <h3 className="font-black">Bộ tem Thủ · đội phòng thủ của bạn ({defenseCount}/5)</h3>
            <p className="mb-2 text-xs text-white/60">Đội thủ dùng bản sao tem, không tốn tem trong kho. Bấm ô đã xếp để gỡ.</p>
            <button data-testid="defense-picker-toggle" onClick={() => setShowDefense(!showDefense)}
              className="mb-3 nft-btn btn-ghost">{showDefense ? '▴ Ẩn danh sách chọn tem' : '▾ Chọn tem vào đội thủ'}</button>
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
                        {inDefense ? 'Đã trong đội thủ' : 'Vào đội thủ'}
                      </button>
                    </div>
                  )
                })}
                {owned.length === 0 ? <p className="text-white/70">Chưa có tem nào.</p> : null}
              </div>
            ) : null}
          </ArenaCard>

          <ArenaCard bg={bgCampImg}>
            <h3 className="font-black">Đối thủ giả lập hôm nay</h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {rivals.map((rival, i) => (
                <div key={rival.name} className="nft-inner">
                  <p className="text-4xl">{rival.emoji}</p>
                  <p className="mt-1 font-black">{rival.name} · {rival.title}</p>
                  <div className="my-2 flex gap-1">
                    {rival.team.map((t, j) => {
                      const d = STAMP_MAP[t.key]
                      return <span key={j} className="flex-1 rounded-lg bg-white/5 p-1 text-center text-[10px] ring-1 ring-white/10" title={`${d.name} · Bậc ${t.grade}`}>{d.emoji}<br />B{t.grade}</span>
                    })}
                  </div>
                  <p className="mb-2 text-xs text-white/70">Thưởng thắng: +{rival.honour} danh vọng{state.arenaCoinsDate === todayKey() && state.arenaCoinsClaimed.includes(rival.name) ? ' · xu đã nhận hôm nay' : `, +${rival.coins} xu`}</p>
                  <button data-testid={`arena-${i}`} disabled={teamSlotsOwned.length === 0} onClick={() => onStartArena(i)}
                    className="w-full nft-btn btn-danger disabled:opacity-40">Thách đấu 5v5</button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-white/50">Đối thủ đổi mỗi ngày · đội bạn là đội Công · xu mỗi đối thủ nhận 1 lần/ngày, thua không cộng danh vọng.</p>
          </ArenaCard>
        </div>

        {/* Cột phải: bảng danh vọng + lịch sử đấu. */}
        {showRight ? (
          <div className="grid gap-3">
            <ArenaCard bg={bgGateImg} testId="leaderboard">
              <p className="mb-2 font-black">🏆 Bảng danh vọng</p>
              {online.leaderboard.length === 0 ? <p className="text-xs text-white/60">Chưa có dữ liệu.</p> : online.leaderboard.slice(0, 10).map((row, i) => (
                <p key={row.id} className={`flex justify-between py-1 text-sm ${row.id === online.user?.id ? 'font-black text-amber-300' : ''}`}>
                  <span>{i + 1}. {row.displayName}</span>
                  <span>🛡️ {row.honour} · {row.arenaWins}T/{row.arenaLosses}B</span>
                </p>
              ))}
            </ArenaCard>
            <ArenaCard bg={bgCollectionImg} testId="battle-history">
              <p className="mb-2 font-black">📜 Lịch sử đấu online của bạn</p>
              {online.recentBattles.length === 0 ? <p className="text-xs text-white/60">Chưa có trận online nào.</p> : online.recentBattles.slice(0, 5).map((b) => {
                const meAttacker = b.attackerId === online.user?.id
                const iWon = b.winnerId === online.user?.id
                const foe = meAttacker ? b.defenderName : b.attackerName
                return (
                  <p key={b.id} className="py-1 text-sm">
                    {iWon ? '✅ Thắng' : '❌ Thua'} {meAttacker ? 'thách đấu' : 'bị thách đấu bởi'} <b>{foe}</b>
                    <span className="text-xs text-white/50"> · {new Date(b.createdAt).toLocaleString('vi-VN')}</span>
                  </p>
                )
              })}
            </ArenaCard>
          </div>
        ) : null}
      </div>
    </section>
  )
}
