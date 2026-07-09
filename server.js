/**
 * Servidor Express + SQLite para Trivia Chat
 * Con autenticación de usuarios (sesiones con cookies)
 * 
 * Inicio: node server.js
 * Abrir: http://localhost:3000
 */

const express = require("express");
const path = require("path");
const session = require("express-session");
const bcrypt = require("bcrypt");
const Database = require("better-sqlite3");

// =============================================
// Base de datos
// =============================================

const DB_PATH = path.join(__dirname, "trivia.db");
const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

// Crear tablas si no existen
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL DEFAULT 0,
    date TEXT NOT NULL,
    title TEXT DEFAULT '',
    score INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL DEFAULT 0,
    percentage INTEGER NOT NULL DEFAULT 0,
    isVictory INTEGER NOT NULL DEFAULT 0,
    bestStreak INTEGER NOT NULL DEFAULT 0,
    questionsRaw TEXT DEFAULT '',
    answersRaw TEXT DEFAULT '',
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id TEXT NOT NULL,
    userId INTEGER NOT NULL DEFAULT 0,
    unlockedAt TEXT DEFAULT (datetime('now', 'localtime')),
    PRIMARY KEY (id, userId),
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT NOT NULL,
    userId INTEGER NOT NULL DEFAULT 0,
    value TEXT NOT NULL,
    PRIMARY KEY (key, userId),
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS wrong_answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL DEFAULT 0,
    question TEXT NOT NULL,
    correctAnswer TEXT NOT NULL,
    userAnswer TEXT NOT NULL,
    gameTitle TEXT DEFAULT '',
    date TEXT DEFAULT (datetime('now', 'localtime')),
    wasTimeout INTEGER NOT NULL DEFAULT 0,
    wasSkip INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (userId) REFERENCES users(id)
  );
