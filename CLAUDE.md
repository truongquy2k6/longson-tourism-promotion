# CLAUDE.md — Website du lịch Long Sơn (đồ án thực tập tốt nghiệp)

> **Ghi chú bàn giao.** File này do các session Claude Code viết: bản đầu ngày **2026-12-20** (sau Bước 1), cập nhật cùng ngày sau khi làm xong **Bước 2**, test Gemini thật và xóa code cũ. Mục đích: session sau nắm được dự án là gì, đã làm gì, vì sao làm vậy, và việc tiếp theo là gì.
> - Code Bước 2 **chưa commit**: commit duy nhất vẫn là `e6e0fc3` (code gốc sau Bước 1). File này mô tả code hiện tại theo tên file và tên hàm, không ghi số dòng. Nếu code đã đổi thì tin vào code.
> - Làm xong việc nào thì cập nhật mục **2. Trạng thái** và **8. Việc tiếp theo**.
> - Thuật ngữ user dùng: **"Bước 1"** = gộp 2 bản code (xong). **"Bước 2"** = hợp nhất thành một website Long Sơn (xong, chờ user commit/deploy).
> - Có 2 bản file này: `d:\Learn\lam_viec\tttn\CLAUDE.md` và `d:\Learn\lam_viec\tttn\long-son-map-local-src\CLAUDE.md`. Bản trong repo là bản chính; sửa bản nào thì chép đè sang bản kia cho giống nhau.

## 0. Làm việc với user

- Trả lời **tiếng Việt**, thân thiện, thẳng (user hay gọi "bro"). User là sinh viên làm đồ án thực tập tốt nghiệp.
- **User tự đẩy code lên GitHub.** Không `git push`, không `git remote add`. Chỉ commit cục bộ khi user yêu cầu. Repo GitHub user định dùng: `https://github.com/JosephNtd/longson--tourism-promotion.git`.
- Hỏi trước khi: xóa file/thư mục, làm việc khó hoàn tác, gọi Gemini API thật (tốn quota của user, gửi dữ liệu ra ngoài). User đã cho phép test Gemini vài câu (đã làm, mục 10); test thêm nhiều thì hỏi lại.
- **Key Gemini đã nằm trong `server/.env`** (đã ignore). Vì server tự đọc file này, chạy `node server/index.js` hay `npm run dev` là **gọi Gemini thật**. Test không cần Gemini thì xem mục 6.
- **Không in, không gửi API key.** Kiểm tra `server/.env` thì chỉ in "TRỐNG" hoặc độ dài của giá trị. Script test phải đọc key từ file (`process.loadEnvFile`) và gửi bằng header, không đưa key lên dòng lệnh hay URL.
- **Không bịa thông tin du lịch** (địa điểm, tọa độ, giá, giờ mở cửa, lịch sử). Nội dung trong `longSonStory.js` là của user và chưa được kiểm chứng. Cần dữ liệu mới thì hỏi user hoặc dùng nguồn kiểm chứng được và ghi vào trường `sources`.
- Môi trường: Windows 11, PowerShell (chính) + Git Bash. Node 24.13, npm 11.6, git 2.53 (`core.autocrlf=true`, nhánh mặc định `master`).
- **Git Bash làm hỏng chữ tiếng Việt trong tham số dòng lệnh** (vd `node -e "...'Long Sơn'..."`). Muốn test bằng câu tiếng Việt thì viết vào file `.mjs` (trong scratchpad) rồi chạy file đó.
- `node_modules` đã cài trong `long-son-demo/` và `server/`. Thư mục gốc không có dependency.

## 1. Dự án và yêu cầu đề tài

Website quảng bá du lịch cho xã đảo Long Sơn. Yêu cầu: (1) làm mới giao diện, (2) **bản đồ số có ghim các địa điểm nổi tiếng của Long Sơn**, (3) **chatbot AI**.

| Yêu cầu | Hiện trạng |
|---|---|
| Giao diện mới | ✅ Trang chủ `/` (trang kể chuyện trong `long-son-demo/`) |
| Bản đồ số Long Sơn | ✅ Trang `/ban-do/`: MapLibre + PMTiles vùng Long Sơn, 6 điểm có nguồn, 4 danh mục, ranh giới xã |
| Chatbot AI | ✅ Một `ChatAssistant` cho cả 2 trang, tri thức chỉ gồm Long Sơn. Gemini thật đã chạy (`gemini-3.5-flash-lite`, 2–4 s/câu); Google Search bị Google từ chối với key hiện tại nên có đường dự phòng |

## 2. Trạng thái (cập nhật 2026-12-20)

- Repo: `d:\Learn\lam_viec\tttn\long-son-map-local-src`, nhánh `master`, 1 commit `e6e0fc3`, **chưa có remote**.
- **Bước 1: XONG** (commit `e6e0fc3`). **Bước 2: XONG**: code, build, test, test Gemini thật (mục 10). Toàn bộ thay đổi **chưa commit**: file sửa, file mới (`README.md`, `CLAUDE.md`, `api/`, `vercel.json`, `long-son-demo/ban-do/`, `long-son-demo/src/{map,chatbot}/`, `long-son-demo/public/{data,maps,covers}`…) và các file cũ đã xóa (mục 3.3).
- Đã xóa theo yêu cầu user (2026-12-20): `client/`, `server/public/`, `server/data/destinations.json`, `server/chatbot/ChatbotGuardrail.js`, `scripts/build-combined.mjs`, `CHAT_AI_README.txt`. Code gốc của chúng vẫn còn trong commit `e6e0fc3`.
- Đang chờ user:
  1. Xác nhận các chỗ nội dung có thể sai (mục 7.2, N1).
  2. Yêu cầu commit nếu muốn; tự push; tự deploy Vercel (đặt `GEMINI_API_KEY` trên Vercel).
  3. Nên tạo key Gemini mới trước khi deploy công khai (N6).
