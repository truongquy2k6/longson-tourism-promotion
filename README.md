# Long Sơn – Website quảng bá du lịch xã đảo

Website giới thiệu du lịch xã đảo Long Sơn (TP. Hồ Chí Minh), thực hiện trong đồ án thực tập tốt nghiệp. Website gồm ba phần:

- **Trang chủ kể chuyện** (`/`): cuộn trang kiểu tạp chí với hiệu ứng parallax, giới thiệu Nhà Lớn, làng bè, rừng đước, ẩm thực, đường đi và lịch trình gợi ý.
- **Bản đồ số** (`/ban-do/`): bản đồ tương tác ghim các địa điểm nổi bật của Long Sơn, có hồ sơ từng điểm và công cụ lên lịch trình.
- **Trợ lý du lịch AI**: khung chat có trên cả hai trang. Trợ lý trả lời bằng Gemini dựa trên dữ liệu của website; khi không gọi được máy chủ thì tra cứu ngay trên trình duyệt.

Bản đồ và trợ lý dùng chung một bộ dữ liệu địa điểm: `long-son-demo/public/data/destinations.json`.

## Tính năng

### Bản đồ số

- 6 địa điểm, chia 4 danh mục: Di tích & Tâm linh, Làng bè & Ẩm thực, Sinh thái & Cảnh quan, Cầu & Ngắm cảnh.
- Tìm kiếm theo tên, địa chỉ, mô tả và điểm nổi bật; lọc theo danh mục; ghim tự gom cụm khi thu nhỏ bản đồ.
- Hồ sơ điểm đến: ảnh, giờ tham quan, thời điểm nên đi, điểm nổi bật, bài viết, mẹo, nguồn thông tin, nút chỉ đường bằng Google Maps.
- Lịch trình: thêm điểm, đổi thứ tự, vẽ tuyến nối giữa các điểm, sao chép link chia sẻ.
- Đường ranh giới xã Long Sơn (lấy từ OpenStreetMap) và nút "Toàn đảo" để quay về toàn cảnh.
- Link thẳng tới một điểm: `/ban-do/#dia-diem/<slug>`, ví dụ `/ban-do/#dia-diem/nha-lon-long-son`.
- Chế độ Admin: thêm, sửa, xóa điểm ngay trên bản đồ (bấm lên bản đồ để lấy tọa độ), rồi xuất ra file `destinations.json`. Admin không có đăng nhập. Thay đổi chỉ lưu trong trình duyệt đang dùng (localStorage) cho tới khi bạn thay file dữ liệu.
- Bản đồ nền tự lưu trữ (file PMTiles cắt từ OpenStreetMap), không cần Google Maps hay API key.

### Trợ lý du lịch AI

- Hỏi về địa điểm, món ăn, đường đi, lịch sử – văn hóa, lịch trình. Câu hỏi ngoài chủ đề du lịch Long Sơn sẽ được từ chối.
- Khi máy chủ có `GEMINI_API_KEY`: máy chủ tìm các mục liên quan trong dữ liệu website và gửi kèm câu hỏi cho Gemini. Nếu dữ liệu website không đủ, hoặc câu hỏi cần thông tin bên ngoài (giá, quán ăn cụ thể…), máy chủ bật thêm Google Search và câu trả lời kèm danh sách nguồn.
- Nếu Google từ chối tính năng tìm kiếm (khi thử với khóa gói miễn phí, Google trả lỗi 429 "hết hạn mức"), máy chủ hỏi lại Gemini không kèm tìm kiếm, ghi chú "Chưa tra cứu được Internet lúc này" dưới câu trả lời và tạm tắt tìm kiếm 10 phút.
- Khi chưa có key hoặc Gemini lỗi: trợ lý trả lời từ dữ liệu website và ghi rõ lý do dưới câu trả lời.
- Khi không kết nối được máy chủ (mất mạng, hosting tĩnh không có API): trình duyệt tự tra cứu bằng cùng bộ dữ liệu và cùng logic (`long-son-demo/src/chatbot/core.js`).
- Lưu 30 tin nhắn gần nhất trên trình duyệt. Nhật ký máy chủ chỉ ghi thời gian, chế độ trả lời và độ dài câu hỏi, không ghi nội dung câu hỏi.
- Giới hạn 20 câu hỏi mỗi phút cho mỗi IP.

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Website | React 18, Vite 5 (multi-page), GSAP + ScrollTrigger, Lenis, lucide-react |
| Bản đồ | MapLibre GL JS 4, PMTiles, Protomaps basemap (dữ liệu OpenStreetMap) |
| API | Node.js: Express 4 khi chạy trên máy, Vercel Functions (`api/`) khi deploy |
| AI | Gemini API (REST `generateContent`, có thể bật Google Search) |

