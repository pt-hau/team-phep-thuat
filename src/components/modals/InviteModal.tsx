import type { InviteMsg } from '../../lib/friends'
import { PlayerAvatar } from '../PlayerAvatar'

export function InviteModal({ invite, inviterOnline, teamCount, onAccept, onDecline }: {
  invite: InviteMsg; inviterOnline?: boolean; teamCount: number; onAccept: () => void; onDecline: () => void
}) {
  return (
      <div data-testid="incoming-invite" className="modal-shell absolute inset-0 z-[58] flex items-center justify-center bg-black/70 p-4">
        <div className="modal-card-scroll scroll-thin modal-pop nft-panel nft-panel-roomy w-full max-w-sm text-center">
          <div className="flex justify-center"><PlayerAvatar name={invite.from_name} seed={invite.from_id} online={inviterOnline} size={56} /></div>
          <h2 className="wizard-title mt-2 text-xl font-black text-amber-200">Lời mời đấu trực tiếp</h2>
          <p className="mt-1 text-sm text-white/80"><b>{invite.from_name}</b> mời bạn đấu 1 trận 5v5 trực tiếp!</p>
          <p className="mt-1 text-xs text-white/60">Mỗi lượt 30 giây · thắng +10, thua +2 danh vọng.</p>
          {teamCount < 5 ? <p className="mt-2 text-xs font-bold text-amber-300">Cần đủ 5 tem đội Công mới nhận đấu được — vào trang Ghép đội xếp đủ 5 tem trước.</p> : null}
          <div className="mt-3 flex gap-2">
            <button data-testid="invite-accept" disabled={teamCount < 5} onClick={() => void onAccept()} className="flex-1 nft-btn btn-jade disabled:opacity-40">Chấp nhận</button>
            <button data-testid="invite-decline" onClick={() => void onDecline()} className="flex-1 nft-btn btn-ghost">Từ chối</button>
          </div>
        </div>
      </div>

  )
}
