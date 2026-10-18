const form = document.getElementById("scoreForm");
const message = document.getElementById("formMessage");

let chart;

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

function renderDashboard(data) {
  const scores = data.scores || [];
  const history = data.history || [];

  const average = scores.length
    ? Math.round(
        scores.reduce((sum, item) => sum + item.percentage, 0)
        / scores.length
      )
    : 0;

  const avgEl = document.getElementById("average");
  if (avgEl) avgEl.textContent = average + "%";

  const attEl = document.getElementById("attempts");
  if (attEl) attEl.textContent = scores.length;

  const revEl = document.getElementById("reviewCount");
  if (revEl) revEl.textContent = history.filter(item => item.latest < 80).length;

  renderHistory(scores);
  renderRecommendations(history);
  renderChart(scores);
}

function renderHistory(scores) {
  const body = document.getElementById("history");
  if (!body) return;

  if (!scores.length) {
    body.innerHTML =
      '<tr><td colspan="3">No scores recorded yet.</td></tr>';
    return;
  }

  body.replaceChildren();

  [...scores].reverse().forEach(item => {
    const row = document.createElement("tr");

    const topicCell = document.createElement("td");
    topicCell.textContent =
      `${item.subject} / ${item.topic}`;

    const scoreCell = document.createElement("td");
    scoreCell.textContent =
      `${item.score}/${item.total}`;

    const resultCell = document.createElement("td");
    resultCell.textContent =
      `${item.percentage}%`;

    row.append(topicCell, scoreCell, resultCell);
    body.appendChild(row);
  });
}

function renderRecommendations(history) {
  const container = document.getElementById("recommendations");
  if (!container) return;
  container.replaceChildren();

  if (!history.length) {
    const p = document.createElement("p");
    p.textContent = "Record a score to receive study suggestions.";
    container.appendChild(p);
    return;
  }

  // Show topics with the lowest latest scores first.
  const sorted = [...history].sort(
    (a, b) => a.latest - b.latest
  );

  sorted.forEach(item => {
    const card = document.createElement("div");
    card.className = "recommendation";

    const title = document.createElement("h3");
    title.textContent = `${item.subject}: ${item.topic}`;

    const result = document.createElement("p");
    result.textContent =
      `Latest: ${item.latest}% · ${item.trend}`;

    const activity = document.createElement("p");
    activity.textContent = item.activity;

    card.append(title, result, activity);
    container.appendChild(card);
  });
}

function renderChart(scores) {
  const chartCanvas = document.getElementById("progressChart");
  if (!chartCanvas || typeof Chart === "undefined") return;

  const ordered = [...scores].slice(-10);

  const labels = ordered.map((item, index) =>
    `${item.topic} ${index + 1}`
  );

  if (chart) chart.destroy();

  chart = new Chart(
    chartCanvas,
    {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Practice score (%)",
          data: ordered.map(item => item.percentage),
          borderColor: "#4169e1",
          backgroundColor: "#edf2ff",
          tension: 0.25,
          fill: true
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: {
              callback: value => value + "%"
            }
          }
        }
      }
    }
  );
}

if (form) {
  form.addEventListener("submit", async event => {
    event.preventDefault();

    const submitButton = form.querySelector("button");
    if (submitButton) submitButton.disabled = true;
    if (message) message.textContent = "Analyzing your progress...";

    try {
      const payload = {
        subject: document.getElementById("subject").value,
        topic: document.getElementById("topic").value,
        score: Number(document.getElementById("score").value),
        total: Number(document.getElementById("total").value)
      };

      const result = await apiRequest("/api/scores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (message) {
        message.textContent =
          `Score recorded: ${result.result.percentage}%. ` +
          result.result.status;
      }

      form.reset();

      const dashboard = await apiRequest("/api/analysis");
      renderDashboard(dashboard);
    } catch (error) {
      if (message) message.textContent = error.message;
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

async function loadDashboard() {
  try {
    const data = await apiRequest("/api/analysis");
    renderDashboard(data);
  } catch (error) {
    if (message) {
      message.textContent =
        "Unable to load records. Start the backend server and reload.";
    }
  }
}

if (document.getElementById("scoreForm")) {
  loadDashboard();
}
