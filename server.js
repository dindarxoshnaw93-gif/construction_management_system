// Construction Management System - Express + MySQL backend
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const pool = mysql.createPool(process.env.MYSQL_URL || {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'construction_db',
  waitForConnections: true, connectionLimit: 10
});

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const STATUSES = ['Planning', 'In Progress', 'On Hold', 'Completed'];
function clean(b) {
  const p = {
    project_name: String(b.project_name || '').trim(),
    budget: Number(b.budget),
    location: String(b.location || '').trim(),
    status: b.status
  };
  if (!p.project_name || !p.location) return { error: 'Name and location are required.' };
  if (!Number.isFinite(p.budget) || p.budget < 0) return { error: 'Budget must be a positive number.' };
  if (!STATUSES.includes(p.status)) return { error: 'Invalid status.' };
  return { p };
}
const wrap = fn => (req, res) => fn(req, res).catch(e => { console.error(e); res.status(500).json({ error: 'Database error: ' + e.code }); });

// VIEW + SEARCH:  SELECT ... WHERE name/location/status LIKE ?
app.get('/api/projects', wrap(async (req, res) => {
  const q = '%' + (req.query.q || '') + '%';
  const [rows] = await pool.query(
    `SELECT project_id, project_name, budget, location, status FROM projects
     WHERE project_name LIKE ? OR location LIKE ? OR status LIKE ? OR CAST(project_id AS CHAR) LIKE ?
     ORDER BY project_id`, [q, q, q, q]);
  res.json(rows.map(r => ({ ...r, budget: Number(r.budget) })));
}));

// ADD:  INSERT
app.post('/api/projects', wrap(async (req, res) => {
  const { p, error } = clean(req.body);
  if (error) return res.status(400).json({ error });
  const [r] = await pool.query('INSERT INTO projects (project_name, budget, location, status) VALUES (?,?,?,?)',
    [p.project_name, p.budget, p.location, p.status]);
  res.status(201).json({ project_id: r.insertId, ...p });
}));

// EDIT:  UPDATE
app.put('/api/projects/:id', wrap(async (req, res) => {
  const { p, error } = clean(req.body);
  if (error) return res.status(400).json({ error });
  const [r] = await pool.query('UPDATE projects SET project_name=?, budget=?, location=?, status=? WHERE project_id=?',
    [p.project_name, p.budget, p.location, p.status, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ error: 'Project not found.' });
  res.json({ project_id: Number(req.params.id), ...p });
}));

// DELETE:  DELETE
app.delete('/api/projects/:id', wrap(async (req, res) => {
  const [r] = await pool.query('DELETE FROM projects WHERE project_id=?', [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ error: 'Project not found.' });
  res.json({ deleted: true });
}));

// Export the live database as a .sql file
app.get('/api/export.sql', wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT project_id, project_name, budget, location, status FROM projects ORDER BY project_id');
  const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "''") + "'";
  let sql = '-- Construction Management System export\nCREATE DATABASE IF NOT EXISTS construction_db;\nUSE construction_db;\n' +
    "DROP TABLE IF EXISTS projects;\nCREATE TABLE projects (\n  project_id INT AUTO_INCREMENT PRIMARY KEY,\n  project_name VARCHAR(150) NOT NULL,\n  budget DECIMAL(15,2) NOT NULL,\n  location VARCHAR(150) NOT NULL,\n  status ENUM('Planning','In Progress','On Hold','Completed') NOT NULL DEFAULT 'Planning'\n) ENGINE=InnoDB;\n";
  if (rows.length) sql += 'INSERT INTO projects (project_id, project_name, budget, location, status) VALUES\n' +
    rows.map(r => `(${r.project_id}, ${q(r.project_name)}, ${r.budget}, ${q(r.location)}, ${q(r.status)})`).join(',\n') + ';\n';
  res.set({ 'Content-Type': 'application/sql', 'Content-Disposition': 'attachment; filename="construction_db.sql"' }).send(sql);
}));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('Construction Management System running on http://localhost:' + port));
