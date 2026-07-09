const TIME_LIMIT = 15;

const LEVELS = [
 { minStreak: 0, name: "Novato", icon: '<i class="fas fa-star progress-icon"></i>' },
 { minStreak: 3, name: "Aprendiz", icon: '<i class="fas fa-star progress-icon"></i>' },
 { minStreak: 5, name: "Conocedor", icon: '<i class="fas fa-fire progress-icon"></i>' },
 { minStreak: 8, name: "Experto", icon: '<i class="fas fa-gem progress-icon"></i>' },
 { minStreak: 12, name: "Maestro", icon: '<i class="fas fa-crown progress-icon"></i>' },
 { minStreak: 16, name: "Genio", icon: '<i class="fas fa-brain progress-icon"></i>' },
 { minStreak: 20, name: "Leyenda", icon: '<i class="fas fa-trophy progress-icon"></i>' },
];

function getLevel(streak) {
 let current = LEVELS[0];
 for (const lvl of LEVELS) {
  if (streak >= lvl.minStreak) current = lvl;
 }
 return current;
}

const ACHIEVEMENTS = [
 {
  id: "first_win",
  name: "Primera Victoria",
  desc: "Gana tu primera partida (≥80%)",
  icon: "🥇",
  check: (data) => data.isVictory && data.totalGames >= 1,
 },
 {
  id: "approved",
  name: "Aprobado",
  desc: "Obtén ≥60% en una partida",
  icon: "📝",
  check: (data) => data.percentage >= 60,
 },
 {
  id: "outstanding",
  name: "Sobresaliente",
  desc: "Obtén ≥90% en una partida",
  icon: "🌟",
  check: (data) => data.percentage >= 90,
 },
 {
  id: "perfect",
  name: "Perfecto",
  desc: "100% de aciertos en una partida",
  icon: "💯",
  check: (data) => data.percentage === 100 && data.total >= 5,
 },
 {
  id: "crushing_victory",
  name: "Victoria Aplastante",
  desc: "Gana con 100% y más de 10 preguntas",
  icon: "💪",
  check: (data) => data.percentage === 100 && data.total > 10,
 },
 {
  id: "streak_3",
  name: "Encendido",
  desc: "Consigue 3 aciertos consecutivos",
  icon: "⚡",
  check: (data) => data.bestStreak >= 3,
 },
 {
  id: "streak_5",
  name: "Racha de 5",
  desc: "Consigue 5 aciertos consecutivos",
  icon: "🔥",
  check: (data) => data.bestStreak >= 5,
 },
 {
  id: "streak_10",
  name: "Racha de 10",
  desc: "Consigue 10 aciertos consecutivos",
  icon: "💎",
  check: (data) => data.bestStreak >= 10,
 },
 {
  id: "streak_15",
  name: "Imparable",
  desc: "Consigue 15 aciertos consecutivos",
  icon: "⚡",
  check: (data) => data.bestStreak >= 15,
 },
 {
  id: "streak_20",
  name: "Leyenda",
  desc: "Consigue 20 aciertos consecutivos",
  icon: "🏆",
  check: (data) => data.bestStreak >= 20,
 },
 {
  id: "master",
  name: "Maestro Trivia",
  desc: "Juega 10 partidas",
  icon: "🧠",
  check: (data) => data.totalGames >= 10,
 },
 {
  id: "persistent",
  name: "Persistente",
  desc: "Juega 25 partidas",
  icon: "⚡",
  check: (data) => data.totalGames >= 25,
 },
 {
  id: "dedicated",
  name: "Dedicado",
  desc: "Juega 50 partidas",
  icon: "🎯",
  check: (data) => data.totalGames >= 50,
 },
 {
  id: "veteran",
  name: "Veterano",
  desc: "Juega 100 partidas",
  icon: "🏅",
  check: (data) => data.totalGames >= 100,
 },
 {
  id: "fast_1",
  name: "Rápido",
  desc: "Responde una pregunta en menos de 3 segundos",
  icon: "⚡",
  check: (data) => data.bestFastStreak >= 1,
 },
 {
  id: "fast_5",
  name: "Velocista",
  desc: "Consigue 5 respuestas rápidas seguidas (<3s cada una)",
  icon: "🏃",
  check: (data) => data.bestFastStreak >= 5,
 },
 // ===== NUEVOS ACHIEVEMENTS (21) =====
 // Progresión
 {
  id: "marathoner",
  name: "Maratonista",
  desc: "Juega 250 partidas",
  icon: "🏃",
  check: (data) => data.totalGames >= 250,
 },
 {
  id: "living_legend",
  name: "Leyenda Viviente",
  desc: "Juega 500 partidas",
  icon: "👑",
  check: (data) => data.totalGames >= 500,
 },
 {
  id: "collector",
  name: "Coleccionista",
  desc: "Desbloquea 10 logros diferentes",
  icon: "🏅",
  check: (data) => data.unlockedAchievements >= 10,
 },
 // Velocidad
 {
  id: "fast_3",
  name: "Fuego Rápido",
  desc: "Consigue 3 respuestas rápidas seguidas (<3s cada una)",
  icon: "🔥",
  check: (data) => data.bestFastStreak >= 3,
 },
 {
  id: "fast_10",
  name: "Velocista Experto",
  desc: "Consigue 10 respuestas rápidas seguidas (<3s cada una)",
  icon: "🚀",
  check: (data) => data.bestFastStreak >= 10,
 },
 // Victorias consecutivas
 {
  id: "unbeatable",
  name: "Imbatible",
  desc: "Gana 5 partidas consecutivas (≥80%)",
  icon: "🛡️",
  check: (data) => data.consecutiveWins >= 5,
 },
 // Estadísticas
 {
  id: "golden_average",
  name: "Promedio de Oro",
  desc: "Mantén un promedio general ≥90% en 5+ partidas",
  icon: "💹",
  check: (data) => data.avgPercentage >= 90 && data.totalGames >= 5,
 },
 {
  id: "thematic",
  name: "Temático",
  desc: "Juega 10 partidas con títulos diferentes",
  icon: "📚",
  check: (data) => data.uniqueTitles >= 10,
 },
 {
  id: "all_terrain",
  name: "Todoterreno",
  desc: "Juega 20 partidas con títulos diferentes",
  icon: "🌍",
  check: (data) => data.uniqueTitles >= 20,
 },
 // Locos / Divertidos
 {
  id: "toasted",
  name: "El Tostado",
  desc: "Quédate sin tiempo en al menos una pregunta",
  icon: "🍞",
  check: (data) => data.timeOutCount >= 1,
 },
 {
  id: "sleepyhead",
  name: "Dormilón",
  desc: "Quédate sin tiempo 3+ veces en una misma partida",
  icon: "😴",
  check: (data) => data.timeOutCount >= 3,
 },
 {
  id: "punished",
  name: "El Castigado",
  desc: "Quédate sin tiempo en TODAS las preguntas de una partida",
  icon: "🚷",
  check: (data) => data.allTimeOuts,
 },
 // NEGATIVOS
 {
  id: "field_day",
  name: "Día de Campo",
  desc: "No aciertes NI UNA respuesta en una partida (mín. 5 preguntas)",
  icon: "🌾",
  check: (data) => data.percentage === 0 && data.total >= 5,
 },
 {
  id: "butterfingers",
  name: "Manos de Mantequilla",
  desc: "Falla 5 preguntas seguidas en una partida",
  icon: "🧈",
  check: (data) => data.worstStreak >= 5,
 },
 {
  id: "worst_streak",
  name: "Peor Racha",
  desc: "Falla 10 preguntas seguidas en una partida",
  icon: "🚽",
  check: (data) => data.worstStreak >= 10,
 },
 {
  id: "elusive",
  name: "El Esquivo",
  desc: "Salta 5+ preguntas en una misma partida",
  icon: "🏃‍♂️‍➡️",
  check: (data) => data.totalSkips >= 5,
 },
 {
  id: "did_you_read",
  name: "¿Leíste las preguntas?",
  desc: "Obtén 0% en 2 partidas SEGUIDAS",
  icon: "🙈",
  check: (data) => data.zeroScoreStreak >= 2,
 },
 {
  id: "worst_player",
  name: "Peor Jugador del Mundo",
  desc: "Obtén 0% en 5 partidas diferentes",
  icon: "💀",
  check: (data) => data.zeroScoreGames >= 5,
 },
 {
  id: "speedrunner_fail",
  name: "Speedrunner (del fracaso)",
  desc: "Pierde una partida en menos de 30 segundos totales",
  icon: "🏁",
  check: (data) => !data.isVictory && data.totalTime < 30 && data.total >= 5,
 },
 {
  id: "cold_start",
  name: "Racha Helada",
  desc: "Falla las primeras 3 preguntas de una partida",
  icon: "❄️",
  check: (data) => data.coldStartFails >= 3,
 },
 {
  id: "resurrected",
  name: "El Resucitado",
  desc: "Remonta y gana después de ir 0/5",
  icon: "🧟‍♂️",
  check: (data) => data.isVictory && data.comeback,
 },
];

