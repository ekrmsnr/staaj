# 📋 staaj

> Staj ve iş başvurularını takip etmek için açık kaynak araç. Kanban board, liste görünümü, notlar ve tarih takibi.

![staaj screenshot](screenshot.png)

## Özellikler

- **Kanban board** — Başvuruldu → Sınav → Mülakat → Teklif → Red
- **Liste görünümü** — Tüm başvurular tek ekranda
- **Hızlı durum güncelleme** — Kart üzerinden tek tıkla
- **Notlar** — Sınav detayları, mülakat notları, geri bildirimler
- **Tarih takibi** — Son başvuru tarihi, sonraki adım tarihi
- **Arama & filtreleme** — Şirket/pozisyon arama, duruma göre filtre

## Kurulum

### Backend

```bash
cd backend
pip install fastapi uvicorn sqlalchemy python-multipart
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır.

## Stack

**Backend:** FastAPI, SQLite, SQLAlchemy  
**Frontend:** React, Vite, Lucide Icons

## Lisans

MIT
