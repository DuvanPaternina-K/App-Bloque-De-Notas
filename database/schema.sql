-- schema.sql: base de datos completa para una instalación NUEVA.
--
-- Uso:
--   mysql -u root -p < database/schema.sql
--   (o abrir el archivo en MySQL Workbench y ejecutarlo entero)
--
-- Si la base de datos ya existe con datos, NO uses este archivo:
-- usa database/migration_v2_folders_tags.sql.

CREATE DATABASE IF NOT EXISTS notas_app
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE notas_app;

-- ---------------------------------------------------------------
-- Usuarios
-- ---------------------------------------------------------------
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------
-- Carpetas: un usuario tiene muchas; cada una guarda notas.
-- is_default = 1 marca la carpeta "Unsorted" que se crea al
-- registrarse y que no se puede borrar: siempre tiene que haber
-- un sitio donde crear notas.
-- ---------------------------------------------------------------
CREATE TABLE folders (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  name       VARCHAR(100) NOT NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY uq_folder_user_name (user_id, name),
  CONSTRAINT fk_folders_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------
-- Notas: siempre dentro de una carpeta (folder_id NOT NULL).
-- Borrar la carpeta borra sus notas (ON DELETE CASCADE).
-- Se conserva user_id aunque se pueda deducir de la carpeta:
-- así todas las consultas de notas siguen filtrando por dueño
-- con una sola condición.
-- ---------------------------------------------------------------
CREATE TABLE notes (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  folder_id  INT NOT NULL,
  user_id    INT NOT NULL,
  title      VARCHAR(150) NOT NULL,
  content    TEXT,
  position   INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_notes_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notes_folder FOREIGN KEY (folder_id)
    REFERENCES folders(id) ON DELETE CASCADE,
  INDEX idx_notes_folder (folder_id, position, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------
-- Etiquetas: pertenecen a UNA carpeta. El nombre es único dentro
-- de esa carpeta, así que "work" en una carpeta y "work" en otra
-- son dos etiquetas distintas.
-- ---------------------------------------------------------------
CREATE TABLE tags (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  folder_id  INT NOT NULL,
  name       VARCHAR(40) NOT NULL,
  color      CHAR(7) NOT NULL DEFAULT '#3DDC84',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY uq_tag_folder_name (folder_id, name),
  CONSTRAINT fk_tags_folder FOREIGN KEY (folder_id)
    REFERENCES folders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------
-- Tabla intermedia nota ↔ etiqueta (muchos a muchos).
-- La clave primaria es el par: no se puede asignar dos veces
-- la misma etiqueta a la misma nota.
-- ---------------------------------------------------------------
CREATE TABLE note_tags (
  note_id INT NOT NULL,
  tag_id  INT NOT NULL,

  PRIMARY KEY (note_id, tag_id),
  CONSTRAINT fk_note_tags_note FOREIGN KEY (note_id)
    REFERENCES notes(id) ON DELETE CASCADE,
  CONSTRAINT fk_note_tags_tag FOREIGN KEY (tag_id)
    REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