- Đã xóa `d:\Learn\lam_viec\tttn\.git` (repo git đi lạc ở thư mục cha; user đồng ý).
- Bản dự phòng bên ngoài repo, trong `d:\Learn\lam_viec\tttn\` (không xóa khi user chưa đồng ý): `banChatAI/long-son-map-local-src/` (bản có chatbot trước khi gộp), `banChatAI.zip`, `demo_src.zip` (bản demo trước khi gộp).

## 3. Lịch sử và các quyết định

### 3.1 Bước 1: gộp (tóm tắt)

- Bản demo gốc gồm trang Long Sơn mới, app bản đồ "Thủ Đức Atlas" cũ (tái dùng từ một dự án Thủ Đức) và server Express. Bản banChatAI = bản demo + chatbot (chỉ thêm code).
- Đã chép đúng 17 file khác biệt từ banChatAI vào repo này và commit nguyên trạng thành `e6e0fc3`, không sửa lỗi nào, để dễ đối chiếu với code gốc của user.
- `.gitignore` có: `node_modules/`, `dist/`, `bin/`, `.vercel`, `.env`, `.env.*` (trừ `!.env.example`), `server/data/chatbot-log.jsonl`, `*.log`.

### 3.2 Bước 2: user đã quyết định

| Câu hỏi | Trả lời |
|---|---|
| Bản đồ đặt ở đâu | Trang riêng `/ban-do/` (Vite multi-page) |
| Địa điểm | Claude tra nguồn, user duyệt → **6 điểm chính**, mỗi điểm có `sources` |
| Danh mục | 4 danh mục: Di tích & Tâm linh · Làng bè & Ẩm thực · Sinh thái & Cảnh quan · Cầu & Ngắm cảnh |
| Admin | Giữ, chỉ lưu localStorage, thêm nút "Xuất JSON" |
| Tên gọi | "xã Long Sơn" (giữ dòng "Xã đảo Long Sơn · TP. Hồ Chí Minh") |
| Deploy | Vercel: site tĩnh + serverless `/api/chat` |
| Gemini | User đưa key, cho test → đã test (mục 10) |
| Service worker (Q7) | User chưa trả lời → mặc định giữ, chỉ đăng ký ở production |
| Xóa code cũ (Q9) | Đồng ý → đã xóa (mục 2) |

### 3.3 Bước 2: quyết định kỹ thuật và lý do

- **Multi-page thay vì section trên trang chủ:** tránh xung đột CSS global, GSAP pin và Lenis với bản đồ; maplibre (~800 KB) chỉ tải ở `/ban-do/`.
- **Một logic tra cứu dùng chung** `long-son-demo/src/chatbot/core.js` cho cả trình duyệt và server: hết cảnh 2 bản lệch nhau; trình duyệt vẫn trả lời được khi không có API (sửa V4).
- **Tri thức chỉ gồm Long Sơn.** Tách danh mục ra `categories.js` và thông tin tổng quan ra `longSonFacts.js`.
- **destinationStore không chép dữ liệu gốc vào localStorage**; chỉ lưu khi Admin sửa (`{ edited: true, items }`). Nhờ vậy sửa `destinations.json` là người xem thấy ngay (sửa V8).
- **Server chỉ còn chat + health + phục vụ bản build.** Bỏ CRUD `/api/destinations`, `/maps`, `/covers`, `/fonts`, `/api/map-info` (frontend tự phục vụ file tĩnh). Server tự đọc `server/.env`; `trust proxy` lấy từ biến `TRUST_PROXY`. Đã gỡ dependency `cors`.
- **Model mặc định `gemini-3.5-flash-lite`** (đo ngày 2026-12-20 với key của user, gói miễn phí, câu ngắn): Flash-Lite 3.5 ~2,6 s; `gemini-3.5-flash` ~16 s (~570 token suy nghĩ); `gemini-3.8-flash` (model trong code gốc banChatAI, có thật; alias `gemini-flash-latest` cũng trỏ vào nó) 32 s, có lần quá 60 s → vượt timeout 25 s và giới hạn 30 s của Vercel. `gemini-2.5-flash` trả 404 "no longer available to new users", Google gợi ý `gemini-3.5-flash-lite`.
- **Google Search có đường dự phòng:** key hiện tại bị 429 "exceeded your current quota" ngay khi bật tool `googleSearch`, trong khi gọi thường vẫn chạy. Khi đó `askGemini` hỏi lại không kèm tìm kiếm; nếu lần hỏi lại thành công thì tạm tắt tìm kiếm 10 phút và trả `searchUnavailable` → controller thêm `notice` "Chưa tra cứu được Internet lúc này…".
- **System prompt được siết cho Flash-Lite:** không chào lại; chỉ nhắc "xác nhận trước khi đi" khi câu trả lời có giá/giờ/ngày sự kiện; khi không có dữ liệu thì nói ngắn là chưa có thông tin, không tự kể thêm (trước đó model bịa "nhà ô-sê nuôi hàu").
- **Gemini gọi bằng header `x-goog-api-key`** (không để key trên URL); lỗi được mô tả và trả về `notice` để người dùng biết vì sao trả lời offline.
- **Nội dung của user trong `longSonStory.js` giữ nguyên**, chỉ thêm: `mapSlug` và `lat/lng` (theo OSM) cho `MAP_ISLAND_SPOTS`, `mapsUrl` chỉ đường theo tọa độ, `category` cho `ISLAND_PRACTICAL_NOTES`.
- **PMTiles** cắt theo khung ranh giới xã trên OSM cộng lề ~1,5 km, zoom 0–15 (≈2,0 MB).

## 4. Kiến trúc hiện tại

Các package npm độc lập (mỗi cái có `package.json` và lock riêng), toàn bộ ESM.

| Thư mục | Vai trò | Ghi chú |
|---|---|---|
| `long-son-demo/` (package `long-son-tourism-site`) | **Website duy nhất**: `/` và `/ban-do/` | React 18, Vite 5.4, GSAP 3, Lenis 1.3.30, lucide-react, maplibre-gl 4.7, pmtiles 3.2, @protomaps/basemaps 5.7. Dev cổng 5174, proxy `/api` → 3001 |
| `server/` (package `long-son-tourism-server`) | Express 4: `POST /api/chat`, `GET /api/health`, phục vụ `long-son-demo/dist` | Cổng 3001 (biến `PORT`). `server/chatbot/`: `ChatbotController.js`, `ChatbotKnowledge.js`, `GeminiService.js` |
| `api/` | Vercel Functions `chat.js`, `health.js`, gọi lại code trong `server/chatbot/` | Cần `"type": "module"` ở `package.json` gốc |
| `scripts/` | `dev.mjs`, `extract-map.mjs`, `check-chatbot.mjs` | |

Gốc repo: `package.json` (tên `long-son-tourism`, scripts ở mục 6), `vercel.json`, `README.md` (tài liệu cho GitHub, tiếng Việt), `CLAUDE.md`, `bin/` (pmtiles.exe, đã ignore).

### 4.1 Trang chủ (`long-son-demo/index.html` → `src/main.jsx` → `src/App.jsx`)

- `App.jsx` (~1.500 dòng, một component) vẫn là trang cuộn kể chuyện 8 phần như cũ: hero parallax, bài mở đầu, 3 chương sticky, gallery ngang + thực đơn, câu trích dẫn, hoàng hôn, "Atlas" (bản đồ SVG minh họa `LongSonRouteMap.jsx`), footer bưu thiếp. Animation nằm trong một `useEffect` (Lenis + GSAP `matchMedia`, chỉ desktop ≥960px mới pin).
- Đã sửa trong Bước 2:
  - Nav: link `/test/` → `<a href="/ban-do/" className="nav-link-btn nav-link-btn--map">Bản đồ số</a>`.
  - Hồ sơ điểm trong phần Atlas: thêm `.dossier-links` gồm "Xem trên bản đồ số →" (`/ban-do/#dia-diem/<mapSlug>`) và "Chỉ đường Google Maps ↗".
  - Footer: `.monograph-action-group` với "Mở bản đồ số Long Sơn →" và link Google Maps tới cầu Chà Và.
  - `<ChatAssistant revealAfterHero />`: nút chat ẩn cho tới khi cuộn quá nửa màn hình đầu (để không che nút "Khám phá" của hero).
  - `index.html`: meta description, theme-color, favicon (`public/favicon.svg`).

