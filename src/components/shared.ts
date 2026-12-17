/** Dung chung cho App shell + cac trang: kieu trang, nen canh, formatter, anh tuyet. */
import bgLobbyImg from '../assets/scenes/bg-lobby.webp'
import bgCollectionImg from '../assets/scenes/bg-collection.webp'
import bgTeamImg from '../assets/scenes/bg-team.webp'
import bgUpgradeImg from '../assets/scenes/bg-upgrade.webp'
import bgCampImg from '../assets/scenes/bg-camp.webp'
import bgArenaImg from '../assets/scenes/bg-arena.webp'
import bgMakerImg from '../assets/scenes/bg-maker.webp'
import snowflake1 from '../assets/effects/snowflake-1.svg'
import snowflake2 from '../assets/effects/snowflake-2.svg'
import snowflake3 from '../assets/effects/snowflake-3.svg'

export type Page = 'lobby' | 'collection' | 'team' | 'upgrade' | 'camp' | 'arena' | 'maker' | 'map' | 'friends' | 'shop' | 'forest' | 'temdex' | 'battle5v5'
/** Da qua cong dang nhap (tai khoan hoac choi khach) thi nho, lan sau mo game vao thang sanh. */
export const GUEST_KEY = 'temPhepThuatSolo_guest_v1'
/** Nen canh theo trang (v19): ban do giu canh dao cua rieng no, tran dau giu san dao bay. */
export const PAGE_BG: Record<Page, string | null> = {
  lobby: bgLobbyImg, collection: bgCollectionImg, team: bgTeamImg, upgrade: bgUpgradeImg,
  camp: bgCampImg, arena: bgArenaImg, maker: bgMakerImg, map: null, friends: bgLobbyImg,
  // v40: cua hang ngoc dung chung canh quan trai (chua co anh rieng).
  shop: bgCampImg,
  // v102: rung huyen bi dung chung canh quan trai, Temdex canh bo tem.
  forest: bgCampImg, temdex: bgCollectionImg,
  // v108: đấu 5v5 dùng cảnh sân đá vòng phép (bg-team) khớp nền sân trận.
  battle5v5: bgTeamImg,
}
/** Anh bong tuyet cho hieu ung roi phu toan game (FallingParticles boc o App va LoginGate). */
export const SNOW_IMAGES = [snowflake1, snowflake2, snowflake3]
/** Kich thuoc hat tuyet (px) — v46: mini [6, 12] thay cho [14, 28] cu, tinh te hon.
 *  Dung chung cho game + cong dang nhap de khong lech nhau. */
export const SNOW_SIZE: [number, number] = [6, 12]
export const fmt = (n: number) => n.toLocaleString('vi-VN')