## Cấu trúc thư mục

```
├── long-son-demo/                 # Website (Vite multi-page)
│   ├── index.html                 # Trang chủ
│   ├── ban-do/index.html          # Trang bản đồ số
│   ├── public/
│   │   ├── data/destinations.json         # Dữ liệu địa điểm (bản đồ + trợ lý)
│   │   ├── data/longson-boundary.geojson  # Ranh giới xã (OpenStreetMap)
│   │   ├── maps/longson.pmtiles           # Bản đồ nền tự lưu trữ
│   │   ├── images/, covers/               # Ảnh
│   │   └── sw.js                          # Service worker (chỉ bật ở production)
│   └── src/
│       ├── App.jsx                # Trang chủ
│       ├── map/                   # Ứng dụng bản đồ số
│       ├── components/ChatAssistant.jsx   # Khung chat (dùng cho cả hai trang)
│       ├── chatbot/core.js        # Logic tra cứu dùng chung cho trình duyệt và máy chủ
│       └── data/                  # longSonStory.js, longSonFacts.js, categories.js
├── server/                        # Express: POST /api/chat, GET /api/health, phục vụ bản build
│   └── chatbot/                   # ChatbotController, ChatbotKnowledge, GeminiService
├── api/                           # Vercel Functions: chat.js, health.js
├── scripts/                       # dev.mjs, extract-map.mjs, check-chatbot.mjs
└── vercel.json
```

## Cài đặt và chạy trên máy

Yêu cầu: Node.js 20.12 trở lên (đã chạy thử với Node 24) và npm.

```bash
npm run setup   # cài thư viện cho long-son-demo/ và server/
npm run dev     # chạy API (cổng 3001) và website (cổng 5174)
```

- Trang chủ: http://localhost:5174
- Bản đồ số: http://localhost:5174/ban-do/

Vite chuyển tiếp các request `/api` sang server ở cổng 3001. Muốn chạy riêng từng phần thì dùng `npm run dev:server` và `npm run dev:site`.

### Bật Gemini cho trợ lý

