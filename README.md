# ILovePets

A pet adoption, buy/sell and street-animal rescue platform for Bangladesh.

## Repository layout

```
ILovePets/
  client/     React + Tailwind CSS frontend (done)
  server/     Express + MongoDB API (WIP)
```

## Run the frontend

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Demo accounts

The frontend uses mock data. Log in with any password using:

| Role           | Email               |
| -------------- | ------------------- |
| Adopter/Buyer  | buyer@ilovepets.bd  |
| Seller/Shelter | seller@ilovepets.bd |
| Admin          | admin@ilovepets.bd  |

## Frontend structure

```
client/src/
  components/   Navbar, Footer, PetCard
  pages/        Home, Pets, PetDetails, ReportStray, Login, Register,
                Favorites, SellerDashboard, AdminDashboard
  context/      AuthContext (mock login, replace with Firebase Auth)
  data/         pets.js (mock data, replace with API calls)
  App.jsx       Routes and favorites state
  main.jsx      Entry point
```