### 4.2 Bản đồ số (`long-son-demo/ban-do/index.html` → `src/map/main.jsx` → `src/map/MapApp.jsx`)

- Chép từ app Thủ Đức cũ rồi sửa cho Long Sơn: `components/{TravelMap,PopupCard,ArticleDrawer,ItineraryPanel,CategoryIcon,AdminStudio}.jsx`, `services/{destinationStore,itineraryStore,clusterUtils}.js`, `styles/mapTheme.js`, `map.css`.
- `styles/mapTheme.js`:
  - `MAP_ANCHOR` = cầu Chà Và (10.451889, 107.117724), dùng cho nhãn khoảng cách (đường chim bay).
  - `MAP_HOME_BOUNDS` `[[107.06,10.44],[107.13,10.478]]`; `MAP_MAX_BOUNDS` `[[106.99,10.33],[107.205,10.565]]` (nới rộng cho điện thoại màn hình dài; phải phủ được `BBOX` trong `scripts/extract-map.mjs`).
  - `PMTILES_URL = '/maps/longson.pmtiles'`, `BOUNDARY_URL`. Style palette giấy; lọc bỏ layer `pois*` và mọi layer có `shield` (không có sprite → cảnh báo console). Attribution OSM + Protomaps (bắt buộc theo ODbL).