1. Tạo API key trong [Google AI Studio](https://aistudio.google.com/apikey).
2. Chép `server/.env.example` thành `server/.env` rồi điền key:
   ```
   GEMINI_API_KEY=khoa_cua_ban
   GEMINI_MODEL=
   ```
3. Chạy lại `npm run dev`. Mở http://localhost:3001/api/health: thấy `"configured": true` là đã nhận key.

Không đặt key trong mã React và không commit file `.env` (đã có trong `.gitignore`).

Về chọn model: máy chủ chờ Gemini tối đa 25 giây, còn Vercel chỉ cho hàm chạy tối đa 30 giây, nên cần model trả lời nhanh. Khi thử ngày 20/12/2026 với khóa gói miễn phí, một câu hỏi ngắn mất khoảng 3 giây với `gemini-3.5-flash-lite`, 16 giây với `gemini-3.5-flash` và 30–60 giây với `gemini-3.8-flash` (alias `gemini-flash-latest` cũng trỏ tới model này). Các model `gemini-2.5-*` đã ngừng cấp cho người dùng mới.

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `GEMINI_API_KEY` | Không | Khóa Gemini. Để trống thì trợ lý chỉ tra cứu dữ liệu website. |
| `GEMINI_MODEL` | Không | Tên model, mặc định `gemini-3.5-flash-lite`. Nếu trợ lý báo lỗi model, xem tên model hiện có trong Google AI Studio rồi đặt lại biến này. |
| `TRUST_PROXY` | Không | Chỉ dùng khi chạy Express sau reverse proxy (Render, Railway, Nginx): đặt `1` để giới hạn câu hỏi tính đúng theo IP người dùng. |
| `PORT` | Không | Cổng server Express, mặc định `3001`. |

### Chạy bản production trên máy

```bash
npm run build   # build website ra long-son-demo/dist
npm start       # Express phục vụ website + API tại http://localhost:3001
```

## Deploy lên Vercel

Repo đã có `vercel.json` (lệnh cài đặt, lệnh build, thư mục xuất `long-son-demo/dist`) và hai Vercel Function là `api/chat.js`, `api/health.js`.

1. Đẩy code lên GitHub.
2. Trên Vercel chọn **Add New → Project** rồi import repo. Giữ Root Directory là thư mục gốc của repo. Framework Preset để **Other**, vì cấu hình đã nằm trong `vercel.json`.
3. Vào **Settings → Environment Variables**, thêm `GEMINI_API_KEY` (và `GEMINI_MODEL` nếu cần).
4. Deploy, rồi mở `https://<ten-du-an>.vercel.app/api/health` để kiểm tra.

Thêm hoặc đổi biến môi trường sau khi đã deploy thì phải **Redeploy** thì biến mới có hiệu lực. Trên Vercel, giới hạn 20 câu mỗi phút được đếm riêng trong từng instance, nên chỉ có tác dụng giảm tải chứ không chặn tuyệt đối.

## Cập nhật nội dung

| Nội dung | File |
|---|---|
| Địa điểm trên bản đồ (trợ lý cũng dùng) | `long-son-demo/public/data/destinations.json` |
| Danh mục: tên, màu | `long-son-demo/src/data/categories.js` (biểu tượng ở `long-son-demo/src/map/components/CategoryIcon.jsx`) |
| Nội dung trang chủ: chương, thực đơn, đường đi, lịch trình, ghi chú | `long-son-demo/src/data/longSonStory.js` |
| Thông tin tổng quan cho trợ lý (diện tích, dân số, lịch sử hành chính) | `long-son-demo/src/data/longSonFacts.js` |

Mỗi địa điểm trong `destinations.json` có các trường: `id`, `slug`, `name`, `category`, `address`, `lat`, `lng`, `shortDesc`, `coverImage`, `openingHours`, `bestTime`, `highlights[]`, `article[]`, `tips`, `sources[]` (mỗi nguồn là `{ "label", "url" }`).

Sửa bằng giao diện: mở `/ban-do/` → **Admin** → thêm hoặc sửa điểm → **Xuất JSON** → thay file `long-son-demo/public/data/destinations.json` bằng file vừa tải về.

Sau khi sửa dữ liệu, khởi động lại server Express (máy chủ chỉ nạp dữ liệu trợ lý một lần lúc khởi động), hoặc deploy lại trên Vercel. Sau đó chạy bộ câu hỏi mẫu để kiểm tra trợ lý:

```bash
npm run check:chatbot   # 15 câu hỏi mẫu: kiểm tra kết quả tra cứu và phạm vi trả lời
```

## Cắt lại bản đồ nền

```bash
npm run extract-map         # cắt vùng Long Sơn, zoom tối đa 15
npm run extract-map -- 14   # zoom tối đa 14, file nhỏ hơn
```

Script cần Internet và hiện chỉ chạy trên Windows (lần đầu tự tải `pmtiles.exe` vào `bin/`). Kết quả ghi đè `long-son-demo/public/maps/longson.pmtiles`. Vùng cắt khai báo trong `scripts/extract-map.mjs` và cần giữ khớp với `MAP_MAX_BOUNDS` trong `long-son-demo/src/map/styles/mapTheme.js`.

## Ghi chú

- Service worker chỉ bật ở bản production và cần HTTPS (hoặc `localhost`). Nó lưu giao diện, dữ liệu và ảnh để mở lại trang khi mạng chập chờn. Bản đồ nền và Gemini vẫn cần Internet.
- Trợ lý giới hạn phạm vi bằng bộ lọc từ khóa đơn giản, không phải cơ chế bảo mật tuyệt đối. Nên xem chính sách và hạn mức của Gemini API trước khi công khai rộng rãi.

## Nguồn dữ liệu và bản quyền

- Dữ liệu bản đồ © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), giấy phép ODbL; bản đồ nền theo [Protomaps](https://protomaps.com). Ranh giới xã lấy từ OpenStreetMap.
- Thông tin địa điểm và thông tin tổng quan có ghi nguồn trong trường `sources` của từng mục.
- Font Newsreader và Be Vietnam Pro (Google Fonts, SIL Open Font License); biểu tượng [Lucide](https://lucide.dev).
