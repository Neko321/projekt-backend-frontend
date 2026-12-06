# Nyílt nap: óralátogatási regisztrációs rendszer

A rendszer a `MystioDev/vue-tailwindcss-with-drizzle-express-api` sablonra épül. A felhasznált fő technológiák: Vue 3, Tailwind CSS 4, Express 5, Drizzle ORM és MySQL.

## Követelmények

- Node.js 20 vagy újabb
- npm
- MySQL 8 vagy újabb; helyi telepítés vagy saját Docker-környezet

## Telepítés és konfigurálás

A parancsokat a projekt gyökérmappájából futtasd. Telepítsd a függőségeket:

```bash
npm install
```

Készítsd el a helyi környezeti konfigurációt.

Linux vagy macOS:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

A `.env` fájlban add meg a MySQL-kapcsolathoz szükséges értékeket:

- `DB_HOST`: az adatbázis-kiszolgáló címe
- `DB_PORT`: a MySQL portja
- `DB_USER` és `DB_PASSWORD`: az adatbázis felhasználóneve és jelszava
- `DB_NAME`: a használandó adatbázis neve
- `JWT_SECRET`: hosszú, véletlenszerű titok a bejelentkezési tokenek aláírásához

Az adatbázist a táblák létrehozása előtt hozd létre, és gondoskodj róla, hogy a megadott MySQL-felhasználónak legyen hozzáférése. A `DB_LOCAL_SSL` értéke legyen `true`, ha a helyi adatbázis TLS-kapcsolatot igényel; TLS nélküli helyi MySQL esetén állítsd `false` értékre.

## Adatbázis előkészítése

Ha az adatbázis-kiszolgáló már fut, a projekt gyökérmappájában indítsd el a Drizzle-sémaszinkronizálást:

```bash
npm run db:push
```

A séma a `backend/src/db/schema.js` fájlban található. A parancs létrehozza vagy frissíti a következő táblákat:

- `users`: felhasználói adatok, jelszóhash és szerepkör
- `lessons`: tantárgy, tanár, terem, időpontok és férőhelyek
- `registrations`: a felhasználók órajelenkezései

A projekt gyökérszintű npm-szkriptjei között nincs Docker-indító parancs. Docker használatakor a saját MySQL-környezetednek kell biztosítania a fenti adatbázist.

## Adminisztrátori fiók

A `.env` fájlban állítsd be az adminisztrátori fiók adatait:

- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Ezután futtasd:

```bash
npm run seed:admin
```

A parancs létrehozza az adminisztrátori fiókot, vagy adminisztrátori szerepkört ad a megadott e-mail-címhez tartozó fióknak. Változtasd meg a példafájlban szereplő jelszót és JWT-titkot, mielőtt használnád a rendszert. A nyilvános regisztráció kizárólag `visitor` szerepkörű fiókot hoz létre.

## Indítás

Nyiss két terminált a projekt gyökérmappájában. Az elsőben indítsd el a backendet:

```bash
npm run dev:backend
```

A másodikban indítsd el a frontendet:

```bash
npm run dev:frontend
```

- Frontend: http://localhost:5173
- A backend gyökércíme (http://localhost:3000/) átirányít a frontend oldalára.
- Backend állapotellenőrzése: http://localhost:3000/api/health

## Funkciók

### Látogatói fiók

- Regisztráció e-mail-címmel és jelszóval, majd bejelentkezés
- Meghirdetett órák, szabad férőhelyek és saját órarend megtekintése
- Jelentkezés órára és a saját jelentkezés visszavonása

### Adminisztrátori fiók

- Óra létrehozása tantárgy, tanár, terem, időpont és férőhely megadásával
- Órák törlése
- Teremütközések szerveroldali ellenőrzése

## API-végpontok

| Metódus | Végpont | Jogosultság | Leírás |
|---|---|---|---|
| `POST` | `/api/auth/register` | Nyilvános | Látogatói fiók létrehozása |
| `POST` | `/api/auth/login` | Nyilvános | Bejelentkezés |
| `GET` | `/api/auth/me` | Bejelentkezett | Bejelentkezett felhasználó lekérdezése |
| `GET` | `/api/lessons` | Bejelentkezett | Órák listázása |
| `POST` | `/api/lessons` | Adminisztrátor | Óra létrehozása |
| `DELETE` | `/api/lessons/:id` | Adminisztrátor | Óra törlése |
| `GET` | `/api/registrations/my` | Bejelentkezett | Saját jelentkezések listázása |
| `POST` | `/api/registrations/:lessonId` | Bejelentkezett | Jelentkezés egy órára |
| `DELETE` | `/api/registrations/:registrationId` | Bejelentkezett | Saját jelentkezés visszavonása |

A bejelentkezést igénylő végpontokhoz a kérésekben `Authorization: Bearer TOKEN` fejlécet kell küldeni.

## Működési és biztonsági szabályok

- A jelszavak bcrypt használatával, hash-elve kerülnek az adatbázisba.
- A bejelentkezés JWT-tokent ad vissza; az adminisztrátori jogosultságot a backend ellenőrzi.
- Két óra időpontja akkor ütközik, ha ugyanabban a teremben vannak, és a kezdési, illetve befejezési időpontjaik átfedik egymást.
- A jelentkezési tranzakció zárolja az óra adatbázissorát, és így ellenőrzi a férőhelyek számát.
- Egy felhasználó egy órára csak egyszer jelentkezhet; ezt egyedi adatbáziskulcs is védi.
- Óra törlésekor az adatbázis az `ON DELETE CASCADE` szabály alapján a hozzá tartozó jelentkezéseket is törli.
- A felhasználók csak a saját jelentkezésüket vonhatják vissza.

## Javasolt kézi ellenőrzés

1. Hozd létre az adminisztrátori fiókot a fenti paranccsal, majd jelentkezz be.
2. Hozz létre egy órát, majd próbálj ugyanabba a terembe átfedő időpontra egy másikat felvenni. A backendnek el kell utasítania az ütköző órát.
3. Regisztrálj látogatóként, és jelentkezz egy órára.
4. Ellenőrizd, hogy az óra megjelenik-e a saját órarendben.
5. Próbálj ugyanarra az órára ismét jelentkezni. A rendszernek el kell utasítania a duplikált jelentkezést.
6. Vond vissza a jelentkezést, majd adminisztrátorként töröld az órát, és ellenőrizd, hogy a hozzá tartozó jelentkezés is törlődött-e.

## Megjegyzés

Ez a projekt fejlesztési és beadandó célra készült. A bemutató előtt ellenőrizd a MySQL-kapcsolatot, a telepítést és a fő felhasználói folyamatokat. Éles használathoz HTTPS, megfelelő titokkezelés és további biztonsági ellenőrzések szükségesek.