- `TravelMap.jsx`: mở bằng `bounds` (home), minZoom 11.5, maxZoom 17.5, gom cụm (radius 38 px, tới zoom 13.5); lớp mặt nạ ngoài ranh giới xã + đường viền nét đứt từ GeoJSON; tuyến lịch trình màu đất nung. **MapLibre ghi đè `aria-label` của marker thành "Map marker" khi `addTo`** → phải đặt lại aria-label sau `addTo`.
- `MapApp.jsx`: tiêu đề "Bản đồ số Long Sơn", link "Trang chủ", ô tìm kiếm (tên, địa chỉ, nhãn danh mục, mô tả, điểm nổi bật), lọc danh mục, nút "Toàn đảo", danh sách điểm; không tự chọn điểm đầu tiên khi mở. Link thẳng `#dia-diem/<slug>` mở hồ sơ điểm.
- `ArticleDrawer.jsx`: `role=dialog`, Escape để đóng, ô trống hiện "Chưa có thông tin", tọa độ + khoảng cách, link chỉ đường Google Maps, mục "Nguồn thông tin".
- `AdminStudio.jsx`: hỏi xác nhận trước khi xóa/khôi phục; "Xuất JSON" tải `destinations.json`; "Khôi phục gốc" chỉ bật khi đã sửa.
- `services/destinationStore.js`: dữ liệu gốc `/data/destinations.json`; localStorage `longson_destinations_v1` chỉ có khi Admin sửa; xuất `haversineKm`, `exportDestinationsJson`, `hasLocalEdits`, `resetSeedDestinations`.
- `services/itineraryStore.js`: localStorage `longson_itinerary_v1`, link chia sẻ `#lich-trinh=id1,id2`.
- `map.css`: lấy từ CSS của app cũ, đổi màu sang palette Long Sơn, cuối file có phần "Bổ sung cho bản đồ số Long Sơn" (nâng nút zoom lên tránh nút chat, ẩn nút chat khi drawer mở bằng `body:has(.drawer-backdrop)`, giao diện mobile…). Reset CSS global không gây xung đột vì đây là trang riêng.

### 4.3 Dữ liệu (một nguồn duy nhất)

- `long-son-demo/public/data/destinations.json`: 6 điểm. Trường: `id`, `slug`, `name`, `category`, `address`, `lat`, `lng`, `shortDesc`, `coverImage`, `openingHours`, `bestTime`, `highlights[]`, `article[]`, `tips`, `sources[]`.

  | slug | category | lat, lng |
  |---|---|---|
  | nha-lon-long-son | di-tich-tam-linh | 10.454398, 107.096236 |
  | di-chi-giong-lon | di-tich-tam-linh | 10.449422, 107.070176 |
  | lang-be-song-cha-va | lang-be-am-thuc | 10.44895, 107.122166 |
  | nui-nua | sinh-thai-canh-quan | 10.455012, 107.090508 |
  | rung-duoc-ngap-man | sinh-thai-canh-quan | 10.47438, 107.09095 |
  | cau-cha-va | cau-ngam-canh | 10.451889, 107.117724 |

- `long-son-demo/public/data/longson-boundary.geojson`: polygon "Xã Long Sơn" (OSM relation 3610360, 210 điểm).
- `long-son-demo/src/data/categories.js`: `CATEGORIES` (slug, label, color, softBg), `DEFAULT_CATEGORY = 'di-tich-tam-linh'`, `getCategoryLabel`. Màu: di tích #9C422B, làng bè #B4682F, sinh thái #2F6649, cầu #2C5468.
- `long-son-demo/src/data/longSonStory.js`: nội dung trang chủ (của user). `MAP_ISLAND_SPOTS[].mapSlug` phải khớp `slug` trong `destinations.json`. Thực đơn trên bè có 5 món kèm giá (offline chỉ hiện 4 món đầu, Gemini nhận đủ 5).
- `long-son-demo/src/data/longSonFacts.js`: 1 mục `longson-tong-quan` (diện tích, dân số, lịch sử tên gọi, NQ 1685; nguồn Wikipedia).
- `long-son-demo/public/maps/longson.pmtiles` (2.090.588 byte, z0–15), `public/covers/longson-default.svg`, `public/images/*.jpg` (ảnh của user, **chưa rõ nguồn/giấy phép**).

### 4.4 Server và Vercel

- `server/index.js`: `process.loadEnvFile(server/.env)` nếu file tồn tại (biến môi trường đã có, **kể cả biến rỗng**, được ưu tiên hơn file); `app.set('trust proxy', TRUST_PROXY || 'loopback')`; tắt `x-powered-by`; `express.json({ limit: '1mb' })`; route `POST /api/chat`, `GET /api/health` → `{ ok, gemini: { configured, model } }`, `/api/*` khác → 404 JSON; phục vụ `long-son-demo/dist` (cache dài cho `/assets/`), GET trang lạ → redirect `/`; chưa build thì hiện dòng hướng dẫn.
- `server/data/` không có trong git; `ChatbotController` tự tạo thư mục này khi ghi log lần đầu.
- `api/chat.js` (không phải POST → 405) và `api/health.js`. Hai hàm này không đọc `server/.env`; trên Vercel key lấy từ Environment Variables.
- `vercel.json`: install `npm --prefix long-son-demo ci`, build `npm --prefix long-son-demo run build`, output `long-son-demo/dist`, functions `api/*.js` có `maxDuration 30` và `includeFiles` = `destinations.json` (file này được đọc bằng `fs` nên phải khai báo), header cache cho `/assets/` và `/maps/`.

