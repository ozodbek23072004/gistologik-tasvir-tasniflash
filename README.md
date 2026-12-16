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

## Backend (reja)

FastAPI + PyTorch: model inference, Grad-CAM issiqlik xaritasi, sinflar bo'yicha taqqoslash,
metrikalar (accuracy, F1, confusion matrix).
