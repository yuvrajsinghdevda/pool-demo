Pool Demo - Owner-controlled timer + real-time billing (demo)

Quick start:

1. Backend
   cd backend
   npm install
   node server.js
   # backend at http://localhost:4000

2. Frontend
   cd frontend
   npm install
   npm run dev
   # frontend at http://localhost:5173

Owner flow:
- Open http://localhost:5173/owner
- Signup/login (demo)
- Create table -> generate QR
- Open QR link in another tab/device -> customer view
- Owner press Start, Add items, Stop -> bill is calculated
