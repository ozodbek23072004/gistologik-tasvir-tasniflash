# Gistologik tasvirlarni tasniflash

Gistologik tasvirlarni tasniflash va model qarorlarini **Grad-CAM** orqali vizuallashtirish
dasturiy vositasi.

## Tuzilma

```
BMI/
├── frontend/          # React + TypeScript + Vite + Tailwind v4
└── main.py            # backend (Python) — ishlab chiqilmoqda
```

## Frontend

Hozircha bitta sahifa: gistologik rasm(lar)ni tanlash.

```bash
cd frontend
npm install
npm run dev        # http://localhost:5274
```

### Imkoniyatlar

- Bir vaqtda bir nechta rasm tanlash (click yoki drag & drop), jami 12 tagacha
- PNG, JPG, WEBP · har biri 20 MB gacha
- Fayl xavfsizligi: kengaytma + MIME + magic bytes tekshiruvi, bajariladigan/arxiv/skript
  fayllar bloklanadi, rasm `createImageBitmap` bilan haqiqatan ochib ko'riladi
- Galereya: thumbnail, o'lcham, hajm, bittalab yoki hammasini o'chirish
- Bitta umumiy fon (`AppBackground`) va 6 ta rang mavzusi + light/dark rejimi
- Mobilga to'liq moslashgan

## Deploy (production)

Sayt: **https://bmi.ozodbek.codes** (serfayz serveri · nginx + Let's Encrypt · Cloudflare Full strict)

```bash
./deploy/deploy.sh          # build + serverga ko'chirish
./deploy/deploy.sh --push   # avval GitHubga push, keyin deploy
```

| Nima | Qayerda |
|---|---|
| Statik build | `/var/www/bmi.ozodbek.codes/dist` |
| nginx vhost | `deploy/nginx/bmi.ozodbek.codes.conf` |
| Serverni birinchi sozlash | `deploy/install-server.sh` (root) |
| Cloudflare qo'llanmasi | `deploy/CLOUDFLARE.md` |

`ozodbek.codes` va `ozodbek.tech` ham Cloudflare orqali shu serverga ulangan
(NS: `bristol` / `peter.ns.cloudflare.com`, SSL `Full (strict)`) — tafsilot
`deploy/CLOUDFLARE.md` da.

Kelajakdagi backend uchun nginx'da `/api/` → `127.0.0.1:8001` (FastAPI) proxy
bloki tayyor turadi — konfigni ochib izohdan chiqarish kifoya.

## Backend (reja)

FastAPI + PyTorch: model inference, Grad-CAM issiqlik xaritasi, sinflar bo'yicha taqqoslash,
metrikalar (accuracy, F1, confusion matrix).