`);

// Migrar tablas antiguas si no tienen userId (solo primera ejecución)
// Verificar si la tabla history tiene la columna userId
const tableInfo = db.prepare("PRAGMA table_info(history)").all();
const hasUserId = tableInfo.some(col => col.name === "userId");
if (!hasUserId) {
  console.log("🔄 Migrando base de datos para soportar múltiples usuarios...");
  // Las tablas ya se crearon con userId arriba gracias a IF NOT EXISTS
  // Pero si la DB es vieja, las columnas no existirán. 
  // Como usamos CREATE TABLE IF NOT EXISTS, si la tabla ya existe no se modifica.
  // Así que necesitamos ALTER TABLE para agregar las columnas faltantes.
  try {
    db.exec("ALTER TABLE history ADD COLUMN userId INTEGER NOT NULL DEFAULT 0");
  } catch (e) { /* ya existe */ }
  try {
    // Para achievements, como cambió la PK, eliminamos la tabla vieja y la recreamos
    // Mejor: recrear la tabla
    db.exec("DROP TABLE IF EXISTS achievements_old");
    db.exec("ALTER TABLE achievements RENAME TO achievements_old");
    db.exec(`
      CREATE TABLE achievements (
        id TEXT NOT NULL,
        userId INTEGER NOT NULL DEFAULT 0,
        unlockedAt TEXT DEFAULT (datetime('now', 'localtime')),
        PRIMARY KEY (id, userId)
      )
    `);
    // Migrar datos viejos (userId=0)
    db.exec("INSERT INTO achievements (id, userId, unlockedAt) SELECT id, 0, unlockedAt FROM achievements_old");
    db.exec("DROP TABLE achievements_old");
  } catch (e) {
    console.warn("Migración achievements:", e.message);
  }
  try {
    db.exec("DROP TABLE IF EXISTS settings_old");
    db.exec("ALTER TABLE settings RENAME TO settings_old");
    db.exec(`
      CREATE TABLE settings (
        key TEXT NOT NULL,
        userId INTEGER NOT NULL DEFAULT 0,
        value TEXT NOT NULL,
        PRIMARY KEY (key, userId)
      )
    `);
    db.exec("INSERT INTO settings (key, userId, value) SELECT key, 0, value FROM settings_old");
    db.exec("DROP TABLE settings_old");
  } catch (e) {
    console.warn("Migración settings:", e.message);
  }
  console.log("✅ Migración completada");
}

console.log(`🗄️ Base de datos SQLite: ${DB_PATH}`);

// =============================================
// Express app
// =============================================

const app = express();
const PORT = 3000;

app.use(express.json());

// Configurar sesiones
app.use(session({
  secret: "trivia-chat-secret-key-2026-" + Math.random().toString(36).slice(2),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
  }
}));

// Servir archivos estáticos
app.use(express.static(__dirname));

// =============================================
// Middleware de autenticación
// =============================================

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "No autenticado" });
  }
  next();
}

// =============================================
// API - Autenticación
// =============================================

// POST /api/auth/register - Crear nuevo usuario
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Usuario y contraseña requeridos" });
    }
    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ error: "El usuario debe tener entre 3 y 20 caracteres" });
    }
    if (password.length < 4) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 4 caracteres" });
    }

    // Verificar si el usuario ya existe
    const existing = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
    if (existing) {
      return res.status(409).json({ error: "El usuario ya existe" });
    }

    // Hashear contraseña
    const password_hash = await bcrypt.hash(password, 10);

    // Crear usuario
    const result = db.prepare(
      "INSERT INTO users (username, password_hash) VALUES (?, ?)"
    ).run(username, password_hash);

    // Iniciar sesión automáticamente
    req.session.userId = result.lastInsertRowid;
    req.session.username = username;

    console.log(`👤 Nuevo usuario registrado: ${username}`);
    res.json({
      success: true,
      user: { id: result.lastInsertRowid, username }
    });
  } catch (err) {
    console.error("Error en registro:", err);
    res.status(500).json({ error: "Error al registrar" });
  }
});

// POST /api/auth/login - Iniciar sesión
app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Usuario y contraseña requeridos" });
    }

    const user = db.prepare("SELECT id, username, password_hash FROM users WHERE username = ?").get(username);
    if (!user) {
      return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
    }

    req.session.userId = user.id;
    req.session.username = user.username;

    console.log(`🔑 Sesión iniciada: ${username}`);
    res.json({
      success: true,
      user: { id: user.id, username: user.username }
    });
  } catch (err) {
    console.error("Error en login:", err);
    res.status(500).json({ error: "Error al iniciar sesión" });
  }
});

// POST /api/auth/logout - Cerrar sesión
app.post("/api/auth/logout", (req, res) => {
  const username = req.session.username;
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: "Error al cerrar sesión" });
    }
    console.log(`🚪 Sesión cerrada: ${username}`);
    res.clearCookie("connect.sid");
    res.json({ success: true });
  });
});

// GET /api/auth/me - Obtener usuario actual (para verificar sesión)
app.get("/api/auth/me", (req, res) => {
  if (!req.session.userId) {
    return res.json({ user: null });
  }
  res.json({
    user: {
      id: req.session.userId,
      username: req.session.username
    }
  });
});

// =============================================
// API - History (protegido)
// =============================================

// GET /api/history - Obtener historial del usuario actual
app.get("/api/history", requireAuth, (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT id, date, title, score, total, percentage, isVictory, bestStreak, questionsRaw, answersRaw
      FROM history
      WHERE userId = ?
      ORDER BY id DESC
      LIMIT 20
    `).all(req.session.userId);

    const history = rows.map(row => ({
      id: row.id,
      date: row.date,
      title: row.title || "",
      score: row.score,
      total: row.total,
      percentage: row.percentage,
      isVictory: !!row.isVictory,
      bestStreak: row.bestStreak || 0,
      questionsRaw: row.questionsRaw || "",
      answersRaw: row.answersRaw || "",
    }));

    res.json(history);
  } catch (err) {
    console.error("Error GET /api/history:", err);
    res.status(500).json({ error: "Error al obtener historial" });
  }
});