const SoundState = {
 _enabled: true,
 _supported: !!(window.AudioContext || window.webkitAudioContext),
 async init() {
  if (window.DB && window.DB.getSetting) {
   const val = await window.DB.getSetting("soundEnabled", "true");
   this._enabled = val !== "false";
  } else {
   this._enabled = localStorage.getItem("triviaSoundEnabled") !== "false";
  }
  this._supported = !!(window.AudioContext || window.webkitAudioContext);
  this.updateUI();
 },
 get enabled() {
  return this._enabled && this._supported;
 },
 async toggle() {
  this._enabled = !this._enabled;
  if (window.DB && window.DB.setSetting) {
   await window.DB.setSetting("soundEnabled", this._enabled);
  } else {
   localStorage.setItem("triviaSoundEnabled", this._enabled);
  }
  this.updateUI();
  return this._enabled;
 },
 updateUI() {
  if (!document.getElementById("soundToggleBtn")) return;
  const btn = document.getElementById("soundToggleBtn");
  if (!this._supported) {
   btn.classList.add("muted");
   btn.title = "Web Audio API no soportada";
   btn.textContent = "⚠️";
   return;
  }
  if (this._enabled) {
   btn.classList.remove("muted");
   btn.title = "Sonido activado";
   btn.textContent = "🔊";
  } else {
   btn.classList.add("muted");
   btn.title = "Sonido desactivado";
   btn.textContent = "🔇";
  }
 },
};

const SoundFX = {
 _ctx: null,
 _getCtx() {
  if (!this._ctx) {
   this._ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (this._ctx.state === "suspended") {
   this._ctx.resume();
  }
  return this._ctx;
 },
 _playTone(freq, duration, type = "sine", volume = 0.15) {
  try {
   const ctx = this._getCtx();
   const osc = ctx.createOscillator();
   const gain = ctx.createGain();
   const now = ctx.currentTime;
   osc.type = type;
   osc.frequency.setValueAtTime(freq, now);
   gain.gain.setValueAtTime(0, now);
   gain.gain.linearRampToValueAtTime(volume, now + 0.005);
   gain.gain.setValueAtTime(volume, now + duration - 0.01);
   gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
   osc.connect(gain);
   gain.connect(ctx.destination);
   osc.start(now);
   osc.stop(now + duration);
  } catch {
   // Silently fail
  }
 },
 correct() {
  if (!SoundState.enabled) return;
  this._playTone(523.25, 0.1, "sine", 0.12);
  setTimeout(() => this._playTone(659.25, 0.1, "sine", 0.12), 100);
  setTimeout(() => this._playTone(783.99, 0.15, "sine", 0.12), 200);
 },
 incorrect() {
  if (!SoundState.enabled) return;
  this._playTone(311.13, 0.15, "sawtooth", 0.08);
  setTimeout(() => this._playTone(233.08, 0.25, "sawtooth", 0.08), 150);
 },
 victory() {
  if (!SoundState.enabled) return;
  const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  notes.forEach((freq, i) => {
   setTimeout(() => this._playTone(freq, 0.2, "sine", 0.1), i * 120);
  });
 },
 typing() {
  if (!SoundState.enabled) return;
  this._playTone(800, 0.03, "sine", 0.03);
 },
 timerWarning() {
  if (!SoundState.enabled) return;
  this._playTone(440, 0.08, "square", 0.04);
 },
 levelUp() {
  if (!SoundState.enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
   setTimeout(() => this._playTone(freq, 0.15, "sine", 0.1), i * 100);
  });
 },
};

const StateManager = {
 currentQuestionIndex: 0,
 userScore: 0,
 totalQuestions: 0,
 quizData: [],
 isLocked: false,
 timerInterval: null,
 timeRemaining: TIME_LIMIT,
 lastQuestionsRaw: "",
 lastAnswersRaw: "",
 lastTitle: "",
  currentStreak: 0,
  bestStreak: 0,
  questionStartTime: 0,
  fastAnswerStreak: 0,
  bestFastStreak: 0,
  // Nuevas variables para achievements
  timeOutCount: 0,
  totalSkips: 0,
  worstStreak: 0,
  currentFailStreak: 0,
  totalTime: 0,
  consecutiveWins: 0,
  zeroScoreGames: 0,
  lastGamePercentage: 0,
  coldStartFails: 0,
  wasAtZero: false,
  zeroScoreStreak: 0,
  uniqueTitles: [],
  reset() {
   this.currentQuestionIndex = 0;
   this.userScore = 0;
   this.totalQuestions = 0;
   this.quizData = [];
   this.isLocked = false;
   this.clearTimer();
   this.timeRemaining = TIME_LIMIT;
   this.lastQuestionsRaw = "";
   this.lastAnswersRaw = "";
   this.lastTitle = "";
   this.currentStreak = 0;
   this.bestStreak = 0;
   this.questionStartTime = 0;
   this.fastAnswerStreak = 0;
   this.bestFastStreak = 0;
   // Resetear nuevas variables
   this.timeOutCount = 0;
   this.totalSkips = 0;
   this.worstStreak = 0;
   this.currentFailStreak = 0;
   this.totalTime = 0;
   this.consecutiveWins = 0;
   this.zeroScoreGames = 0;
   this.lastGamePercentage = 0;
   this.coldStartFails = 0;
   this.wasAtZero = false;
   this.zeroScoreStreak = 0;
   this.uniqueTitles = [];
   _currentGameErrors = [];
  },
 clearTimer() {
  if (this.timerInterval) {
   clearInterval(this.timerInterval);
   this.timerInterval = null;
  }
 },
};

const DOM = {
 startScreen: document.getElementById("startScreen"),
 gameScreen: document.getElementById("gameScreen"),
 resultScreen: document.getElementById("resultScreen"),
 titleInput: document.getElementById("titleInput"),
 questionsInput: document.getElementById("questionsInput"),
 answersInput: document.getElementById("answersInput"),
 errorContainer: document.getElementById("errorContainer"),
 startMissionBtn: document.getElementById("startMissionBtn"),
 chatContainer: document.getElementById("chatContainer"),
 scoreDisplay: document.getElementById("scoreDisplay"),
 progressDisplay: document.getElementById("progressDisplay"),
 progressBar: document.getElementById("progressBar"),
 resultIcon: document.getElementById("resultIcon"),
 resultTitle: document.getElementById("resultTitle"),
 resultScore: document.getElementById("resultScore"),
 resultMessage: document.getElementById("resultMessage"),
 restartBtn: document.getElementById("restartBtn"),
 suggestionsArea: document.getElementById("suggestionsArea"),
 timerDisplay: document.getElementById("timerDisplay"),
 timerBar: document.getElementById("timerBar"),
 historyList: document.getElementById("historyList"),
 clearHistoryBtn: document.getElementById("clearHistoryBtn"),
 streakDisplay: document.getElementById("streakDisplay"),
 levelDisplay: document.getElementById("levelDisplay"),
 chartContainer: document.getElementById("chartContainer"),
 historyChart: document.getElementById("historyChart"),
 inputModeSelector: document.getElementById("inputModeSelector"),
 dualInput: document.getElementById("dualInput"),
 unifiedInput: document.getElementById("unifiedInput"),
 pairsInput: document.getElementById("pairsInput"),
 fileInputMode: document.getElementById("fileInputMode"),
 unifiedTextarea: document.getElementById("unifiedTextarea"),
 unifiedPreview: document.getElementById("unifiedPreview"),
 unifiedCount: document.getElementById("unifiedCount"),
 pairsEditor: document.getElementById("pairsEditor"),
 addPairBtn: document.getElementById("addPairBtn"),
 fileInput: document.getElementById("fileInput"),
 filePreview: document.getElementById("filePreview"),
 fileCount: document.getElementById("fileCount"),
 titleInput2: document.getElementById("titleInput2"),
 titleInput3: document.getElementById("titleInput3"),
 titleInput4: document.getElementById("titleInput4"),
  // Login
  loginScreen: document.getElementById("loginScreen"),
  loginUsername: document.getElementById("loginUsername"),
  loginPassword: document.getElementById("loginPassword"),
  loginError: document.getElementById("loginError"),
  loginSuccess: document.getElementById("loginSuccess"),
  loginSubmitBtn: document.getElementById("loginSubmitBtn"),
  logoutBtn: document.getElementById("logoutBtn"),
  // Achievements chart
  achievementsChartContainer: document.getElementById("achievementsChartContainer"),
  achievementsChart: document.getElementById("achievementsChart"),
  // Dashboard badges
  badgeStreak: document.getElementById("badgeStreak"),
  badgeLevel: document.getElementById("badgeLevel"),
  badgeGames: document.getElementById("badgeGames"),
  badgeBestStreak: document.getElementById("badgeBestStreak"),
};

let isPaused = false;
let _currentUser = null;

// =============================================
// Auth Manager
// =============================================

const AuthManager = {
 get currentUser() {
  return _currentUser;
 },

 set currentUser(user) {
  _currentUser = user;
  const logoutBtn = document.getElementById("logoutBtn");
  if (user) {
   logoutBtn.classList.remove("hidden");
   logoutBtn.textContent = `✘ ${capitalizeFirstLetter(user.username)}`;
  } else {
   logoutBtn.classList.add("hidden");
  }
 },

 async checkSession() {
  if (window.DB && window.DB.checkSession) {
   const user = await window.DB.checkSession();
   this.currentUser = user;
   return user;
  }
  return null;
 },

 async login(username, password) {
  const result = await window.DB.login(username, password);
  this.currentUser = result.user;
  return result;
 },

 async register(username, password) {
  const result = await window.DB.register(username, password);
  this.currentUser = result.user;
  return result;
 },

 async logout() {
  await window.DB.logout();
  this.currentUser = null;
 },

 showLoginScreen() {
  DOM.loginScreen.classList.remove("hidden");
  DOM.startScreen.classList.add("hidden");
  DOM.gameScreen.classList.add("hidden");
  DOM.resultScreen.classList.add("hidden");
 },

 showApp() {
  DOM.loginScreen.classList.add("hidden");
  DOM.startScreen.classList.remove("hidden");
  DOM.gameScreen.classList.add("hidden");
  DOM.resultScreen.classList.add("hidden");
 },
};

