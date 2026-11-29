# Construction Management System

Full-stack university project: **HTML/CSS/JS frontend + Node.js (Express) backend + MySQL database**.

## Folder structure
```
construction-system/
├── database/construction_db.sql   <- SQL export (send this to your teacher)
├── public/index.html              <- website (frontend)
├── server.js                      <- backend REST API (talks to MySQL)
├── package.json
└── .env.example                   <- database settings template
```

## How it works (for your presentation)
| Website action | API call              | SQL statement run by server.js |
|----------------|-----------------------|--------------------------------|
| View all       | GET /api/projects     | SELECT ... FROM projects       |
| Search         | GET /api/projects?q=  | SELECT ... WHERE name/location/status LIKE ? |
| Add            | POST /api/projects    | INSERT INTO projects ...       |
| Edit           | PUT /api/projects/:id | UPDATE projects SET ... WHERE project_id=? |
| Delete         | DELETE /api/projects/:id | DELETE FROM projects WHERE project_id=? |

Every change is written to MySQL immediately; the page then re-reads from MySQL, so the screen always matches the database.

## Run on your computer (MySQL version)
1. Install **Node.js** (nodejs.org) and **MySQL** (or XAMPP / MySQL Workbench).
2. Import the database: `mysql -u root -p < database/construction_db.sql`
3. Copy `.env.example` to `.env` and set `DB_PASSWORD`. (Or set the same values as environment variables.)
4. In this folder run: `npm install` then `npm start`
5. Open **http://localhost:3000**

## Export the SQL database
- **Included file:** `database/construction_db.sql` (tables, structure, sample data).
- **Latest data from the website:** click **Export SQL** (top of the page), or open `/api/export.sql`.
- **From MySQL directly:** `mysqldump -u root -p construction_db > construction_db.sql`

## Deploy online with MySQL (free options)
**Railway (easiest):** New Project -> Add **MySQL** -> open its Query/Data tab and paste `construction_db.sql` -> New -> GitHub repo (upload this folder) -> in the service Variables add `MYSQL_URL` = the MySQL connection URL Railway shows -> Generate Domain. That domain is your public website link.
**Alternatives:** Render (web service) + Aiven/Railway MySQL. Set `MYSQL_URL` or the `DB_*` variables the same way.
