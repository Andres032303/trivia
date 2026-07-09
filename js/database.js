/**
 * Módulo de base de datos que se comunica con el backend SQLite via HTTP
 * 
 * El servidor debe estar corriendo en http://localhost:3000
 * 
 * Si el servidor no está disponible, los datos se guardan en localStorage
 * como fallback (útil para desarrollo/testing offline).
 */

const API_BASE = "http://localhost:3000/api";

const TriviaDatabase = (function () {
  // =============================================
  // Utilidades HTTP
  // =============================================

  let _serverAvailable = false;
  let _checked = false;

  async function checkServer() {
    if (_checked) return _serverAvailable;
    try {
      const resp = await fetch(`${API_BASE}/health`, {
        method: "GET",
        signal: AbortSignal.timeout(2000),
      });
      _serverAvailable = resp.ok;
    } catch {
      _serverAvailable = false;
    }
    _checked = true;
    return _serverAvailable;
  }

  /** GET con credentials (cookies) */
  async function apiGet(url) {
    const resp = await fetch(`${API_BASE}${url}`, {
      credentials: "include",
    });
    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP ${resp.status}`);
    }
    return resp.json();
  }

  /** POST con credentials (cookies) */
  async function apiPost(url, body) {
    const resp = await fetch(`${API_BASE}${url}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "include",
    });
    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP ${resp.status}`);
    }
    return resp.json();
  }

  /** DELETE con credentials (cookies) */
  async function apiDelete(url) {
    const resp = await fetch(`${API_BASE}${url}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP ${resp.status}`);
    }
    return resp.json();
  }

  // =============================================
  // Clase principal
  // =============================================

  class Database {
    constructor() {
      this._initialized = false;
    }

    async init() {
      if (this._initialized) return;
      const available = await checkServer();
      if (available) {
        console.log("🗄️ Conectado al servidor SQLite en", API_BASE);
      } else {
        console.warn("⚠️ Servidor no disponible - Usando localStorage como fallback");
      }
      this._initialized = true;
    }

    get isServerAvailable() {
      return _serverAvailable;
    }

    // =============================================
    // Autenticación
    // =============================================

    /** Registra un nuevo usuario */
    async register(username, password) {
      if (!_serverAvailable) throw new Error("Servidor no disponible");
      return apiPost("/auth/register", { username, password });
    }

    /** Inicia sesión */
    async login(username, password) {
      if (!_serverAvailable) throw new Error("Servidor no disponible");
      return apiPost("/auth/login", { username, password });
    }

    /** Cierra sesión */
    async logout() {
      if (!_serverAvailable) return;
      try {
        await apiPost("/auth/logout", {});
      } catch {
        // Ignorar errores al cerrar sesión
      }
    }

    /** Verifica si hay sesión activa */
    async checkSession() {
      if (!_serverAvailable) return null;
      try {
        const result = await apiGet("/auth/me");
        return result.user;
      } catch {
        return null;
      }
    }

    // =============================================
    // Historial
    // =============================================

    async getHistory() {
      if (_serverAvailable) {
        try {
          return await apiGet("/history");
        } catch (e) {
          console.warn("Error al obtener historial del servidor:", e);
        }
      }
      try {
        return JSON.parse(localStorage.getItem("triviaHistory") || "[]");
      } catch {
        return [];
      }
    }

    async saveHistoryEntry(entry) {
      if (_serverAvailable) {
        try {
          await apiPost("/history", entry);
          return;
        } catch (e) {
          console.warn("Error al guardar historial en servidor:", e);
        }
      }
      const history = JSON.parse(localStorage.getItem("triviaHistory") || "[]");
      history.unshift(entry);
      if (history.length > 20) history.pop();
      localStorage.setItem("triviaHistory", JSON.stringify(history));
    }

    async deleteHistoryEntry(id) {
      if (_serverAvailable) {
        try {
          await apiDelete(`/history/${id}`);
          return;
        } catch (e) {
          console.warn("Error al eliminar historial en servidor:", e);
        }
      }
      const history = JSON.parse(localStorage.getItem("triviaHistory") || "[]");
      const idx = history.findIndex((e) => e.id === id);
      if (idx !== -1) history.splice(idx, 1);
      localStorage.setItem("triviaHistory", JSON.stringify(history));
    }

    async getStats() {
      if (_serverAvailable) {
        try {
          return await apiGet("/history/stats");
        } catch (e) {
          console.warn("Error al obtener stats del servidor:", e);
        }
      }
      const history = JSON.parse(localStorage.getItem("triviaHistory") || "[]");
      return {
        totalGames: history.length,
        maxStreak: Math.max(...history.map((e) => e.bestStreak || 0), 0),
        allUsersTotal: 0,
        allUsersMaxStreak: 0,
      };
    }

    async getTotalGames() {
      const stats = await this.getStats();
      return stats.totalGames;
    }

    async getMaxStreak() {
      const stats = await this.getStats();
      return stats.maxStreak;
    }

    // =============================================
    // Logros
    // =============================================

    async getAchievements() {
      if (_serverAvailable) {
        try {
          return await apiGet("/achievements");
        } catch (e) {
          console.warn("Error al obtener logros del servidor:", e);
        }
      }
      try {
        const raw = JSON.parse(localStorage.getItem("triviaAchievements") || "[]");
        // Si es array de strings (formato antiguo), convertir a objetos con timestamp
        if (raw.length > 0 && typeof raw[0] === "string") {
          return raw.map(id => ({ id, unlockedAt: new Date().toISOString() }));
        }
        return raw; // Ya son objetos {id, unlockedAt}
      } catch {
        return [];
      }
    }

    async saveAchievement(id) {
      if (_serverAvailable) {
        try {
          const result = await apiPost("/achievements", { id });
          return result.isNew;
        } catch (e) {
          console.warn("Error al guardar logro en servidor:", e);
        }
      }
      const achievements = JSON.parse(localStorage.getItem("triviaAchievements") || "[]");
      const now = new Date().toLocaleDateString("es-ES", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      });
      // Si está en formato antiguo (array de strings), migrar
      const currentIds = achievements.map(a => typeof a === "string" ? a : a.id);
      if (!currentIds.includes(id)) {
        if (achievements.length > 0 && typeof achievements[0] === "string") {
          // Convertir todo a objetos
          const converted = achievements.map(oldId => ({ id: oldId, unlockedAt: now }));
          converted.push({ id, unlockedAt: now });
          localStorage.setItem("triviaAchievements", JSON.stringify(converted));
        } else {
          achievements.push({ id, unlockedAt: now });
          localStorage.setItem("triviaAchievements", JSON.stringify(achievements));
        }
        return true;
      }
      return false;
    }

    // =============================================
    // Configuración (settings)
    // =============================================

    async getSetting(key, defaultValue = null) {
      if (_serverAvailable) {
        try {
          const result = await apiGet(`/settings/${encodeURIComponent(key)}`);
          return result.value !== null ? result.value : defaultValue;
        } catch (e) {
          console.warn("Error al obtener setting del servidor:", e);
        }
      }
      try {
        const val = localStorage.getItem(key);
        return val !== null ? val : defaultValue;
      } catch {
        return defaultValue;
      }
    }

    async setSetting(key, value) {
      if (_serverAvailable) {
        try {
          await apiPost("/settings", { key, value: String(value) });
          return;
        } catch (e) {
          console.warn("Error al guardar setting en servidor:", e);
        }
      }
      try {
        localStorage.setItem(key, String(value));
      } catch {}
    }

    // =============================================
    // Wrong Answers (respuestas incorrectas)
    // =============================================

    async saveWrongAnswers(errors) {
      if (_serverAvailable) {
        try {
          const result = await apiPost("/wrong-answers", { errors });
          return result;
        } catch (e) {
          console.warn("Error al guardar respuestas incorrectas en servidor:", e);
        }
      }
      // Fallback localStorage
      try {
        const key = "triviaWrongAnswers_" + (AuthManager.currentUser?.id || "0");
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        for (const err of errors) {
          existing.push({
            ...err,
            date: new Date().toISOString(),
          });
        }
        // Mantener máximo 500 errores
        const trimmed = existing.slice(-500);
        localStorage.setItem(key, JSON.stringify(trimmed));
      } catch {}
      return { success: true, count: errors.length };
    }

    async getTopWrongAnswers(limit = 10) {
      if (_serverAvailable) {
        try {
          return await apiGet(`/wrong-answers/top?limit=${limit}`);
        } catch (e) {
          console.warn("Error al obtener top errores del servidor:", e);
        }
      }
      // Fallback localStorage
      try {
        const key = "triviaWrongAnswers_" + (AuthManager.currentUser?.id || "0");
        const errors = JSON.parse(localStorage.getItem(key) || "[]");
        // Agrupar por pregunta
        const grouped = {};
        for (const err of errors) {
          const mapKey = err.question + "|||" + err.correctAnswer;
          if (!grouped[mapKey]) {
            grouped[mapKey] = { question: err.question, correctAnswer: err.correctAnswer, failCount: 0, lastFailed: err.date };
          }
          grouped[mapKey].failCount++;
          if (err.date > grouped[mapKey].lastFailed) {
            grouped[mapKey].lastFailed = err.date;
          }
        }
        const sorted = Object.values(grouped).sort((a, b) => b.failCount - a.failCount || (b.lastFailed || "").localeCompare(a.lastFailed || ""));
        return sorted.slice(0, limit);
      } catch {
        return [];
      }
    }

    async getWrongAnswersCount() {
      if (_serverAvailable) {
        try {
          return await apiGet("/wrong-answers/count");
        } catch (e) {
          console.warn("Error al obtener conteo de errores del servidor:", e);
        }
      }
      try {
        const key = "triviaWrongAnswers_" + (AuthManager.currentUser?.id || "0");
        const errors = JSON.parse(localStorage.getItem(key) || "[]");
        const unique = new Set(errors.map(e => e.question));
        return { total: errors.length, distinctQuestions: unique.size };
      } catch {
        return { total: 0, distinctQuestions: 0 };
      }
    }

    async clearWrongAnswers() {
      if (_serverAvailable) {
        try {
          return await apiDelete("/wrong-answers");
        } catch (e) {
          console.warn("Error al limpiar errores del servidor:", e);
        }
      }
      try {
        const key = "triviaWrongAnswers_" + (AuthManager.currentUser?.id || "0");
        localStorage.removeItem(key);
      } catch {}
    }

    // =============================================
    // Migración desde localStorage
    // =============================================

    async migrateFromLocalStorage() {
      if (!_serverAvailable) return;
      try {
        const existingHistory = await this.getHistory();
        if (existingHistory.length > 0) {
          console.log("📦 El servidor ya tiene datos, no se migra");
          return;
        }
        const historyData = JSON.parse(localStorage.getItem("triviaHistory") || "[]");
        if (Array.isArray(historyData) && historyData.length > 0) {
          for (const entry of historyData) {
            await apiPost("/history", entry);
          }
          console.log(`📦 Migrados ${historyData.length} registros del historial`);
        }
        const achievementsData = JSON.parse(localStorage.getItem("triviaAchievements") || "[]");
        if (Array.isArray(achievementsData) && achievementsData.length > 0) {
          for (const achId of achievementsData) {
            await apiPost("/achievements", { id: achId });
          }
          console.log(`📦 Migrados ${achievementsData.length} logros`);
        }
        const soundEnabled = localStorage.getItem("triviaSoundEnabled");
        if (soundEnabled !== null) {
          await apiPost("/settings", { key: "soundEnabled", value: soundEnabled });
        }
        console.log("✅ Migración completada");
      } catch (e) {
        console.warn("Error durante la migración:", e);
      }
    }
  }

  return new Database();
})();

window.DB = TriviaDatabase;