// =============================================
// Utilidades
// =============================================

function capitalizeFirstLetter(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function parseItems(text) {
 return text
  .split(/[,;\n]+/)
  .map((item) => item.trim())
  .filter((item) => item.length > 0);
}

function normalizeText(text) {
 return text.toLowerCase().trim().replace(/\s+/g, " ");
}

function levenshteinDistance(a, b) {
 const matrix = [];
 for (let i = 0; i <= b.length; i++) {
  matrix[i] = [i];
 }
 for (let j = 0; j <= a.length; j++) {
  matrix[0][j] = j;
 }
 for (let i = 1; i <= b.length; i++) {
  for (let j = 1; j <= a.length; j++) {
   if (b.charAt(i - 1) === a.charAt(j - 1)) {
    matrix[i][j] = matrix[i - 1][j - 1];
   } else {
    matrix[i][j] = Math.min(
     matrix[i - 1][j - 1] + 1,
     matrix[i][j - 1] + 1,
     matrix[i - 1][j] + 1,
    );
   }
  }
 }
 return matrix[b.length][a.length];
}

function compareAnswers(userAnswer, correctAnswer) {
 const normalizedUser = normalizeText(userAnswer);
 const normalizedCorrect = normalizeText(correctAnswer);
 if (normalizedUser === normalizedCorrect) return true;
 const lenDiff = Math.abs(normalizedUser.length - normalizedCorrect.length);
 if (lenDiff > 3) return false;
 const maxLen = Math.max(normalizedUser.length, normalizedCorrect.length);
 if (maxLen < 4) return false;
 const distance = levenshteinDistance(normalizedUser, normalizedCorrect);
 const threshold = Math.max(1, Math.floor(maxLen * 0.2));
 return distance <= threshold;
}

function getRandomWrongAnswers(correctAnswer, allAnswers, count) {
 const normalizedCorrect = normalizeText(correctAnswer);
 const wrongPool = allAnswers.filter(
  (a) => normalizeText(a) !== normalizedCorrect,
 );
 const uniqueWrong = [];
 const seen = new Set();
 for (const answer of wrongPool) {
  const norm = normalizeText(answer);
  if (!seen.has(norm)) {
   seen.add(norm);
   uniqueWrong.push(answer);
  }
 }
 const shuffled = [...uniqueWrong].sort(() => Math.random() - 0.5);
 const selected = shuffled.slice(0, count);
 while (selected.length < count) {
  selected.push(`Opción ${String.fromCharCode(65 + selected.length)}`);
 }
 return selected;
}

function shuffleArray(array) {
 const shuffled = [...array];
 for (let i = shuffled.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
 }
 return shuffled;
}

function buildQuizData(questions, answers) {
 return questions.map((pregunta, index) => {
  const correctAnswer = answers[index];
  const wrongOptions = getRandomWrongAnswers(correctAnswer, answers, 2);
  const options = shuffleArray([correctAnswer, ...wrongOptions]);
  return {
   pregunta: pregunta,
   respuesta: correctAnswer,
   opciones: options,
  };
 });
}

// =============================================
// Manejo de modos de entrada
// =============================================

function switchInputMode(mode) {
 DOM.dualInput.classList.add("hidden");
 DOM.unifiedInput.classList.add("hidden");
 DOM.pairsInput.classList.add("hidden");
 DOM.fileInputMode.classList.add("hidden");
 switch (mode) {
  case "dual": DOM.dualInput.classList.remove("hidden"); break;
  case "unified": DOM.unifiedInput.classList.remove("hidden"); break;
  case "pairs": DOM.pairsInput.classList.remove("hidden"); break;
  case "file": DOM.fileInputMode.classList.remove("hidden"); break;
 }
}

function parseUnifiedInput(text) {
 const lines = text.split("\n").filter((line) => line.trim());
 const questions = [];
 const answers = [];
 for (const line of lines) {
  let parts = null;
  const separators = [",", "\t", ":", "|", ";"];
  for (const sep of separators) {
   const idx = line.indexOf(sep);
   if (idx > 0) {
    parts = [line.slice(0, idx).trim(), line.slice(idx + sep.length).trim()];
    break;
   }
  }
  if (parts && parts[0] && parts[1]) {
   questions.push(parts[0]);
   answers.push(parts[1]);
  }
 }
 return { questions, answers };
}

function getPairsData() {
 const rows = document.querySelectorAll(".pair-row");
 const questions = [];
 const answers = [];
 rows.forEach((row) => {
  const q = row.querySelector(".pair-question").value.trim();
  const a = row.querySelector(".pair-answer").value.trim();
  if (q && a) { questions.push(q); answers.push(a); }
 });
 return { questions, answers };
}

function getActiveTitle() {
 const mode = DOM.inputModeSelector.value;
 switch (mode) {
  case "dual": return DOM.titleInput.value.trim();
  case "unified": return DOM.titleInput2.value.trim();
  case "pairs": return DOM.titleInput3.value.trim();
  case "file": return DOM.titleInput4.value.trim();
  default: return "";
 }
}

function getActiveQuestionsAndAnswers() {
 const mode = DOM.inputModeSelector.value;
 switch (mode) {
  case "dual": {
   return { questions: parseItems(DOM.questionsInput.value), answers: parseItems(DOM.answersInput.value) };
  }
  case "unified": return parseUnifiedInput(DOM.unifiedTextarea.value);
  case "pairs": return getPairsData();
  case "file": return window._fileData || { questions: [], answers: [] };
  default: return { questions: [], answers: [] };
 }
}

// =============================================
// UI helpers
// =============================================

function showError(message) {
 DOM.errorContainer.textContent = message;
}

function clearError() {
 DOM.errorContainer.textContent = "";
}

function showScreen(screenId) {
 DOM.startScreen.classList.add("hidden");
 DOM.gameScreen.classList.add("hidden");
 DOM.resultScreen.classList.add("hidden");
 if (screenId === "start") DOM.startScreen.classList.remove("hidden");
 if (screenId === "game") DOM.gameScreen.classList.remove("hidden");
 if (screenId === "result") DOM.resultScreen.classList.remove("hidden");
}

function addMessageToChat(type, author, text) {
 const messageDiv = document.createElement("div");
 messageDiv.className = `message ${type}`;
 const authorSpan = document.createElement("span");
 authorSpan.className = "author";
 authorSpan.textContent = author;
 const textP = document.createElement("p");
 textP.className = "text";
 textP.textContent = text;
 messageDiv.appendChild(authorSpan);
 messageDiv.appendChild(textP);
 DOM.chatContainer.appendChild(messageDiv);
 DOM.chatContainer.scrollTop = DOM.chatContainer.scrollHeight;
}

function addTypingIndicator() {
 const indicator = document.createElement("div");
 indicator.className = "typing-indicator";
 indicator.id = "typingIndicator";
 for (let i = 0; i < 3; i++) {
  const dot = document.createElement("span");
  indicator.appendChild(dot);
 }
 DOM.chatContainer.appendChild(indicator);
 DOM.chatContainer.scrollTop = DOM.chatContainer.scrollHeight;
}

function removeTypingIndicator() {
 const indicator = document.getElementById("typingIndicator");
 if (indicator) indicator.remove();
}

function renderSuggestionButtons(options) {
 DOM.suggestionsArea.innerHTML = "";
 options.forEach((option) => {
  const button = document.createElement("button");
  button.className = "suggestion-btn";
  button.textContent = option;
  button.setAttribute("tabindex", "0");
  button.addEventListener("click", function onClick() { handleUserAnswer(option); });
  DOM.suggestionsArea.appendChild(button);
 });
 const firstBtn = DOM.suggestionsArea.querySelector(".suggestion-btn");
 if (firstBtn) firstBtn.focus();
 const buttons = DOM.suggestionsArea.querySelectorAll(".suggestion-btn");
 buttons.forEach((btn, index) => {
  btn.addEventListener("keydown", (e) => {
   if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    e.preventDefault();
    const next = buttons[index + 1];
    if (next) next.focus();
   } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    e.preventDefault();
    const prev = buttons[index - 1];
    if (prev) prev.focus();
   } else if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    btn.click();
   }
  });
 });
}

function clearSuggestionButtons() {
 DOM.suggestionsArea.innerHTML = "";
}

function launchConfetti(count = 60) {
 const container = document.getElementById("confettiContainer");
 const colors = ["#3b82f6","#8b5cf6","#16a34a","#ca8a04","#dc2626","#f59e0b","#ec4899"];
 const fragment = document.createDocumentFragment();
 for (let i = 0; i < count; i++) {
  const piece = document.createElement("div");
  piece.className = "confetti-piece";
  const color = colors[Math.floor(Math.random() * colors.length)];
  const size = Math.random() * 8 + 6;
  const left = Math.random() * 100;
  const duration = Math.random() * 2 + 1.5;
  const delay = Math.random() * 0.8;
  const shape = Math.random() > 0.5 ? "50%" : "2px";
  piece.style.cssText = `left:${left}%;width:${size}px;height:${size}px;background:${color};border-radius:${shape};animation-duration:${duration}s;animation-delay:${delay}s;will-change:transform,opacity;transform:translateZ(0);`;
  fragment.appendChild(piece);
  setTimeout(() => piece.remove(), (duration + delay) * 1000 + 100);
 }
 container.appendChild(fragment);
}