### 4.5 Service worker

- `long-son-demo/public/sw.js`, cache `longson-v1`: precache `/`, `/ban-do/`, file JSON trong `data/`, favicon. Trang và `/data/`: network-first. `/assets/`: cache-first. Ảnh: stale-while-revalidate. **Không đụng `/api/` và `/maps/`** (PMTiles dùng Range request → 206, Cache API không lưu được).
- `src/registerServiceWorker.js`: chỉ đăng ký khi `import.meta.env.PROD`. Đổi danh sách precache thì tăng `CACHE_NAME`.

## 5. Chatbot

### 5.1 Luồng xử lý

1. **Trình duyệt (`long-son-demo/src/components/ChatAssistant.jsx`)** gửi `POST /api/chat` với `{ message, history (6 lượt), destinations? }`, timeout 35 s. `destinations` chỉ gửi khi khác rỗng (trang bản đồ truyền danh sách đang hiển thị, có thể đã sửa bằng Admin).
   - 429/400 → hiện thông báo của server.
   - Mất mạng hoặc lỗi HTTP khác → `answerOnDevice`: dựng tri thức ngay trên trình duyệt bằng `core.js` + `longSonStory.js` + `longSonFacts.js` + `/data/destinations.json`, kèm `notice` "Không kết nối được máy chủ trợ lý…".
2. **Server (`server/chatbot/ChatbotController.js`, hàm `postChat`)**:
   - Giới hạn 20 câu/phút/IP (Map trong bộ nhớ). Trên Vercel lấy IP từ `x-real-ip`/`x-forwarded-for`, còn Express dùng `req.ip`.
   - Cắt câu hỏi còn 1.200 ký tự; `mergeDestinations(getKnowledge(), body.destinations)` → `planAnswer`.
   - `planAnswer` trả `done` (guardrail hoặc smalltalk) → trả lời luôn, không gọi Gemini. Ngược lại gọi `askGemini` với context là các mục khớp (`toContext`).
   - Gemini trả lời → mode `gemini` hoặc `gemini-search` (kèm `sources`, `searchQueries`); có `searchUnavailable` thì thêm `notice` "Chưa tra cứu được Internet lúc này…". Không có key → mode `offline` + `notice` "Trợ lý AI chưa được bật trên máy chủ (thiếu GEMINI_API_KEY)…". Gemini lỗi → `offline` + `notice` "Tạm thời không dùng được Gemini (lý do)…".
   - Log: `server/data/chatbot-log.jsonl` khi chạy Express, `console.log` khi chạy trên Vercel. Ghi thời gian, mode, độ dài câu hỏi, số mục khớp; với Gemini thêm `model`, `finishReason`, `tokens {prompt, output, thoughts}`, `searchUnavailable`. **Không lưu nội dung câu hỏi.**
3. `server/chatbot/ChatbotKnowledge.js`: import tĩnh `longSonStory.js`, `longSonFacts.js`, `core.js`; đọc `long-son-demo/public/data/destinations.json`; cache trong RAM (**sửa dữ liệu thì phải khởi động lại server**).

Các mode: `gemini`, `gemini-search`, `offline`, `guardrail`, `smalltalk`.

### 5.2 `long-son-demo/src/chatbot/core.js` (dùng chung trình duyệt + server)

- Export: `stripTones`, `cleanText`, `normalize`, `sanitizeDestination`, `buildKnowledge({ destinations, story, facts })`, `mergeDestinations`, `findRelevant`, `smallTalkReply`, `isInTravelScope(question, matches)`, `asksExternalInfo`, `planAnswer`, `toContext`, `formatOfflineAnswer`, các hằng `OUT_OF_SCOPE_REPLY`, `GREETING_REPLY`, `THANKS_REPLY`, `NO_MATCH_REPLY`.
- `buildKnowledge` → **14 mục**: 6 điểm, 1 mục tổng quan, 2 tuyến đường (`TRAVEL_ROUTES`), 1 lịch trình một ngày, 3 ghi chú (`ISLAND_PRACTICAL_NOTES`, mỗi ghi chú có `category`), 1 thực đơn trên bè. Bỏ `STORY_CHAPTERS` và `MAP_ISLAND_SPOTS` vì trùng với các điểm.
- Tra cứu tiếng Việt có xét dấu: câu hỏi có dấu thì so khớp có dấu, câu không dấu thì so với chữ đã bỏ dấu (tránh "mùa" khớp "mua"). Điểm: token trong tên +3, trong nội dung +1; cụm 2 từ trong tên +5, trong nội dung +3; đúng ý định (`INTENT_DEFS`: 4 danh mục + `tong-quan`) +8. Câu hỏi chung chung: điểm đến +4, `tong-quan` +8 nếu có nhắc Long Sơn.
- Lọc món ăn: hỏi món cụ thể thì loại các mục không có món đó (món một âm tiết bị bỏ qua khi câu không dấu). Ý định ẩm thực: mục không phải ẩm thực chia điểm cho 3. Ngưỡng 3, giữ các mục ≥ 50% điểm cao nhất, tối đa 6.
- Phạm vi: trong chủ đề du lịch (`TRAVEL_TOPICS`, gồm cả tên món) hoặc có mục khớp mạnh (điểm token ≥ 6, `STRONG_MATCH`). Chào hỏi/cảm ơn chỉ được nhận diện khi câu hỏi nằm ngoài phạm vi.
- `planAnswer` bật `useGoogleSearch` khi không có mục khớp hoặc câu hỏi cần thông tin ngoài (`asksExternalInfo`: giá, homestay…).
- **File này phải chạy được ở cả trình duyệt và Node**: không dùng API riêng của Node hay của DOM.