// POST /api/history - Guardar nueva entrada en historial
app.post("/api/history", requireAuth, (req, res) => {
  try {
    const { date, title, score, total, percentage, isVictory, bestStreak, questionsRaw, answersRaw } = req.body;

    db.prepare(`
      INSERT INTO history (userId, date, title, score, total, percentage, isVictory, bestStreak, questionsRaw, answersRaw)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.session.userId,
      date || "",
      title || "",
      score || 0,
      total || 0,
      percentage || 0,
      isVictory ? 1 : 0,
      bestStreak || 0,
      questionsRaw || "",
      answersRaw || ""
    );

    // Mantener máximo 20 registros por usuario
    db.prepare(`
      DELETE FROM history WHERE id NOT IN (
        SELECT id FROM history WHERE userId = ? ORDER BY id DESC LIMIT 20
      ) AND userId = ?
    `).run(req.session.userId, req.session.userId);

    res.json({ success: true });
  } catch (err) {
    console.error("Error POST /api/history:", err);
    res.status(500).json({ error: "Error al guardar historial" });
  }
});

// DELETE /api/history/:id - Eliminar una entrada del historial
app.delete("/api/history/:id", requireAuth, (req, res) => {
  try {
    const { id } = req.params;
    // Solo eliminar si pertenece al usuario actual
    db.prepare("DELETE FROM history WHERE id = ? AND userId = ?").run(id, req.session.userId);
    res.json({ success: true });
  } catch (err) {
    console.error("Error DELETE /api/history/:id:", err);
    res.status(500).json({ error: "Error al eliminar entrada" });
  }
});

// GET /api/history/stats - Obtener estadísticas del usuario actual
app.get("/api/history/stats", requireAuth, (req, res) => {
  try {
    const totalGames = db.prepare("SELECT COUNT(*) as cnt FROM history WHERE userId = ?").get(req.session.userId);
    const maxStreak = db.prepare("SELECT COALESCE(MAX(bestStreak), 0) as mx FROM history WHERE userId = ?").get(req.session.userId);
    
    // También contar partidas de otros usuarios para logros globales
    const allUsersTotal = db.prepare("SELECT COUNT(*) as cnt FROM history").get();
    const allUsersMaxStreak = db.prepare("SELECT COALESCE(MAX(bestStreak), 0) as mx FROM history").get();

    res.json({
      totalGames: totalGames.cnt,
      maxStreak: maxStreak.mx,
      allUsersTotal: allUsersTotal.cnt,
      allUsersMaxStreak: allUsersMaxStreak.mx,
    });
  } catch (err) {
    console.error("Error GET /api/history/stats:", err);
    res.status(500).json({ error: "Error al obtener estadísticas" });
  }
});

// =============================================
// API - Achievements (protegido)
// =============================================

// GET /api/achievements - Obtener logros del usuario actual
app.get("/api/achievements", requireAuth, (req, res) => {
  try {
    const rows = db.prepare("SELECT id, unlockedAt FROM achievements WHERE userId = ? ORDER BY unlockedAt DESC").all(req.session.userId);
    res.json(rows.map(r => ({ id: r.id, unlockedAt: r.unlockedAt })));
  } catch (err) {
    console.error("Error GET /api/achievements:", err);
    res.status(500).json({ error: "Error al obtener logros" });
  }
});

// POST /api/achievements - Guardar un nuevo logro
app.post("/api/achievements", requireAuth, (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Se requiere id del logro" });
    }

    const result = db.prepare(
      "INSERT OR IGNORE INTO achievements (id, userId) VALUES (?, ?)"
    ).run(id, req.session.userId);

    res.json({ success: true, isNew: result.changes > 0 });
  } catch (err) {
    console.error("Error POST /api/achievements:", err);
    res.status(500).json({ error: "Error al guardar logro" });
  }
});

// =============================================
// API - Settings (protegido)
// =============================================

// GET /api/settings/:key - Obtener una configuración del usuario
app.get("/api/settings/:key", requireAuth, (req, res) => {
  try {
    const { key } = req.params;
    const row = db.prepare("SELECT value FROM settings WHERE key = ? AND userId = ?").get(key, req.session.userId);
    res.json({ value: row ? row.value : null });
  } catch (err) {
    console.error("Error GET /api/settings/:key:", err);
    res.status(500).json({ error: "Error al obtener configuración" });
  }
});

// POST /api/settings - Guardar una configuración del usuario
app.post("/api/settings", requireAuth, (req, res) => {
  try {
    const { key, value } = req.body;
    if (!key) {
      return res.status(400).json({ error: "Se requiere key" });
    }
    db.prepare(
      "INSERT OR REPLACE INTO settings (key, userId, value) VALUES (?, ?, ?)"
    ).run(key, req.session.userId, String(value));
    res.json({ success: true });
  } catch (err) {
    console.error("Error POST /api/settings:", err);
    res.status(500).json({ error: "Error al guardar configuración" });
  }
});

// =============================================
// API - Wrong Answers (protegido)
// =============================================

// POST /api/wrong-answers - Guardar lote de errores de una partida
app.post("/api/wrong-answers", requireAuth, (req, res) => {
  try {
    const { errors } = req.body;
    if (!Array.isArray(errors) || errors.length === 0) {
      return res.status(400).json({ error: "Se requiere un array de errores" });
    }

    const insert = db.prepare(`
      INSERT INTO wrong_answers (userId, question, correctAnswer, userAnswer, gameTitle, wasTimeout, wasSkip)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((items) => {
      for (const item of items) {
        insert.run(
          req.session.userId,
          item.question || "",
          item.correctAnswer || "",
          item.userAnswer || "",
          item.gameTitle || "",
          item.wasTimeout ? 1 : 0,
          item.wasSkip ? 1 : 0
        );
      }
    });

    insertMany(errors);
    res.json({ success: true, count: errors.length });
  } catch (err) {
    console.error("Error POST /api/wrong-answers:", err);
    res.status(500).json({ error: "Error al guardar respuestas incorrectas" });
  }
});

// GET /api/wrong-answers/top - Obtener las preguntas más falladas por el usuario
app.get("/api/wrong-answers/top", requireAuth, (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const rows = db.prepare(`
      SELECT question, correctAnswer, COUNT(*) as failCount, MAX(date) as lastFailed
      FROM wrong_answers
      WHERE userId = ?
      GROUP BY question, correctAnswer
      ORDER BY failCount DESC, lastFailed DESC
      LIMIT ?
    `).all(req.session.userId, limit);

    res.json(rows);
  } catch (err) {
    console.error("Error GET /api/wrong-answers/top:", err);
    res.status(500).json({ error: "Error al obtener respuestas incorrectas" });
  }
});

