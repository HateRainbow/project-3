# 🐛 Bug Tracking System

Ett fullständigt bug-tracking system byggt med C# .NET backend och React TypeScript frontend.

## 📋 Projektöversikt

Detta system tillåter användare att rapportera buggar och problem, medan administratörer kan se och hantera dem genom att tilldela olika statusar (Ny, Pågående, Löst).

### Funktioner

- ✅ Användarautentisering (Registrering och inloggning)
- ✅ Skapa och hantera ärenden
- ✅ Admin dashboard med statistik
- ✅ Ändra ärendestatus (endast admin)
- ✅ Ta bort ärenden (admin eller skapare)
- ✅ Realtidsuppdateringar av ärendelista

## 🏗️ Arkitektur

### Backend (C# .NET)

- **Models**: User, Ticket, TicketStatus
- **Database**: Entity Framework Core med SQL Server
- **API**: RESTful API med Controllers
- **Autentisering**: BCrypt för lösenordshashning

### Frontend (React + TypeScript)

- **Components**: Login, TicketList, CreateTicket, AdminPanel
- **State Management**: React Hooks (useState, useEffect)
- **Styling**: Custom CSS med moderna designprinciper

### Databas (SQL Server)

Tre normaliserade tabeller enligt 3NF:

1. **Users**

   - Id (PK)
   - Username
   - PasswordHash
   - Role (User/Admin)

2. **TicketStatus** (Uppslagstabell)

   - Id (PK)
   - StatusName (Ny, Pågående, Löst)

3. **Tickets**
   - Id (PK)
   - Title
   - Description
   - DateCreated
   - CreatorUserId (FK → Users)
   - StatusId (FK → TicketStatus)

## 🚀 Installation och körning

### Förutsättningar

- .NET 10.0 SDK
- Node.js (v18 eller senare)
- SQL Server eller LocalDB

### Backend Setup

1. Navigera till backend-mappen:

```bash
cd backend
```

2. Återställ NuGet-paket:

```bash
dotnet restore
```

3. Uppdatera connection string i `appsettings.json` om nödvändigt

4. Skapa databasen med Entity Framework migrations:

```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

Alternativt, kör SQL-skriptet:

```bash
# Kör database-schema.sql i SQL Server Management Studio eller via kommandorad
```

5. Starta backend:

```bash
dotnet run
```

Backend körs nu på `http://localhost:5000`

### Frontend Setup

1. Navigera till frontend-mappen:

```bash
cd frontend
```

2. Installera dependencies:

```bash
npm install
```

3. Starta utvecklingsservern:

```bash
npm run dev
```

Frontend körs nu på `http://localhost:5173`

## 👤 Standardanvändare

**Admin-konto:**

- Användarnamn: `admin`
- Lösenord: `admin123`

Du kan också registrera nya användarkonton via gränssnittet.

## 📊 Normalisering och Databasdesign

### Varför TicketStatus är en separat tabell?

Detta följer normaliseringsreglerna och visar god databas-design:

**Fördelar:**

- ✅ **Datakonsistens**: Statusvärden är garanterat korrekta
- ✅ **Enkel underhåll**: Lägg till/ändra statusar på ett ställe
- ✅ **Bättre prestanda**: Index på heltal (StatusId) istället för strängjämförelser
- ✅ **Flexibilitet**: Enkelt att lägga till nya statusar

**Exempel på normalisering:**

❌ **Dålig design (ej normaliserad):**

```
Tickets: [Id, Title, StatusText: "Ny"]
```

✅ **Bra design (normaliserad):**

```
Tickets: [Id, Title, StatusId → TicketStatus]
TicketStatus: [Id, StatusName]
```

## 🔄 API Endpoints

### Authentication

- `POST /api/Auth/register` - Registrera ny användare
- `POST /api/Auth/login` - Logga in

### Tickets

- `GET /api/Tickets` - Hämta alla ärenden
- `GET /api/Tickets/{id}` - Hämta specifikt ärende
- `POST /api/Tickets?userId={id}` - Skapa nytt ärende
- `PUT /api/Tickets/{id}/status?userId={id}` - Uppdatera ärendestatus (admin)
- `DELETE /api/Tickets/{id}?userId={id}` - Ta bort ärende

### Ticket Status

- `GET /api/TicketStatus` - Hämta alla statusar

## 🎨 Design Pattern och OOP Principer

### Backend

- **Repository Pattern**: ApplicationDbContext hanterar dataåtkomst
- **DTO Pattern**: Separata DTOs för API-kommunikation
- **Dependency Injection**: Controllers får DbContext via DI
- **Enum för Roles**: Type-safe roller med enum

### Frontend

- **Component-based Architecture**: Återanvändbara React-komponenter
- **Service Layer**: Separerad API-kommunikation i `api.ts`
- **Type Safety**: TypeScript interfaces för alla datatyper
- **State Management**: Lokal state med hooks

## 📁 Projektstruktur

```
project-3/
├── backend/
│   ├── Controllers/
│   │   ├── AuthController.cs
│   │   ├── TicketsController.cs
│   │   └── TicketStatusController.cs
│   ├── Database/
│   │   └── ApplicationDbContext.cs
│   ├── DTOs/
│   │   └── DTOs.cs
│   ├── Model/
│   │   ├── User.cs
│   │   ├── Ticket.cs
│   │   └── TicketStatus.cs
│   ├── Program.cs
│   ├── appsettings.json
│   └── backend.csproj
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.tsx
│   │   │   ├── TicketList.tsx
│   │   │   ├── CreateTicket.tsx
│   │   │   └── AdminPanel.tsx
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
└── database-schema.sql
```

## 🧪 Testning

1. Registrera en ny användare
2. Skapa några ärenden
3. Logga in som admin (admin/admin123)
4. Se admin dashboard med statistik
5. Ändra status på ärenden
6. Testa att ta bort ärenden

## 📝 Lärande Mål (Kursrelevans)

Detta projekt demonstrerar:

1. **OOP (Objektorienterad Programmering)**

   - Klasser med inkapsling (private setters)
   - Arv och polymorfism (Role enum)
   - Navigation properties för relationer

2. **Databaser och SQL**

   - Normalisering (3NF)
   - Primär- och främmande nycklar
   - Joins och aggregering
   - Indexering för prestanda

3. **C# och .NET**

   - Entity Framework Core
   - Async/await patterns
   - LINQ queries
   - RESTful API design

4. **Frontend Development**
   - React komponenter
   - TypeScript type safety
   - State management
   - API integration

## 🔒 Säkerhet

- ✅ Lösenord hashas med BCrypt
- ✅ CORS konfigurerad för specifika origins
- ✅ Rollbaserad åtkomstkontroll
- ⚠️ **OBS**: Detta är ett utbildningsprojekt. För produktion skulle du behöva:
  - JWT tokens för autentisering
  - HTTPS
  - Input validering
  - Rate limiting

## 📚 Vidare Utveckling

Möjliga förbättringar:

- [ ] JWT authentication
- [ ] File upload för screenshots
- [ ] Email notifications
- [ ] Ticket comments/discussion
- [ ] Search and filter functionality
- [ ] Ticket assignment to specific admins
- [ ] Activity log/audit trail

## 👨‍💻 Utvecklad av

Projekt för kursen i systemutveckling och databaser.

---

**Lycka till med projektet!** 🚀
