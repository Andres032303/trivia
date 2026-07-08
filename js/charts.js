/**
 * Módulo de gráficos para Trivia Chat
 * Separa la lógica de Chart.js en un archivo independiente.
 * 
 * Dependencias:
 *   - Chart.js (cargado vía CDN en index.html)
 *   - js/database.js (para obtener historial y logros)
 */

// =============================================
// Variables de instancia de gráficos
// =============================================

/** @type {Chart | null} */
window.chartInstance = null;
/** @type {Chart | null} */
window.achievementsChartInstance = null;

// =============================================
// Gráfico de historial
// =============================================

/**
 * Renderiza el gráfico de barras del historial de partidas
 * con título: "📊 Progreso de partidas"
 */
window.renderHistoryChart = async function () {
  const history = await window.DB.getHistory();
  const container = document.getElementById("chartContainer");
  const canvas = document.getElementById("historyChart");
  if (!canvas || !container) return;

  if (history.length === 0) {
    container.classList.add("hidden");
    return;
  }
  if (window.chartInstance) {
    window.chartInstance.destroy();
    window.chartInstance = null;
  }

  const chartData = history.slice(0, 10).reverse();
  const labels = chartData.map((entry) => {
    let title = (entry.title || "Sin título").trim();
    if (title.length > 12) title = title.substring(0, 12) + "…";
    const date = (entry.date.split(",")[0] || entry.date).trim();
    return title + "|" + date;
  });
  const percentages = chartData.map((entry) => entry.percentage);
  const colors = chartData.map((entry) =>
   entry.isVictory ? "#8988ff" : "#f490c2",
  );

  container.classList.remove("hidden");
  window.chartInstance = new Chart(canvas, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "% Aciertos",
          data: percentages,
          backgroundColor: colors,
          borderColor: colors,
          borderWidth: 2,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: colors,
          pointBorderColor: colors,
          pointHoverRadius: 7,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      clip: false,
      plugins: {
        title: {
          display: false,
          text: "📊 Progreso de partidas",
          color: "#e2e8f0",
          font: { size: 14, weight: "bold" },
          padding: { bottom: 12 },
        },
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (ctx) => {
              const e = chartData[ctx.dataIndex];
              return `${(e.title || "Sin título").trim()} — ${e.date}`;
            },
            label: (ctx) => {
              const e = chartData[ctx.dataIndex];
              return `${e.score}/${e.total} (${e.percentage}%)`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 105,
          ticks: {
            callback: (v) => v + "%",
            font: { size: 10 },
          },
          grid: { color: "rgba(255,255,255,0.06)" },
        },
        x: {
          ticks: {
            font: { size: 9 },
            maxRotation: 0,
            minRotation: 0,
            autoSkip: false,
            callback: function (v, i) {
              return this.getLabelForValue(v).split("|");
            },
          },
          grid: { display: false },
        },
      },
    },
  });
};

// =============================================
// Logros: Doughnut Chart (gráfico de dona)
// =============================================

/**
 * Formatea una fecha ISO o SQLite a formato local legible
 * @param {string} dateStr
 * @returns {string}
 */
function formatDateForChart(dateStr) {
  if (!dateStr || dateStr === "Desconocido") return "Fecha desconocida";
  try {
    let anio, mes, dia, hora, min, seg;
    // Detectar formato ISO: "2026-07-08T01:41:14.653Z"
    if (dateStr.includes("T")) {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      anio = d.getFullYear();
      mes = String(d.getMonth() + 1).padStart(2, "0");
      dia = String(d.getDate()).padStart(2, "0");
      hora = String(d.getHours()).padStart(2, "0");
      min = String(d.getMinutes()).padStart(2, "0");
      seg = String(d.getSeconds()).padStart(2, "0");
    } else if (dateStr.includes(" ")) {
      // Formato SQLite: "YYYY-MM-DD HH:MM:SS"
      const parts = dateStr.split(" ");
      if (parts.length < 2) return dateStr;
      const dateParts = parts[0].split("-");
      const timeParts = parts[1].split(":");
      if (dateParts.length < 3 || timeParts.length < 3) return dateStr;
      anio = dateParts[0];
      mes = dateParts[1];
      dia = dateParts[2];
      hora = timeParts[0];
      min = timeParts[1];
      seg = timeParts[2];
    } else {
      return dateStr;
    }
    return `${dia}/${mes}/${anio} ${hora}:${min}:${seg}`;
  } catch {
    return dateStr;
  }
}