function triggerScorePop() {
 DOM.scoreDisplay.classList.remove("score-pop");
 void DOM.scoreDisplay.offsetWidth;
 DOM.scoreDisplay.classList.add("score-pop");
}

function updateTimerDisplay() {
 const pct = (StateManager.timeRemaining / TIME_LIMIT) * 100;
 DOM.timerBar.style.width = `${pct}%`;
 DOM.timerDisplay.textContent = `⏱️ ${StateManager.timeRemaining}s`;
 DOM.timerDisplay.classList.remove("warning", "danger");
 DOM.timerBar.classList.remove("warning", "danger");
 if (StateManager.timeRemaining <= 3) {
  DOM.timerDisplay.classList.add("danger");
  DOM.timerBar.classList.add("danger");
  SoundFX.timerWarning();
 } else if (StateManager.timeRemaining <= 7) {
  DOM.timerDisplay.classList.add("warning");
  DOM.timerBar.classList.add("warning");
 }
 const ratio = StateManager.timeRemaining / TIME_LIMIT;
 const hue = Math.round(ratio * 120);
 DOM.timerBar.style.background = `linear-gradient(90deg, hsl(${hue}, 80%, 45%), hsl(${Math.max(0, hue - 20)}, 80%, 50%))`;
}

function startTimer() {
 StateManager.clearTimer();
 StateManager.timeRemaining = TIME_LIMIT;
 updateTimerDisplay();
 StateManager.timerInterval = setInterval(() => {
  StateManager.timeRemaining--;
  updateTimerDisplay();
  if (StateManager.timeRemaining <= 0) {
   StateManager.clearTimer();
   handleTimeOut();
  }
 }, 1000);
}

function togglePause() {
 if (StateManager.isLocked) return;
 isPaused = !isPaused;
 const pauseBtn = document.getElementById("pauseBtn");
 if (isPaused) {
  StateManager.clearTimer();
  pauseBtn.classList.add("paused");
  pauseBtn.textContent = "▶️";
  addMessageToChat("system","⏸️ PAUSA","Juego pausado. Presiona P o haz clic para reanudar.");
  clearSuggestionButtons();
  document.getElementById("skipBtn").classList.add("hidden");
 } else {
  pauseBtn.classList.remove("paused");
  pauseBtn.textContent = "⏸️";
  addMessageToChat("system","▶️ REANUDAR","¡Continuamos!");
  setTimeout(() => showCurrentQuestion(), 500);
 }
}

function handleTimeOut() {
 if (StateManager.isLocked) return;
 StateManager.isLocked = true;
 clearSuggestionButtons();
 const current = StateManager.quizData[StateManager.currentQuestionIndex];
 // Registrar error
 _currentGameErrors.push({
  question: current.pregunta,
  correctAnswer: current.respuesta,
  userAnswer: "⏰ Tiempo",
  gameTitle: StateManager.lastTitle,
  wasTimeout: true,
  wasSkip: false,
 });
 addMessageToChat("system","⏰ TIEMPO","¡Se acabó el tiempo!");
 addMessageToChat("incorrect","❌ INCORRECTO",`La respuesta correcta era: ${current.respuesta}`);
 SoundFX.incorrect();
 StateManager.currentStreak = 0;
 StateManager.fastAnswerStreak = 0;
 // Tracking para achievements
 StateManager.timeOutCount++;
 StateManager.currentFailStreak++;
 if (StateManager.currentFailStreak > StateManager.worstStreak) {
  StateManager.worstStreak = StateManager.currentFailStreak;
 }
 StateManager.totalTime += TIME_LIMIT;
 StateManager.coldStartFails++;
 StateManager.currentQuestionIndex++;
 updateStats();
 setTimeout(() => { StateManager.isLocked = false; showCurrentQuestion(); }, 1000);
}

function updateStreakAndLevel() {
 const level = getLevel(StateManager.currentStreak);
 DOM.streakDisplay.textContent = `🔥 ${StateManager.currentStreak}`;
 DOM.levelDisplay.innerHTML = `${level.icon} ${level.name}`;
}

function updateStats() {
 DOM.scoreDisplay.textContent = `🎯 ${StateManager.userScore}`;
 DOM.progressDisplay.textContent = `📄 ${StateManager.currentQuestionIndex} / ${StateManager.totalQuestions}`;
 const progress = StateManager.totalQuestions > 0 ? (StateManager.currentQuestionIndex / StateManager.totalQuestions) * 100 : 0;
 DOM.progressBar.style.width = `${progress}%`;
 updateStreakAndLevel();
}

function showCurrentQuestion() {
 if (StateManager.currentQuestionIndex >= StateManager.totalQuestions) { endGame(); return; }
 const current = StateManager.quizData[StateManager.currentQuestionIndex];
 const questionNumber = StateManager.currentQuestionIndex + 1;
 addMessageToChat("question", `PREGUNTA ${questionNumber}`, current.pregunta);
 renderSuggestionButtons(current.opciones);
 document.getElementById("skipBtn").classList.remove("hidden");
 updateStats();
 StateManager.questionStartTime = Date.now();
 startTimer();
}

function handleSkip() {
 if (StateManager.isLocked || isPaused) return;
 StateManager.clearTimer();
 StateManager.isLocked = true;
 clearSuggestionButtons();
 document.getElementById("skipBtn").classList.add("hidden");
 const current = StateManager.quizData[StateManager.currentQuestionIndex];
 // Registrar error
 _currentGameErrors.push({
  question: current.pregunta,
  correctAnswer: current.respuesta,
  userAnswer: "⏭️ Saltado",
  gameTitle: StateManager.lastTitle,
  wasTimeout: false,
  wasSkip: true,
 });
 addMessageToChat("system","⏭️ SALTADO",`Pregunta saltada. La respuesta era: ${current.respuesta}`);
 StateManager.currentStreak = 0;
 StateManager.fastAnswerStreak = 0;
 // Tracking para achievements
 StateManager.totalSkips++;
 StateManager.currentFailStreak++;
 if (StateManager.currentFailStreak > StateManager.worstStreak) {
  StateManager.worstStreak = StateManager.currentFailStreak;
 }
 StateManager.coldStartFails++;
 StateManager.currentQuestionIndex++;
 updateStats();
 setTimeout(() => { StateManager.isLocked = false; showCurrentQuestion(); }, 800);
}

function handleUserAnswer(userAnswerText) {
 if (StateManager.isLocked) return;
 if (!userAnswerText || !userAnswerText.trim()) return;
 StateManager.clearTimer();
 StateManager.isLocked = true;
 clearSuggestionButtons();
 document.getElementById("skipBtn").classList.add("hidden");
 const answerText = userAnswerText.trim();
 addMessageToChat("user","TÚ", answerText);
 const current = StateManager.quizData[StateManager.currentQuestionIndex];
 const isCorrect = compareAnswers(answerText, current.respuesta);
 addTypingIndicator();
 setTimeout(() => {
  const elapsed = StateManager.questionStartTime > 0 ? (Date.now() - StateManager.questionStartTime) / 1000 : 999;
  const isFast = elapsed < 3;
  removeTypingIndicator();
  if (isCorrect) {
   StateManager.userScore++;
   StateManager.currentStreak++;
   // Resetear racha de fallos al acertar
   StateManager.currentFailStreak = 0;
   if (StateManager.currentStreak > StateManager.bestStreak) { StateManager.bestStreak = StateManager.currentStreak; }
   const level = getLevel(StateManager.currentStreak);
   addMessageToChat("correct","✅ CORRECTO","¡Respuesta acertada! +1 punto.");
   SoundFX.correct();
   if (isFast) {
    StateManager.fastAnswerStreak++;
    if (StateManager.fastAnswerStreak > StateManager.bestFastStreak) { StateManager.bestFastStreak = StateManager.fastAnswerStreak; }
    addMessageToChat("system","⚡ RÁPIDO",`¡Respondiste en ${elapsed.toFixed(1)}s! (Racha rápida: ${StateManager.fastAnswerStreak})`);
   } else {
    StateManager.fastAnswerStreak = 0;
   }
   if (StateManager.currentStreak >= 3) {
    const prevLevel = getLevel(StateManager.currentStreak - 1);
    if (level.name !== prevLevel.name) {
     SoundFX.levelUp();
     addMessageToChat("system","⬆️ SUBIDA DE NIVEL",`¡Has alcanzado el nivel ${level.icon} ${level.name}!`);
    } else {
     addMessageToChat("system","🔥 RACHA",`¡Llevas ${StateManager.currentStreak} aciertos consecutivos! (${level.icon} ${level.name})`);
    }
   }
   triggerScorePop();
   launchConfetti(12);
  } else {
   StateManager.currentStreak = 0;
   StateManager.fastAnswerStreak = 0;
   // Registrar error
   _currentGameErrors.push({
    question: current.pregunta,
    correctAnswer: current.respuesta,
    userAnswer: answerText,
    gameTitle: StateManager.lastTitle,
    wasTimeout: false,
    wasSkip: false,
   });
   // Tracking para achievements
   StateManager.currentFailStreak++;
   if (StateManager.currentFailStreak > StateManager.worstStreak) {
    StateManager.worstStreak = StateManager.currentFailStreak;
   }
   StateManager.totalTime += elapsed;
   addMessageToChat("incorrect","❌ INCORRECTO",`La respuesta correcta era: ${current.respuesta}`);
   SoundFX.incorrect();
  }
  StateManager.currentQuestionIndex++;
  updateStats();
  setTimeout(() => { StateManager.isLocked = false; showCurrentQuestion(); }, 600);
 }, 800);
}

