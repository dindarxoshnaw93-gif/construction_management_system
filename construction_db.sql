-- Construction Management System - MySQL database export
-- Import with:  mysql -u root -p < construction_db.sql

CREATE DATABASE IF NOT EXISTS construction_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE construction_db;

DROP TABLE IF EXISTS projects;
CREATE TABLE projects (
  project_id   INT AUTO_INCREMENT PRIMARY KEY,
  project_name VARCHAR(150)  NOT NULL,
  budget       DECIMAL(15,2) NOT NULL CHECK (budget >= 0),
  location     VARCHAR(150)  NOT NULL,
  status       ENUM('Planning','In Progress','On Hold','Completed') NOT NULL DEFAULT 'Planning',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_name (project_name)
) ENGINE=InnoDB;

INSERT INTO projects (project_name, budget, location, status) VALUES
('City Central Library',      4500000.00, 'Downtown, Springfield', 'In Progress'),
('Riverside Apartments',      8200000.00, 'Riverside District',    'Planning'),
('Highway 9 Bridge Repair',   2750000.00, 'Highway 9, Mile 42',    'In Progress'),
('Greenfield Primary School', 3900000.00, 'Greenfield Town',       'Completed'),
('Harbor Warehouse Complex',  6100000.00, 'North Harbor',          'On Hold'),
('Community Sports Center',   2300000.00, 'Eastside Park',         'Planning');