/**
 * Renderiza el gráfico de dona de logros desbloqueados vs totales
 * Muestra un gráfico circular con el total de logros disponibles vs desbloqueados.
 * Ahora solo el gráfico, sin timeline HTML (los badges se muestran aparte).
 */
window.renderAchievementsChart = async function () {
  const unlocked = await window.DB.getAchievements();
  const container = document.getElementById("achievementsChartContainer");
  const canvas = document.getElementById("achievementsChart");
  const placeholder = document.getElementById("achievementsChartPlaceholder");
  if (!canvas || !container) return;

  // Mostrar/ocultar contenedor
  if (unlocked.length === 0) {
    container.classList.add("hidden");
    if (placeholder) placeholder.classList.remove("hidden");
    return;
  }
  container.classList.remove("hidden");
  if (placeholder) placeholder.classList.add("hidden");

  // Destruir gráfico anterior si existe
  if (window.achievementsChartInstance) {
    window.achievementsChartInstance.destroy();
    window.achievementsChartInstance = null;
  }

  // Procesar datos - asegurar que siempre tengamos objetos {id, unlockedAt}
  const unlockedObjs = unlocked.map((a) => {
    if (typeof a === "string") {
      return { id: a, unlockedAt: new Date().toISOString() };
    }
    if (!a || !a.unlockedAt) {
      return { id: a?.id || "unknown", unlockedAt: new Date().toISOString() };
    }
    return a;
  });

  // Mapear logros (ACHIEVEMENTS viene de script.js como variable global const)
  const achievementsDefs = typeof ACHIEVEMENTS !== "undefined" ? ACHIEVEMENTS : [];
  
  // Contar desbloqueados que existen en la definición de logros
  let unlockedCount = 0;
  for (const u of unlockedObjs) {
    const ach = achievementsDefs.find((a) => a.id === u.id);
    if (ach) {
      unlockedCount++;
    }
  }

  // --- Gráfico de dona ---
  if (achievementsDefs.length > 0) {
    canvas.style.display = "block";
    const totalAchievements = achievementsDefs.length;
    const lockedCount = totalAchievements - unlockedCount;

    window.achievementsChartInstance = new Chart(canvas, {
     type: "doughnut",
     data: {
      labels: ["Desbloqueados", "Pendientes"],
      datasets: [
       {
        data: [unlockedCount, lockedCount],
        backgroundColor: ["#8988ff", "#3a3f47"],
        borderWidth: 2,
        hoverOffset: 8,
       },
      ],
     },
     options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "55%",
      plugins: {
       title: {
        display: true,
        text: `Logros: ${unlockedCount}/${totalAchievements}`,
        color: "#8988ff",
        font: { size: 13, weight: "bold" },
        padding: { bottom: 8 },
       },
       legend: {
        position: "bottom",
        labels: {
         font: { size: 10 },
         padding: 12,
         usePointStyle: true,
        },
       },
       tooltip: {
        callbacks: {
         label: (ctx) => {
          const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
          const pct = total > 0 ? Math.round((ctx.parsed / total) * 100) : 0;
          return `${ctx.label}: ${ctx.parsed} (${pct}%)`;
         },
        },
       },
      },
     },
    });
  } else {
    // Sin ACHIEVEMENTS definido, ocultar canvas
    canvas.style.display = "none";
  }
};