// =============================================
// Dashboard Badges
// =============================================

async function updateDashboardBadges() {
  // Actualizar badges del dashboard con datos del jugador
  const level = getLevel(StateManager.currentStreak || 0);
  if (DOM.badgeStreak) DOM.badgeStreak.textContent = ` ${StateManager.currentStreak || 0}`;
  
  // Actualizar badge de nivel manteniendo el icono como elemento hermano separado
  if (DOM.badgeLevel) {
    DOM.badgeLevel.textContent = level.name;
    // Actualizar el <i class="progress-icon"> hermano dentro del badge-level
    const badgeLevelItem = document.querySelector('.badge-item.badge-level');
    if (badgeLevelItem) {
      // Extraer las clases del icono desde level.icon HTML
      const temp = document.createElement('div');
      temp.innerHTML = level.icon;
      const newIcon = temp.querySelector('i');
      if (newIcon) {
        let iconEl = badgeLevelItem.querySelector('.progress-icon');
        if (iconEl) {
          iconEl.className = newIcon.className;
        } else {
          // Si no existe el icono, crearlo
          iconEl = document.createElement('i');
          iconEl.className = newIcon.className;
          badgeLevelItem.appendChild(iconEl);
        }
      }
    }
  }

  // Obtener partidas totales y mejor racha desde el historial
  try {
    const history = await getHistory();
    const totalGames = history.length;
    const bestStreak = Math.max(...history.map(e => e.bestStreak || 0), StateManager.bestStreak || 0);
    if (DOM.badgeGames) DOM.badgeGames.textContent = `${totalGames}`;
    if (DOM.badgeBestStreak) DOM.badgeBestStreak.textContent = `${bestStreak}`;
  } catch {
    if (DOM.badgeGames) DOM.badgeGames.textContent = `0`;
    if (DOM.badgeBestStreak) DOM.badgeBestStreak.textContent = `0`;
  }
}

// =============================================
// Historial
// =============================================

async function getHistory() {
 if (window.DB && window.DB.getHistory) {
  try { return await window.DB.getHistory(); } catch {}
 }
 try { return JSON.parse(localStorage.getItem("triviaHistory") || "[]"); } catch { return []; }
}

async function saveHistoryEntry(entry) {
 if (window.DB && window.DB.saveHistoryEntry) {
  try { await window.DB.saveHistoryEntry(entry); await renderHistory(); return; } catch {}
 }
 const history = JSON.parse(localStorage.getItem("triviaHistory") || "[]");
 history.unshift(entry);
 if (history.length > 20) history.pop();
 localStorage.setItem("triviaHistory", JSON.stringify(history));
 await renderHistory();
}

async function deleteHistoryEntry(id) {
 if (window.DB && window.DB.deleteHistoryEntry) {
  try { await window.DB.deleteHistoryEntry(id); await renderHistory(); return; } catch {}
 }
 const history = JSON.parse(localStorage.getItem("triviaHistory") || "[]");
 const idx = history.findIndex(e => e.id === id);
 if (idx !== -1) history.splice(idx, 1);
 localStorage.setItem("triviaHistory", JSON.stringify(history));
 await renderHistory();
}

function retryHistoryEntry(entry) {
 DOM.inputModeSelector.value = "dual";
 switchInputMode("dual");
 if (entry.title) DOM.titleInput.value = entry.title;
 DOM.questionsInput.value = entry.questionsRaw || "";
 DOM.answersInput.value = entry.answersRaw || "";
 DOM.startScreen.scrollIntoView({ behavior: "smooth" });
 DOM.questionsInput.focus();
}

async function renderHistory() {
 const history = await getHistory();
 DOM.historyList.innerHTML = "";
 if (history.length === 0) { await window.renderHistoryChart(); return; }
 history.forEach((entry, index) => {
  const item = document.createElement("div"); item.className = "history-item";
  const info = document.createElement("div"); info.className = "history-info";
  const titleSpan = document.createElement("span"); titleSpan.className = "history-title-label"; titleSpan.textContent = entry.title || "Sin título";
  const dateSpan = document.createElement("span"); dateSpan.className = "history-date"; dateSpan.textContent = entry.date;
  const scoreSpan = document.createElement("span"); scoreSpan.className = `history-score ${entry.isVictory ? "good" : "bad"}`; scoreSpan.textContent = `${entry.score}/${entry.total} (${entry.percentage}%)`;
  info.appendChild(titleSpan); info.appendChild(dateSpan); info.appendChild(scoreSpan);
  const actions = document.createElement("div"); actions.className = "history-actions";
  const retryBtn = document.createElement("button"); retryBtn.className = "history-retry-btn"; retryBtn.textContent = "↻"; retryBtn.title = "Reintentar";
  retryBtn.addEventListener("click", (e) => { e.stopPropagation(); retryHistoryEntry(entry); });
  const deleteBtn = document.createElement("button"); deleteBtn.className = "history-delete-btn"; deleteBtn.textContent = "✕"; deleteBtn.title = "Eliminar";
  deleteBtn.addEventListener("click", (e) => { e.stopPropagation(); deleteHistoryEntry(entry.id || index); });
  actions.appendChild(retryBtn); actions.appendChild(deleteBtn);
  item.appendChild(info); item.appendChild(actions);
  DOM.historyList.appendChild(item);
 });
 await window.renderHistoryChart();
}

// =============================================
// Logros
// =============================================

async function getAchievements() {
 if (window.DB && window.DB.getAchievements) { try { return await window.DB.getAchievements(); } catch {} }
 try { return JSON.parse(localStorage.getItem("triviaAchievements") || "[]"); } catch { return []; }
}

async function saveAchievement(id) {
 if (window.DB && window.DB.saveAchievement) { try { return await window.DB.saveAchievement(id); } catch {} }
 // Fallback localStorage
 let a = JSON.parse(localStorage.getItem("triviaAchievements") || "[]");
 const now = new Date().toLocaleDateString("es-ES", {
  day: "2-digit", month: "2-digit", year: "numeric",
  hour: "2-digit", minute: "2-digit", second: "2-digit"
 });
 // Si es formato antiguo (strings), convertir
 const currentIds = a.map(x => typeof x === "string" ? x : x.id);
 if (!currentIds.includes(id)) {
  if (a.length > 0 && typeof a[0] === "string") {
   a = a.map(oldId => ({ id: oldId, unlockedAt: now }));
   a.push({ id, unlockedAt: now });
  } else {
   a.push({ id, unlockedAt: now });
  }
  localStorage.setItem("triviaAchievements", JSON.stringify(a));
  return true;
 }
 return false;
}

async function checkAchievements(gameData) {
 let totalGames, bestStreak;
 if (window.DB && window.DB.getTotalGames) {
  try {
   totalGames = await window.DB.getTotalGames();
   bestStreak = Math.max(await window.DB.getMaxStreak(), StateManager.bestStreak || 0);
  } catch {
   const h = await getHistory();
   totalGames = h.length;
   bestStreak = Math.max(...h.map(e => e.bestStreak || 0), StateManager.bestStreak || 0);
  }
 } else {
  const h = await getHistory();
  totalGames = h.length;
  bestStreak = Math.max(...h.map(e => e.bestStreak || 0), StateManager.bestStreak || 0);
 }
 // Calcular logros desbloqueados actualmente
 const unlocked = await getAchievements();
 const unlockedCount = unlocked.length;
 // Calcular promedio general histórico
 const h = await getHistory();
 const totalScoreSum = h.reduce((sum, e) => sum + (e.score || 0), 0);
 const totalQuestionsSum = h.reduce((sum, e) => sum + (e.total || 0), 0);
 const avgPercentage = totalQuestionsSum > 0 ? Math.round((totalScoreSum / totalQuestionsSum) * 100) : 0;
 const data = {
  ...gameData,
  totalGames,
  bestStreak,
  bestFastStreak: gameData.bestFastStreak || 0,
  unlockedAchievements: unlockedCount,
  avgPercentage,
 };
 let newAchievements = [];
 for (const ach of ACHIEVEMENTS) {
  if (ach.check(data)) {
   const isNew = await saveAchievement(ach.id);
   if (isNew) newAchievements.push(ach);
  }
 }
 return newAchievements;
}

async function renderAchievements() {
 const unlocked = await getAchievements();
 const section = document.getElementById("achievementsSection");
 const list = document.getElementById("achievementsList");
 if (unlocked.length === 0) { section.classList.add("hidden"); return; }
 section.classList.remove("hidden");
 list.innerHTML = "";
 // unlocked es un array de objetos {id, unlockedAt} o strings (formato antiguo)
 const unlockedIds = unlocked.map(a => typeof a === "string" ? a : a.id);
 for (const ach of ACHIEVEMENTS) {
  const badge = document.createElement("span");
  badge.className = `achievement-badge ${unlockedIds.includes(ach.id) ? "" : "locked"}`;
  badge.innerHTML = `${unlockedIds.includes(ach.id) ? ach.icon : "🔒"} ${ach.name}`;
  badge.title = ach.desc;
  list.appendChild(badge);
 }
 // También renderizar el gráfico de logros desde charts.js
 await window.renderAchievementsChart();
}

