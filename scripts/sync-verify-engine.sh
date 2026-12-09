#!/bin/bash
# Đồng bộ engine game vào Edge Function verify-battle.
# Chạy lại mỗi khi sửa src/game/engine.ts, src/game/types.ts hoặc src/data/stamps.ts,
# rồi deploy lại function (xem supabase/functions/verify-battle/README.md).
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/supabase/functions/verify-battle"
cp "$ROOT/src/game/engine.ts" "$DEST/engine.ts"
cp "$ROOT/src/game/types.ts" "$DEST/types.ts"
cp "$ROOT/src/data/stamps.ts" "$DEST/stamps.ts"
# Đổi đường dẫn import sang file cùng thư mục của function.
sed -i "s|from '../data/stamps'|from './stamps.ts'|; s|from './types'|from './types.ts'|g" "$DEST/engine.ts"
sed -i "s|from '../game/types'|from './types.ts'|" "$DEST/stamps.ts"
echo "Đã đồng bộ engine -> $DEST"