### 5.3 `server/chatbot/GeminiService.js`

- `DEFAULT_MODEL = 'gemini-3.5-flash-lite'` (lý do ở mục 3.3); `getGeminiConfig()` đọc `GEMINI_API_KEY`, `GEMINI_MODEL`.
- `askGemini({ question, context, history, useGoogleSearch })`: không có key → `null`. Cần tìm kiếm và chưa bị tạm tắt → gọi kèm `googleSearch`; nếu 429 thì gọi lại không tìm kiếm, thành công thì đặt `searchPausedUntil = now + 10 phút` và trả `searchUnavailable: true`. Đang tạm tắt → gọi không tìm kiếm, trả `searchUnavailable: true`. Biến tạm tắt nằm trong RAM (mỗi instance Vercel một biến).
- `generate()`: REST `generateContent`, header `x-goog-api-key`, `maxOutputTokens 2048`, temperature 0,3 (0,6 khi tìm kiếm), timeout 25 s, bỏ các part `thought`, câu trả lời rỗng → báo lỗi. Trả `{ answer, model, sources (≤6), searchQueries (≤4), usedSearch, finishReason, tokens }`.
- `GeminiError(status)` + `describeGeminiError()`: hết thời gian, sai key (400), không có quyền (401/403), sai tên model (404), hết hạn mức (429), lỗi máy chủ Google (5xx).
- System prompt: chỉ trả lời về du lịch Long Sơn; ưu tiên dữ liệu website; không bịa; không có dữ liệu thì nói ngắn và gợi ý chủ đề khác, không tự kể thêm; phân biệt "Theo dữ liệu website"/"Theo thông tin trên Internet"; chỉ nhắc xác nhận khi có giá/giờ/ngày sự kiện; không chào lại; ≤ ~200 chữ; gạch đầu dòng "- " và **in đậm**, không bảng, không tiêu đề `#`.

### 5.4 Giao diện `ChatAssistant`