// =============================================
// Fin del juego
// =============================================

async function endGame() {
 const total = StateManager.totalQuestions;
 const score = StateManager.userScore;
 const percentage = total > 0 ? (score / total) * 100 : 0;
 const isVictory = percentage >= 80;
 const bestLevel = getLevel(StateManager.bestStreak);
 clearSuggestionButtons();
 document.getElementById("skipBtn").classList.add("hidden");
 addMessageToChat("system","SISTEMA","Trivia completada. Calculando resultados...");
 const now = new Date();
 const dateStr = now.toLocaleDateString("es-ES", { day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit" });
 await saveHistoryEntry({
  date: dateStr, title: StateManager.lastTitle, score, total,
  percentage: Math.round(percentage), isVictory, bestStreak: StateManager.bestStreak,
  questionsRaw: StateManager.lastQuestionsRaw, answersRaw: StateManager.lastAnswersRaw,
 });
 setTimeout(async () => {
  showScreen("result");
  DOM.resultIcon.textContent = isVictory ? "🏆" : "🔧";
  DOM.resultTitle.textContent = isVictory ? "¡Victoria!" : "Necesitas mejorar";
  DOM.resultTitle.className = `result-title ${isVictory ? "victory" : "defeat"}`;
  DOM.resultScore.textContent = `${score} / ${total} — ${Math.round(percentage)}%`;
  let msg = isVictory ? "¡Tu resultado es increíble! Has demostrado un conocimiento sólido y preciso." : "Tu resultado no es el esperado. Revisa tus conocimientos y vuelve a intentarlo.";
  if (StateManager.bestStreak >= 3) msg += `\nMejor racha: ${StateManager.bestStreak} aciertos consecutivos (${bestLevel.name}).`;
  DOM.resultMessage.textContent = msg;
  // Recolectar datos para achievements
  const isZeroScore = percentage === 0;
  if (isZeroScore && StateManager.lastGamePercentage === 0) {
   StateManager.zeroScoreStreak++;
  } else if (isZeroScore) {
   StateManager.zeroScoreStreak = 1;
  } else {
   StateManager.zeroScoreStreak = 0;
  }
  StateManager.lastGamePercentage = Math.round(percentage);
  if (isZeroScore) {
   StateManager.zeroScoreGames = (StateManager.zeroScoreGames || 0) + 1;
  }
  // Trackear victorias consecutivas
  if (isVictory) {
   StateManager.consecutiveWins++;
  } else {
   StateManager.consecutiveWins = 0;
  }
  // Trackear títulos únicos
  if (StateManager.lastTitle && !StateManager.uniqueTitles.includes(StateManager.lastTitle)) {
   StateManager.uniqueTitles.push(StateManager.lastTitle);
  }
  // Detectar remontada (estuvo en 0 y ganó)
  const wasAtZero = StateManager.wasAtZero;
  const comeback = wasAtZero && score > 0 && isVictory;
  // allTimeOuts: si todas las preguntas se fueron por tiempo
  const allTimeOuts = StateManager.totalQuestions > 0 && StateManager.timeOutCount === StateManager.totalQuestions;
  
  const gameData = {
   isVictory,
   percentage: Math.round(percentage),
   total,
   score,
   bestFastStreak: StateManager.bestFastStreak,
   timeOutCount: StateManager.timeOutCount,
   totalSkips: StateManager.totalSkips,
   worstStreak: StateManager.worstStreak,
   totalTime: Math.round(StateManager.totalTime),
   coldStartFails: StateManager.coldStartFails,
   allTimeOuts,
   comeback,
   consecutiveWins: StateManager.consecutiveWins,
   zeroScoreStreak: StateManager.zeroScoreStreak,
   zeroScoreGames: StateManager.zeroScoreGames,
   uniqueTitles: StateManager.uniqueTitles.length,
  };
  const newAchievements = await checkAchievements(gameData);
  const achContainer = document.getElementById("resultAchievements");
  if (newAchievements.length > 0) {
   achContainer.classList.remove("hidden");
   achContainer.innerHTML = "<h3>🏅 Nuevos logros desbloqueados:</h3>";
   newAchievements.forEach((ach) => {
    const badge = document.createElement("span"); badge.className = "achievement-badge";
    badge.innerHTML = `${ach.icon} ${ach.name}`; badge.title = ach.desc;
    achContainer.appendChild(badge);
   });
  } else { achContainer.classList.add("hidden"); }
  // Guardar errores de esta partida
  if (_currentGameErrors.length > 0 && window.DB && window.DB.saveWrongAnswers) {
   try {
    await window.DB.saveWrongAnswers(_currentGameErrors);
   } catch (e) {
    console.warn("Error al guardar respuestas incorrectas:", e);
   }
  }
  await renderAchievements();
  if (isVictory) { SoundFX.victory(); setTimeout(() => launchConfetti(100), 300); }
 }, 500);
}

// =============================================
// Errores frecuentes
// =============================================

async function renderWrongAnswers() {
 const container = document.getElementById("wrongAnswersSection");
 const list = document.getElementById("wrongAnswersList");
 const practiceBtn = document.getElementById("practiceWrongBtn");
 if (!container || !list) return;

 // Obtener el conteo primero para decidir si mostrar la sección
 let countData;
 if (window.DB && window.DB.getWrongAnswersCount) {
  try { countData = await window.DB.getWrongAnswersCount(); } catch { countData = { total: 0, distinctQuestions: 0 }; }
 } else { countData = { total: 0, distinctQuestions: 0 }; }

 if (countData.total === 0) {
  container.classList.add("hidden");
  return;
 }
 container.classList.remove("hidden");

 // Mostrar resumen
 document.getElementById("wrongAnswersCount").textContent = `${countData.distinctQuestions} preguntas (${countData.total} errores)`;

 // Obtener top preguntas falladas
 let top;
 if (window.DB && window.DB.getTopWrongAnswers) {
  try { top = await window.DB.getTopWrongAnswers(10); } catch { top = []; }
 } else { top = []; }

 list.innerHTML = "";
 if (!top || top.length === 0) {
  list.innerHTML = '<div class="wrong-empty">Cargando...</div>';
  return;
 }

 top.forEach((item, index) => {
  const div = document.createElement("div");
  div.className = "wrong-item";
  const rank = document.createElement("span");
  rank.className = "wrong-rank";
  rank.textContent = `#${index + 1}`;
  const info = document.createElement("div");
  info.className = "wrong-info";
  const question = document.createElement("span");
  question.className = "wrong-question";
  question.textContent = item.question;
  const detail = document.createElement("span");
  detail.className = "wrong-detail";
  detail.textContent = `Fallada ${item.failCount} vez/veces · Respuesta: ${item.correctAnswer}`;
  info.appendChild(question);
  info.appendChild(detail);
  div.appendChild(rank);
  div.appendChild(info);
  list.appendChild(div);
 });

 // Configurar botón de practicar
 practiceBtn.onclick = async function() {
  if (!top || top.length === 0) return;
  // Cargar preguntas en modo dual
  DOM.inputModeSelector.value = "dual";
  switchInputMode("dual");
  DOM.titleInput.value = "📚 Repaso de errores frecuentes";
  DOM.questionsInput.value = top.map(t => t.question).join(", ");
  DOM.answersInput.value = top.map(t => t.correctAnswer).join(", ");
  updatePreviewBtn();
  showError(`✅ Cargadas ${top.length} preguntas para repasar. ¡A practicar!`);
  DOM.startScreen.scrollIntoView({ behavior: "smooth" });
 };
}

// =============================================
// Inicio del juego
// =============================================

function startNewGame(questionsList, answersList, title) {
 StateManager.reset();
 isPaused = false;
 const pauseBtn = document.getElementById("pauseBtn");
 if (pauseBtn) { pauseBtn.classList.remove("paused"); pauseBtn.textContent = "⏸️"; }
 document.getElementById("skipBtn").classList.add("hidden");
 StateManager.lastTitle = title || "";
 StateManager.lastQuestionsRaw = questionsList.join(", ");
 StateManager.lastAnswersRaw = answersList.join(", ");
 StateManager.quizData = buildQuizData(questionsList, answersList);
 StateManager.totalQuestions = StateManager.quizData.length;
 DOM.chatContainer.innerHTML = "";
 clearSuggestionButtons();
 addMessageToChat("system","SISTEMA","🎮 Trivia iniciada. Elige una opción para responder.");
 showScreen("game");
 updateStats();
 setTimeout(() => showCurrentQuestion(), 400);
}

function initGame() {
 clearError();
 if (!DOM.resultScreen.classList.contains("hidden")) showScreen("start");
 const mode = DOM.inputModeSelector.value;
 const { questions, answers } = getActiveQuestionsAndAnswers();
 const title = getActiveTitle();
 if (questions.length === 0 || answers.length === 0) { showError("Debes ingresar al menos una pregunta y su respuesta."); return; }
 if (questions.length !== answers.length) { showError(`Las cantidades no coinciden. Preguntas: ${questions.length}, Respuestas: ${answers.length}.`); return; }
 if (questions.length > 100) { showError(`Máximo 100 preguntas permitidas. Tienes ${questions.length}.`); return; }
 if (StateManager.quizData.length > 0 && !DOM.gameScreen.classList.contains("hidden")) {
  Swal.fire({ title:"¿Nueva misión?", text:"Hay una partida en curso. ¿Quieres empezar una nueva?", icon:"question", showCancelButton:true, confirmButtonColor:"#3b82f6", cancelButtonColor:"#6b7280", confirmButtonText:"Sí, empezar", cancelButtonText:"Cancelar", reverseButtons:true })
   .then((r) => { if (r.isConfirmed) startNewGame(questions, answers, title); });
  return;
 }
 startNewGame(questions, answers, title);
}

// =============================================
// Reset de inputs de configuración
// =============================================

function resetAllInputs() {
  // Limpiar todos los títulos
  DOM.titleInput.value = "";
  DOM.titleInput2.value = "";
  DOM.titleInput3.value = "";
  DOM.titleInput4.value = "";

  // Limpiar campos del modo dual (clásico)
  DOM.questionsInput.value = "";
  DOM.answersInput.value = "";

  // Limpiar campo unificado
  DOM.unifiedTextarea.value = "";
  DOM.unifiedPreview.classList.add("hidden");
  DOM.unifiedCount.textContent = "0";

  // Limpiar editor visual por pares (dejar solo una fila vacía)
  DOM.pairsEditor.innerHTML = `
    <div class="pair-row">
      <input type="text" class="pair-question" placeholder="Pregunta" />
      <input type="text" class="pair-answer" placeholder="Respuesta" />
      <button class="pair-remove" aria-label="Eliminar par">✕</button>
    </div>`;
  // Re-asignar eventos a la fila inicial
  DOM.pairsEditor.querySelector(".pair-remove").addEventListener("click", function () {
    this.closest(".pair-row").remove();
    updatePreviewBtn();
  });
  DOM.pairsEditor.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", updatePreviewBtn);
  });

  // Limpiar carga de archivo
  DOM.fileInput.value = "";
  DOM.filePreview.classList.add("hidden");
  DOM.fileCount.textContent = "0";
  window._fileData = null;

  // Ocultar vista previa y limpiar error
  document.getElementById("previewArea").classList.add("hidden");
  document.getElementById("previewBtn").classList.add("hidden");
  document.getElementById("previewBtn").textContent = "👁️ Vista Previa";
  clearError();
}

