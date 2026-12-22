// Cat vung ban do xa dao Long Son tu ban build OpenStreetMap moi nhat cua Protomaps
// thanh 1 file PMTiles tu luu tru (khong can Google Maps / API key).
//
//   npm run extract-map            # cat lai toan bo (zoom toi da 15)
//   npm run extract-map -- 14      # gioi han zoom toi da 14 de file nho hon
//
// Can Internet. Lan dau script tai pmtiles.exe (go-pmtiles, ban Windows) vao bin/.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const BIN_DIR = path.join(ROOT_DIR, 'bin');
const PMTILES_EXE = path.join(BIN_DIR, 'pmtiles.exe');
// Frontend phuc vu file nay tinh tai /maps/longson.pmtiles (Vite public/ -> dist/)
const OUTPUT_DIR = path.join(ROOT_DIR, 'long-son-demo', 'public', 'maps');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'longson.pmtiles');

// Khung cat: ranh gioi "Xa Long Son" tren OpenStreetMap (relation 3610360:
// 10.4138..10.4842 N, 107.0407..107.1552 E) cong le ~1,5 km moi phia de thay ca
// cau Ba Nanh, cau Cha Va, cau Go Gang va song nuoc xung quanh.
// Giu dong bo voi MAP_MAX_BOUNDS trong long-son-demo/src/map/styles/mapTheme.js.
const BBOX = { minLon: 107.02, minLat: 10.395, maxLon: 107.175, maxLat: 10.502 };

async function ensurePmtilesCli() {
  if (fs.existsSync(PMTILES_EXE)) {
    return PMTILES_EXE;
  }

  fs.mkdirSync(BIN_DIR, { recursive: true });
  console.log('[1/3] Dang tim phien ban go-pmtiles moi nhat cho Windows...');
  const releaseRes = await fetch('https://api.github.com/repos/protomaps/go-pmtiles/releases/latest', {
    headers: { 'User-Agent': 'longson-tourism-map' },
  });
  if (!releaseRes.ok) {
    throw new Error(`Khong lay duoc thong tin release go-pmtiles: ${releaseRes.status}`);
  }
  const release = await releaseRes.json();
  const asset = release.assets?.find(
    (item) => item.name.includes('Windows_x86_64') && item.name.endsWith('.zip')
  );
  if (!asset) {
    throw new Error('Khong tim thay file go-pmtiles cho Windows_x86_64.');
  }

  const zipPath = path.join(BIN_DIR, asset.name);
  console.log(`[1/3] Dang tai ${asset.name}...`);
  const zipRes = await fetch(asset.browser_download_url, {
    headers: { 'User-Agent': 'longson-tourism-map' },
  });
  if (!zipRes.ok) {
    throw new Error(`Tai go-pmtiles that bai: ${zipRes.status}`);
  }
  const buffer = Buffer.from(await zipRes.arrayBuffer());
  fs.writeFileSync(zipPath, buffer);

  console.log('[1/3] Dang giai nen pmtiles.exe...');
  execFileSync('powershell', [
    '-NoProfile',
    '-Command',
    `Expand-Archive -Path '${zipPath}' -DestinationPath '${BIN_DIR}' -Force`,
  ]);
  fs.unlinkSync(zipPath);

  if (!fs.existsSync(PMTILES_EXE)) {
    throw new Error('Giai nen xong nhung khong thay pmtiles.exe.');
  }
  return PMTILES_EXE;
}

async function getLatestProtomapsBuildUrl() {
  console.log('[2/3] Dang kiem tra ban build du lieu ban do mo moi nhat (Protomaps)...');
  const res = await fetch('https://build-metadata.protomaps.dev/builds.json');
  if (!res.ok) {
    throw new Error(`Khong lay duoc danh sach build Protomaps: ${res.status}`);
  }
  const builds = await res.json();
  if (!Array.isArray(builds) || builds.length === 0) {
    throw new Error('Danh sach build Protomaps rong.');
  }
  const latest = builds[builds.length - 1];
  const url = `https://build.protomaps.com/${latest.key}`;
  console.log(`[2/3] Su dung nguon du lieu: ${url}`);
  return url;
}

async function main() {
  const maxZoomArg = process.argv[2];
  const maxZoom = maxZoomArg ? Number(maxZoomArg) : null;
  if (maxZoomArg && (!Number.isInteger(maxZoom) || maxZoom < 10 || maxZoom > 15)) {
    throw new Error('Zoom toi da phai la so nguyen tu 10 den 15.');
  }

  const cli = await ensurePmtilesCli();
  const sourceUrl = await getLatestProtomapsBuildUrl();
  const bboxArg = `${BBOX.minLon},${BBOX.minLat},${BBOX.maxLon},${BBOX.maxLat}`;

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  if (fs.existsSync(OUTPUT_FILE)) {
    fs.unlinkSync(OUTPUT_FILE);
  }

  const args = ['extract', sourceUrl, OUTPUT_FILE, `--bbox=${bboxArg}`];
  if (maxZoom) args.push(`--maxzoom=${maxZoom}`);

  console.log(`[3/3] Dang cat vung xa dao Long Son (bbox=${bboxArg}${maxZoom ? `, maxzoom=${maxZoom}` : ''})...`);
  execFileSync(cli, args, { stdio: 'inherit' });

  const stats = fs.statSync(OUTPUT_FILE);
  const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`\nHoan tat! File ban do: ${OUTPUT_FILE} (${sizeMb} MB)`);
}

main().catch((err) => {
  console.error('Loi khi cat du lieu ban do:', err);
  process.exit(1);
});