- localStorage `longson_chat_history_v1` (30 tin). Lời chào và 4 câu gợi ý về Long Sơn. Hiển thị markdown nhẹ (in đậm, gạch đầu dòng, link) **không dùng innerHTML**; hiện `notice`, danh sách nguồn, nhãn mode.
- Escape để đóng, quản lý focus, `data-lenis-prevent` trên panel (sửa V3). Mobile: nút chỉ có icon.
- `ChatAssistant.css`: palette trang Long Sơn (nút #9C422B, header/bong bóng user #23392F, nền giấy), font Be Vietnam Pro / Newsreader, focus-visible. Đã sửa khai báo `font:` sai cú pháp (V9).

## 6. Lệnh hay dùng

```powershell
npm run setup            # cài thư viện cho long-son-demo/ và server/
npm run dev              # server :3001 + website :5174 (/ và /ban-do/) — có key thì chat gọi Gemini thật
npm run dev:server       # chỉ server
npm run dev:site         # chỉ Vite
npm run build            # -> long-son-demo/dist (đã ignore)
npm start                # server phục vụ dist + API tại :3001
npm run check:chatbot    # 15 câu mẫu (tra cứu + phạm vi, không gọi Gemini), phải ra 15/15
npm run extract-map      # cắt lại longson.pmtiles (cần Internet, chỉ Windows); thêm "-- 14" để giới hạn zoom
```

Lưu ý khi test:
- **Server test không gọi Gemini** (Git Bash): `GEMINI_API_KEY= PORT=3999 node server/index.js`. Biến rỗng trong môi trường thắng giá trị trong `server/.env` (đã kiểm tra). PowerShell thì **không** làm được kiểu này vì `$env:X=""` xóa luôn biến.
- Mỗi `POST /api/chat` ghi một dòng vào `server/data/chatbot-log.jsonl` (đã ignore). Xóa file sau khi test.
- Kiểm tra key/model mà không tốn token: gọi ListModels (`GET https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000`, header `x-goog-api-key`). Muốn biết vì sao bị 429 thì in `error.details` (QuotaFailure, RetryInfo); key hiện tại trả 429 không kèm chi tiết.
- Mô phỏng Vercel Function: import `api/chat.js` trong một script Node với `req`/`res` giả (`res.status().json()`, `res.setHeader`), đặt `VERCEL=1` và bỏ `GEMINI_API_KEY` (`env -u GEMINI_API_KEY`).
- Kiểm tra trên trình duyệt: `playwright-core` + Edge có sẵn tại `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe` (cài `playwright-core` vào scratchpad, không cài vào repo).
- Service worker chỉ chạy ở bản build. Đã mở bản build ở `localhost:3001` mà thấy trang cũ thì gỡ SW trong DevTools → Application.

## 7. Vấn đề

### 7.1 Trạng thái các vấn đề V1–V12 (phát hiện sau Bước 1)

| # | Vấn đề | Trạng thái |
|---|---|---|
| V1 | Chatbot trả lời sai về Long Sơn (tri thức lẫn Thủ Đức) | ✅ Tri thức chỉ còn Long Sơn; `check:chatbot` 15/15; Gemini trả lời đúng dữ liệu |
| V2 | Bản đồ số vẫn là Thủ Đức | ✅ Trang `/ban-do/` cho Long Sơn |
| V3 | Khung chat không cuộn bằng con lăn (Lenis) | ✅ `data-lenis-prevent`; đã thử trên Edge: khung chat cuộn, trang đứng yên |
| V4 | Deploy tĩnh thì chatbot gần như không dùng được | ✅ Có `api/chat.js` cho Vercel; trình duyệt tự trả lời bằng đủ tri thức khi không có API |
| V5 | `npm run dev`/`npm start` không chạy trang Long Sơn | ✅ Đã sửa; hướng dẫn nằm trong `README.md` |
| V6 | Dữ liệu và code trùng lặp | ✅ Đã xóa app và dữ liệu Thủ Đức cũ |
| V7 | Service worker đăng ký sai đường dẫn, cả khi dev | ✅ SW mới, chỉ production |
| V8 | localStorage giữ dữ liệu cũ | ✅ Chỉ lưu khi Admin sửa; đổi mọi key sang `longson_*` |
| V9 | CSS chat sai cú pháp `font:`, lệch tông | ✅ Viết lại CSS |
| V10 | Rate limit sau proxy dùng chung một IP | ✅ `TRUST_PROXY` (Express), header IP (Vercel) |
| V11 | CRUD không xác thực | ✅ Bỏ CRUD. Admin vẫn không đăng nhập (đúng thiết kế: chỉ localStorage) |
| V12 | `App.jsx` quá dài | ⏳ Chưa làm (tùy chọn) |

### 7.2 Vấn đề còn lại

- **N1. Nội dung của user có thể sai** (chưa sửa, chờ user xác nhận; Gemini cũng lặp lại các chỗ này vì nó bám dữ liệu website):
  - Hero `App.jsx`: "10°27′N · 107°03′E — CỬA SÔNG CHÀ VÀ". Vĩ độ đúng, nhưng kinh độ 107°03′E rơi về mép tây của xã (cách cầu Chà Và ~7 km). Cầu Chà Và ở khoảng 10°27′N, 107°07′E.
  - `longSonStory.js`, `TRAVEL_ROUTES`: "qua khu Phú Mỹ rẽ phải vào đường Hoàng Sa" rồi bước "Đường Hoàng Sa & Cầu Chà Và". Theo OpenStreetMap (và `longSonFacts.js` theo Wikipedia: cầu Chà Và, Gò Găng nối với phường Phước Thắng; cầu Bà Nanh nối với phường Tân Hải), đi đường Hoàng Sa từ phía Phú Mỹ sẽ vào đảo qua **cầu Bà Nanh**; cầu Chà Và – Gò Găng nằm ở phía Vũng Tàu (đường Trường Sa / ĐT.994).
  - (Chỉ ghi chú) `MAP_ISLAND_SPOTS` ghi Nhà Lớn "Cách cầu Chà Và ~3,5 km", còn bản đồ hiện "~2,4 km" (đường chim bay). Có thể cả hai đều đúng nếu 3,5 km là đường bộ.
- **N2. `npm audit`:** maplibre-gl < 5.24.1 có cảnh báo XSS mức critical; vite/esbuild có cảnh báo mức moderate (chỉ ảnh hưởng dev server). Chưa nâng cấp vì maplibre 5 có thay đổi phá vỡ tương thích → việc tiếp theo.
- **N3. Gemini (key gói miễn phí, 2026-12-20):** Google Search bị 429 (đã có đường dự phòng, mục 5.3). Hạn mức miễn phí có vẻ thấp: lần test đầu với `gemini-3.8-flash`, 3 câu bị timeout rồi câu thứ 4 bị 429. Muốn dùng Google Search hoặc model lớn hơn thì có thể phải bật billing (chưa kiểm chứng). Flash-Lite cần prompt chặt để không bịa (mục 3.3).
- **N4.** Trên Vercel, giới hạn 20 câu/phút và trạng thái tạm tắt tìm kiếm đều tính riêng ở từng instance.
- **N5.** Ảnh trong `long-son-demo/public/images/` chưa ghi nguồn/giấy phép.
- **N6.** User đã dán key Gemini vào chat (2026-12-20) → key nằm trong lịch sử hội thoại. Đã khuyên tạo key mới trong Google AI Studio trước khi deploy công khai, rồi cập nhật `server/.env` và biến môi trường trên Vercel.

## 8. Việc tiếp theo

### 8.1 Commit, push, deploy

- Commit cục bộ khi user yêu cầu (xem `git status` trước; không commit `.env`, `dist/`, log, `bin/`). Thay đổi gồm cả việc xóa `client/` và các file cũ.
- User tự push:
  ```
  git remote add origin https://github.com/JosephNtd/longson--tourism-promotion.git
  git branch -M main
  git push -u origin main
  ```
- Deploy Vercel theo `README.md` mục "Deploy lên Vercel"; đặt `GEMINI_API_KEY` (key mới, N6) trong Environment Variables rồi Redeploy; kiểm tra `/api/health` (phải ra `configured: true`, model `gemini-3.5-flash-lite`) và hỏi thử 1–2 câu.

### 8.2 Tùy chọn

- Nâng maplibre-gl lên 5.x (N2) rồi test lại toàn bộ trang bản đồ.
- Sửa N1 sau khi user xác nhận; ghi nguồn ảnh (N5).
- Tách `App.jsx` thành component theo section (V12).

## 9. Câu hỏi còn mở

- Q7: có giữ service worker không? (Đang giữ, chỉ production.)
- N1: user xác nhận tọa độ hero và đoạn đường Hoàng Sa / cầu Chà Và.
- N5: nguồn của ảnh trong `public/images/`.
- N3: có muốn bật billing để dùng Google Search trong chatbot không?

## 10. Đã kiểm chứng (2026-12-20)

- ✅ `npm run build`: maplibre 801 KB (gzip 218 KB, chỉ tải ở `/ban-do/`), react 142 KB, main 184 KB (gzip 66 KB), map 103 KB, chat 42 KB. Build lại sau khi xóa code cũ: OK.
- ✅ `npm run check:chatbot`: 15/15. Tri thức 14 mục. `node --check` mọi file server, `api/`, `scripts/`, `core.js` đều OK.
- ✅ **Gemini thật** (`gemini-3.5-flash-lite`, qua server Express): "Giới thiệu Nhà Lớn Long Sơn" 3,4 s; câu nối tiếp "Ở đó có lễ hội gì không?" (có history) 2,2 s, hiểu đúng ngữ cảnh; "Long Sơn ăn gì ngon?" 3,2 s, liệt kê đủ 5 món kèm giá đúng dữ liệu; "Giá vé tham quan làng bè…" → search bị 429, hỏi lại không tìm kiếm, 2,0 s kèm `notice`; "Long Sơn có homestay nào không?" → nói ngắn "Website chưa có thông tin…", 1,7 s; "Đi Long Sơn bằng xe máy…" 3,7 s, đúng dữ liệu tuyến đường; câu Python → guardrail, không gọi Gemini. Mọi câu Gemini đều `finishReason: STOP`, 0 token suy nghĩ.
- ✅ Server production (`PORT=3999`, không key): `/`, `/ban-do/`, `/maps/longson.pmtiles` (Range → 206), `/data/destinations.json` đều phục vụ được; `/ban-do` → 301 sang `/ban-do/`; đường dẫn lạ → 302 về `/`; `/api/health` → `configured: false`; `GET /api/chat` và `/api/destinations` → 404; chưa có `server/data/` thì tự tạo khi ghi log.
- ✅ `POST /api/chat` (không key): "Long Sơn ăn gì ngon?" → offline, trả Làng bè kèm `notice` thiếu key; câu Python → guardrail; "xin chào" → smalltalk; câu rỗng → 400; `destinations` do Admin sửa được gộp đúng (thẻ `<b>` giữ nguyên dạng chữ); 25 câu liên tiếp → đúng 5 câu bị 429.
- ✅ Mô phỏng Vercel Function (`VERCEL=1`, req/res giả, không key): health 200; `GET /api/chat` → 405 + `Allow: POST`; offline/guardrail/smalltalk/400 đúng; giới hạn theo `x-forwarded-for` (IP khác vẫn được trả lời); log ra console, không ghi file.
- ✅ Trình duyệt (Edge headless + playwright-core): link nav `/ban-do/`, link trong hồ sơ điểm; chat trả lời và cuộn bằng con lăn (V3); bản đồ 6 ghim, popup, drawer, Escape, lịch trình 3 điểm có tuyến nối, Admin; link `#dia-diem/lang-be-song-cha-va` mở đúng hồ sơ; mobile thấy toàn đảo với ghim gom cụm; không còn cảnh báo console.
- ✅ `npm run dev`: `/`, `/ban-do/`, dữ liệu → 200; PMTiles → 206; `/api/health` và `POST /api/chat` qua proxy Vite đều chạy; không còn cảnh báo DEP0190.
- ❌ Chưa làm: deploy Vercel thật; Gemini trên Vercel; mở giao diện chat với Gemini thật trên trình duyệt (mới test qua API); thử trên điện thoại thật và trên Safari/Firefox.

## 11. Quy ước code

- Toàn bộ là ESM (`"type": "module"`); React function component + hooks; CSS thuần, class kiểu BEM (`travel-chat__messages`), không dùng Tailwind.
- Chữ trên giao diện: tiếng Việt có dấu. Comment/log trong code: theo phong cách của file đang sửa (nhiều file dùng tiếng Việt không dấu).
- `core.js` và các file trong `long-son-demo/src/data/` được **cả trình duyệt lẫn server** import: giữ ESM, không dùng API riêng của Node/DOM; đổi cấu trúc export thì sửa luôn `buildKnowledge` và `ChatbotKnowledge.js`.
- Thêm/đổi danh mục: sửa `categories.js`, icon trong `CategoryIcon.jsx`, đường SVG trong `TravelMap.jsx` (`CATEGORY_SVG_PATHS`) và `INTENT_DEFS` trong `core.js`.
- Đổi vùng bản đồ: giữ `BBOX` trong `scripts/extract-map.mjs` khớp với `MAP_MAX_BOUNDS` trong `mapTheme.js`.
- Không commit `.env`, API key, `dist/`, `bin/` hay log. Luôn xem `git status` trước khi commit.