// =============================================
// Reset
// =============================================

async function restartApp() {
REPLACE
 StateManager.reset(); isPaused = false;
 DOM.chatContainer.innerHTML = "";
 DOM.progressBar.style.width = "0%"; DOM.scoreDisplay.textContent = "🎯 0"; DOM.streakDisplay.textContent = "0";
 DOM.levelDisplay.textContent = "Novato"; DOM.timerDisplay.textContent = "⏱️ 15s";
 DOM.timerDisplay.classList.remove("warning","danger"); DOM.timerBar.classList.remove("warning","danger");
 DOM.timerBar.style.width = "100%"; DOM.progressDisplay.textContent = "📄 0 / 0";
 document.getElementById("skipBtn").classList.add("hidden");
 const pauseBtn = document.getElementById("pauseBtn");
 if (pauseBtn) { pauseBtn.classList.remove("paused"); pauseBtn.textContent = "⏸️"; }
 clearSuggestionButtons(); showScreen("start"); DOM.questionsInput.focus();
 await renderHistory(); await renderAchievements();
 await renderWrongAnswers();
 await updateDashboardBadges();
}

// =============================================
// Preview
// =============================================

function togglePreview() {
 const previewArea = document.getElementById("previewArea");
 const previewBtn = document.getElementById("previewBtn");
 if (!previewArea.classList.contains("hidden")) { previewArea.classList.add("hidden"); previewBtn.textContent = "👁️ Vista Previa"; return; }
 const { questions, answers } = getActiveQuestionsAndAnswers();
 if (questions.length === 0 || answers.length === 0) { showError("Ingresa preguntas y respuestas para ver la vista previa."); return; }
 if (questions.length !== answers.length) { showError(`Cantidades no coinciden (${questions.length} preguntas vs ${answers.length} respuestas).`); return; }
 clearError();
 previewArea.classList.remove("hidden"); previewArea.innerHTML = ""; previewBtn.textContent = "👁️‍🗨️ Ocultar";
 questions.forEach((q, i) => {
  const item = document.createElement("div"); item.className = "preview-item";
  item.innerHTML = `<span class="preview-q">${i + 1}. ${q}</span><span class="preview-a">→ ${answers[i]}</span>`;
  previewArea.appendChild(item);
 });
}

function updatePreviewBtn() {
 const previewBtn = document.getElementById("previewBtn");
 const { questions, answers } = getActiveQuestionsAndAnswers();
 if (questions.length > 0 && answers.length > 0 && questions.length === answers.length) previewBtn.classList.remove("hidden");
 else { previewBtn.classList.add("hidden"); document.getElementById("previewArea").classList.add("hidden"); }
}

// =============================================
// Atajos de teclado
// =============================================

function handleKeyboardShortcuts(e) {
 if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
  const activeEl = document.activeElement;
  if (activeEl && (activeEl.id === "questionsInput" || activeEl.id === "answersInput" || activeEl.id === "titleInput" ||
      activeEl.id === "unifiedTextarea" || activeEl.classList.contains("pair-question") || activeEl.classList.contains("pair-answer") ||
      activeEl.id === "titleInput2" || activeEl.id === "titleInput3" || activeEl.id === "titleInput4")) {
   e.preventDefault();
   if (!DOM.gameScreen.classList.contains("hidden")) return;
   initGame();
  }
 }
 if (e.key === "p" || e.key === "P") { if (!DOM.gameScreen.classList.contains("hidden")) togglePause(); }
 if (e.key === "s" || e.key === "S") {
  if (!DOM.gameScreen.classList.contains("hidden") && !document.getElementById("skipBtn").classList.contains("hidden")) handleSkip();
 }
}

function addRippleEffect(button) {
 button.classList.add("ripple");
 button.addEventListener("mousedown", function (e) {
  const rect = this.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  this.style.setProperty("--ripple-x", x + "%");
  this.style.setProperty("--ripple-y", y + "%");
 });
}

// =============================================
// Login UI logic
// =============================================

let _loginMode = "login"; // "login" or "register"

function showLoginError(msg) {
 DOM.loginError.textContent = msg;
 DOM.loginSuccess.textContent = "";
}
function showLoginSuccess(msg) {
 DOM.loginSuccess.textContent = msg;
 DOM.loginError.textContent = "";
}
function setLoginMode(mode) {
 _loginMode = mode;
 document.querySelectorAll(".login-tab").forEach(t => t.classList.remove("active"));
 document.querySelector(`.login-tab[data-tab="${mode}"]`).classList.add("active");
 const btn = document.getElementById("loginSubmitBtn");
 if (mode === "login") {
  btn.textContent = "Iniciar sesión";
 } else {
  btn.textContent = "Registrarse";
 }
 showLoginError(""); showLoginSuccess("");
 DOM.loginPassword.value = "";
}

async function handleLogin() {
 const username = DOM.loginUsername.value.trim();
 const password = DOM.loginPassword.value.trim();
 if (!username || !password) { showLoginError("Completa todos los campos"); return; }
 if (_loginMode === "register" && password.length < 4) { showLoginError("La contraseña debe tener al menos 4 caracteres"); return; }
 if (_loginMode === "register" && username.length < 3) { showLoginError("El usuario debe tener al menos 3 caracteres"); return; }

 showLoginError("");
 const originalText = document.getElementById("loginSubmitBtn").textContent;
 document.getElementById("loginSubmitBtn").textContent = "⏳ Procesando...";
 document.getElementById("loginSubmitBtn").disabled = true;

 try {
  let result;
  if (_loginMode === "login") {
   result = await AuthManager.login(username, password);
  } else {
   result = await AuthManager.register(username, password);
  }
  showLoginSuccess(_loginMode === "login" ? `✅ Bienvenido ${capitalizeFirstLetter(result.user.username)}` : `✅ Usuario ${capitalizeFirstLetter(result.user.username)} creado`);
  // Pasar a la app
  setTimeout(() => {
   AuthManager.showApp();
   afterLogin();
  }, 800);
 } catch (err) {
  showLoginError(err.message || "Error al procesar");
  document.getElementById("loginSubmitBtn").textContent = originalText;
  document.getElementById("loginSubmitBtn").disabled = false;
 }
}

// =============================================
// Ranking global
// =============================================