// GET /api/wrong-answers/count - Obtener total de errores del usuario
app.get("/api/wrong-answers/count", requireAuth, (req, res) => {
  try {
    const row = db.prepare("SELECT COUNT(*) as total FROM wrong_answers WHERE userId = ?").get(req.session.userId);
    const distinctRow = db.prepare("SELECT COUNT(DISTINCT question) as distinctQuestions FROM wrong_answers WHERE userId = ?").get(req.session.userId);
    res.json({
      total: row.total,
      distinctQuestions: distinctRow.distinctQuestions,
    });
  } catch (err) {
    console.error("Error GET /api/wrong-answers/count:", err);
    res.status(500).json({ error: "Error al obtener conteo" });
  }
});

// DELETE /api/wrong-answers - Limpiar todos los errores del usuario
app.delete("/api/wrong-answers", requireAuth, (req, res) => {
  try {
    db.prepare("DELETE FROM wrong_answers WHERE userId = ?").run(req.session.userId);
    res.json({ success: true });
  } catch (err) {
    console.error("Error DELETE /api/wrong-answers:", err);
    res.status(500).json({ error: "Error al limpiar respuestas incorrectas" });
  }
});

// =============================================
// API - Ranking global (público, sin autenticación)
// =============================================

// GET /api/ranking - Top 5 jugadores con más logros
app.get("/api/ranking", (req, res) => {
  try {
    // Obtener los 5 usuarios con más logros
    const topUsers = db.prepare(`
      SELECT u.id, u.username, COUNT(a.id) as achievementCount
      FROM users u
      INNER JOIN achievements a ON a.userId = u.id
      GROUP BY u.id, u.username
      ORDER BY achievementCount DESC, u.username ASC
      LIMIT 5
    `).all();

    // Para cada usuario, obtener sus 3 logros más recientes
    const ranking = topUsers.map((user, index) => {
      const achievements = db.prepare(`
        SELECT id, unlockedAt
        FROM achievements
        WHERE userId = ?
        ORDER BY unlockedAt DESC
        LIMIT 3
      `).all(user.id);

      return {
        position: index + 1,
        userId: user.id,
        username: user.username,
        achievementCount: user.achievementCount,
        topAchievements: achievements.map(a => ({
          id: a.id,
          unlockedAt: a.unlockedAt
        }))
      };
    });

    res.json(ranking);
  } catch (err) {
    console.error("Error GET /api/ranking:", err);
    res.status(500).json({ error: "Error al obtener ranking" });
  }
});

// =============================================
// API - Health check (público)
// =============================================

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", db: DB_PATH });
});

// =============================================
// Inicio del servidor
// =============================================

// Detener servidor anterior si existe
const server = app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════╗
║   🧠 Trivia Chat - Servidor activo   ║
║   http://localhost:${PORT}             ║
║                                      ║
║   🔐 Autenticación de usuarios       ║
║   📁 Base de datos: trivia.db        ║
╚══════════════════════════════════════╝
  `);
});