async function fetchAndRenderRanking() {
	const rankingList = document.getElementById("rankingList");
	if (!rankingList) return;

	try {
		const response = await fetch("/api/ranking");
		if (!response.ok) throw new Error("Error al obtener ranking");
		const ranking = await response.json();

		if (!ranking || ranking.length === 0) {
			rankingList.innerHTML = '<div class="ranking-empty">Aún no hay jugadores con logros.</div>';
			return;
		}

		rankingList.innerHTML = "";
		ranking.forEach((player) => {
			const item = document.createElement("div");
			item.className = `ranking-item pos-${player.position}`;

			// Posición
			const posDiv = document.createElement("div");
			posDiv.className = "ranking-position";
			posDiv.textContent = player.position;

			// Info
			const infoDiv = document.createElement("div");
			infoDiv.className = "ranking-info";

			const nameSpan = document.createElement("span");
			nameSpan.className = "ranking-username";
			nameSpan.textContent = capitalizeFirstLetter(player.username);

			const countSpan = document.createElement("span");
			countSpan.className = "ranking-count";
			countSpan.textContent = `${player.achievementCount} logro${player.achievementCount !== 1 ? "s" : ""}`;

			infoDiv.appendChild(nameSpan);
			infoDiv.appendChild(countSpan);

			// Logros (top 3)
			if (player.topAchievements && player.topAchievements.length > 0) {
				const achContainer = document.createElement("div");
				achContainer.className = "ranking-achievements";

				player.topAchievements.forEach((ach) => {
					const achDef = typeof ACHIEVEMENTS !== "undefined" ? ACHIEVEMENTS.find((a) => a.id === ach.id) : null;
					const badge = document.createElement("span");
					badge.className = "ranking-achievement-badge";
					if (achDef) {
						badge.innerHTML = `<span class="ach-icon">${achDef.icon}</span> ${achDef.name}`;
					} else {
						badge.innerHTML = `<span class="ach-icon">🏅</span> ${ach.id}`;
					}
					achContainer.appendChild(badge);
				});

				infoDiv.appendChild(achContainer);
			}

			// Si es el #1, agregar confetti al hacer hover
			if (player.position === 1) {
				item.style.cursor = "pointer";
				item.addEventListener("mouseenter", () => {
					launchConfetti(40);
				});
			}

			item.appendChild(posDiv);
			item.appendChild(infoDiv);
			rankingList.appendChild(item);
		});
	} catch (err) {
		console.warn("Error al cargar ranking:", err);
		if (rankingList) {
			rankingList.innerHTML = '<div class="ranking-error">⚠️ Servidor no disponible</div>';
		}
	}
}

// =============================================
// Card de Perfil de Usuario
// =============================================

function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

function getAvatarColor(name) {
  if (!name) return "#3b82f6";
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 55%, 50%)`;
}

async function renderProfileCard() {
  const avatarEl = document.getElementById("profileAvatar");
  const nameEl = document.getElementById("profileName");
  const achievementsEl = document.getElementById("profileAchievements");
  if (!avatarEl || !nameEl || !achievementsEl) return;

  const user = AuthManager.currentUser;
  if (!user) {
    avatarEl.textContent = "?";
    avatarEl.style.background = "#94a3b8";
    nameEl.textContent = "Invitado";
    achievementsEl.innerHTML = '<div class="profile-no-achievements">Inicia sesión para ver tu perfil</div>';
    return;
  }

  // Avatar
  const initials = getInitials(user.username);
  avatarEl.textContent = initials;
  avatarEl.style.background = getAvatarColor(user.username);

  // Nombre
  nameEl.textContent = capitalizeFirstLetter(user.username);

  // Logros (últimos 3)
  try {
    const achievements = await DB.getAchievements();
    if (achievements && achievements.length > 0) {
      // Ordenar por unlockedAt descendente y tomar los 3 más recientes
      const sorted = [...achievements].sort((a, b) => {
        const dateA = new Date(a.unlockedAt || 0);
        const dateB = new Date(b.unlockedAt || 0);
        return dateB - dateA;
      });
      const last3 = sorted.slice(0, 3);
      achievementsEl.innerHTML = "";
      last3.forEach((ach) => {
        const achDef = ACHIEVEMENTS.find((a) => a.id === ach.id);
        if (achDef) {
          const item = document.createElement("span");
          item.className = "profile-achievement-item";
          item.innerHTML = `${achDef.icon} ${achDef.name}`;
          achievementsEl.appendChild(item);
        } else {
          const item = document.createElement("span");
          item.className = "profile-achievement-item";
          item.textContent = `🏅 ${ach.id}`;
          achievementsEl.appendChild(item);
        }
      });
    } else {
      achievementsEl.innerHTML = '<div class="profile-no-achievements">Aún sin logros</div>';
    }
  } catch (e) {
    console.warn("Error al cargar logros para perfil:", e);
    achievementsEl.innerHTML = '<div class="profile-no-achievements">Error al cargar logros</div>';
  }
}

function afterLogin() {
	renderProfileCard();
	renderHistory();
	renderAchievements();
	fetchAndRenderRanking();
	SoundState.init();
	switchInputMode("dual");
	renderWrongAnswers();
	updateDashboardBadges();
}

async function handleLogout() {
 await AuthManager.logout();
 AuthManager.showLoginScreen();
 fetchAndRenderRanking();
 DOM.loginUsername.value = "";
 DOM.loginPassword.value = "";
 showLoginError("");
 showLoginSuccess("");
 document.getElementById("loginSubmitBtn").textContent = "Iniciar sesión";
 document.getElementById("loginSubmitBtn").disabled = false;
 setLoginMode("login");
}

// =============================================
// Setup de listeners
// =============================================

function closeResultScreen() {
 showScreen("start");
 DOM.questionsInput.focus();
 renderHistory();
 renderAchievements();
 renderWrongAnswers();
 updateDashboardBadges();
}

function setupEventListeners() {
 DOM.startMissionBtn.addEventListener("click", initGame);
 DOM.restartBtn.addEventListener("click", restartApp);
 document.getElementById("closeResultBtn").addEventListener("click", closeResultScreen);
 document.addEventListener("keydown", handleKeyboardShortcuts);
 document.getElementById("pauseBtn").addEventListener("click", togglePause);
 document.getElementById("soundToggleBtn").addEventListener("click", () => { SoundState.toggle(); });
 document.getElementById("skipBtn").addEventListener("click", handleSkip);
 document.getElementById("previewBtn").addEventListener("click", togglePreview);

 document.getElementById("resetInputsBtn").addEventListener("click", resetAllInputs);

 DOM.inputModeSelector.addEventListener("change", (e) => { switchInputMode(e.target.value); updatePreviewBtn(); });
 DOM.unifiedTextarea.addEventListener("input", () => {
  const { questions } = parseUnifiedInput(DOM.unifiedTextarea.value);
  if (questions.length > 0) { DOM.unifiedPreview.classList.remove("hidden"); DOM.unifiedCount.textContent = questions.length; }
  else { DOM.unifiedPreview.classList.add("hidden"); }
  updatePreviewBtn();
 });
 DOM.addPairBtn.addEventListener("click", () => {
  const row = document.createElement("div"); row.className = "pair-row";
  row.innerHTML = `<input type="text" class="pair-question" placeholder="Pregunta" /><input type="text" class="pair-answer" placeholder="Respuesta" /><button class="pair-remove" aria-label="Eliminar par">✕</button>`;
  row.querySelector(".pair-remove").addEventListener("click", () => { row.remove(); updatePreviewBtn(); });
  row.querySelectorAll("input").forEach((input) => { input.addEventListener("input", updatePreviewBtn); });
  DOM.pairsEditor.appendChild(row); updatePreviewBtn();
 });
 document.querySelectorAll(".pair-row .pair-remove").forEach((btn) => {
  btn.addEventListener("click", function () { this.closest(".pair-row").remove(); updatePreviewBtn(); });
 });
 document.querySelectorAll(".pair-row input").forEach((input) => { input.addEventListener("input", updatePreviewBtn); });

 DOM.fileInput.addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (event) {
   const text = event.target.result;
   const { questions, answers } = parseUnifiedInput(text);
   if (questions.length > 0 && answers.length > 0) {
    window._fileData = { questions, answers };
    DOM.filePreview.classList.remove("hidden"); DOM.fileCount.textContent = questions.length;
    showError(`✅ ${questions.length} preguntas cargadas desde archivo`);
   } else {
    showError("Formato inválido. Usa: pregunta, respuesta por línea separado por coma, tabulador, dos puntos, pipe o punto y coma.");
    DOM.filePreview.classList.add("hidden");
   }
   updatePreviewBtn();
  };
  reader.readAsText(file, "UTF-8");
 });
 DOM.questionsInput.addEventListener("input", updatePreviewBtn);
 DOM.answersInput.addEventListener("input", updatePreviewBtn);
 addRippleEffect(DOM.startMissionBtn); addRippleEffect(DOM.restartBtn);

 // Login listeners
 document.querySelectorAll(".login-tab").forEach(tab => {
  tab.addEventListener("click", () => setLoginMode(tab.dataset.tab));
 });
 DOM.loginSubmitBtn.addEventListener("click", handleLogin);
 DOM.loginUsername.addEventListener("keydown", (e) => { if (e.key === "Enter") DOM.loginPassword.focus(); });
 DOM.loginPassword.addEventListener("keydown", (e) => { if (e.key === "Enter") handleLogin(); });
 document.getElementById("logoutBtn").addEventListener("click", handleLogout);
}

// =============================================
// Bootstrap
// =============================================

async function bootstrap() {
 // Inicializar DB
 try {
  if (window.DB) {
   await window.DB.init();
  }
 } catch (e) {
  console.warn("⚠️ Error inicializando DB:", e);
 }

 setupEventListeners();

  // Cargar ranking global (incluso antes de login)
  fetchAndRenderRanking();

  // Verificar si hay sesión activa
  try {
   const user = await AuthManager.checkSession();
   if (user) {
    console.log(`👤 Sesión activa: ${user.username}`);
    AuthManager.showApp();
    afterLogin();
   } else {
    AuthManager.showLoginScreen();
    setLoginMode("login");
   }
  } catch (e) {
   console.warn("No se pudo verificar sesión, mostrando login:", e);
   AuthManager.showLoginScreen();
   setLoginMode("login");
  }
}

document.addEventListener("DOMContentLoaded", bootstrap);