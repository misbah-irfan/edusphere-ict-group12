const STORAGE_KEY = "edusphere_zohaib_data";
const RING_CIRCUMFERENCE = 2 * Math.PI * 96;

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.subjects) && Array.isArray(saved.notes)) return saved;
  } catch (error) {}
  return { subjects: [], notes: [] };
}

let appData = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function getCounts(subject) {
  const total = subject.topics.length;
  const completed = subject.topics.filter(topic => topic.done).length;
  return { total, completed, percent: total ? Math.round(completed / total * 100) : 0 };
}

function refreshSubjectOptions() {
  const selects = [document.getElementById("topic-subject"), document.getElementById("note-subject")];
  selects.forEach(select => {
    if (!select) return;
    const current = select.value;
    const firstText = select.id === "note-subject" ? "General" : "Select a subject";
    select.innerHTML = `<option value="">${firstText}</option>` +
      appData.subjects.map(subject => `<option value="${subject.id}">${escapeHTML(subject.name)}</option>`).join("");
    select.value = appData.subjects.some(subject => subject.id === current) ? current : "";
  });
}

function renderChecklist() {
  const container = document.getElementById("checklist-container");
  if (!container) return;
  refreshSubjectOptions();
  if (!appData.subjects.length) {
    container.innerHTML = '<div class="panel muted">You have not added any subjects yet. Start by adding one above.</div>';
    return;
  }
  container.innerHTML = appData.subjects.map(subject => {
    const counts = getCounts(subject);
    const topics = subject.topics.length ? subject.topics.map(topic => `
      <div class="topic-row ${topic.done ? "done" : ""}">
        <input type="checkbox" data-action="toggle-topic" data-subject="${subject.id}" data-topic="${topic.id}" ${topic.done ? "checked" : ""} aria-label="Mark ${escapeHTML(topic.name)} complete">
        <span>${escapeHTML(topic.name)}</span>
        <button class="delete-btn" data-action="delete-topic" data-subject="${subject.id}" data-topic="${topic.id}" type="button">Delete</button>
      </div>`).join("") : '<p class="small muted">There are no topics here yet. Add one when you are ready.</p>';
    return `<article class="subject-card">
      <div class="subject-top"><div><h3>${escapeHTML(subject.name)}</h3><span class="small muted">${counts.completed} of ${counts.total} completed</span></div>
      <button class="delete-btn" data-action="delete-subject" data-subject="${subject.id}" type="button">Delete subject</button></div>
      <div class="progress-track"><div class="progress-fill" style="width:${counts.percent}%"></div></div>
      ${topics}
    </article>`;
  }).join("");
}

function renderProgress() {
  const container = document.getElementById("progress-container");
  if (!container) return;
  const total = appData.subjects.reduce((sum, subject) => sum + subject.topics.length, 0);
  const completed = appData.subjects.reduce((sum, subject) => sum + getCounts(subject).completed, 0);
  const percent = total ? Math.round(completed / total * 100) : 0;
  document.getElementById("overall-count").textContent = `${completed} of ${total} topics completed`;
  document.getElementById("overall-percent").textContent = `${percent}%`;
  document.getElementById("overall-bar").style.width = `${percent}%`;
  if (!appData.subjects.length) {
    container.innerHTML = '<div class="panel muted">Nothing to track just yet. Add a subject and a few topics in your checklist first.</div>';
    return;
  }
  container.innerHTML = appData.subjects.map(subject => {
    const counts = getCounts(subject);
    return `<article class="subject-card">
      <div class="progress-meta"><strong>${escapeHTML(subject.name)}</strong><span>${counts.percent}% · ${counts.completed}/${counts.total} topics</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${counts.percent}%"></div></div>
    </article>`;
  }).join("");
}

function renderNotes() {
  const container = document.getElementById("notes-container");
  if (!container) return;
  refreshSubjectOptions();
  if (!appData.notes.length) {
    container.innerHTML = '<div class="panel muted">You have not saved any notes yet. Add one using the form above.</div>';
    return;
  }
  container.innerHTML = appData.notes.slice().reverse().map(note => {
    const subject = appData.subjects.find(item => item.id === note.subjectId);
    const subjectName = subject ? subject.name : "General";
    return `<article class="note-card">
      <div class="subject-top"><h3>${escapeHTML(note.title)}</h3>
      <button class="delete-btn" data-action="delete-note" data-note="${note.id}" type="button">Delete</button></div>
      <div class="small">${escapeHTML(subjectName)}</div>
      <p>${escapeHTML(note.content)}</p>
    </article>`;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderChecklist();
  renderProgress();
  renderNotes();

  const subjectForm = document.getElementById("subject-form");
  if (subjectForm) subjectForm.addEventListener("submit", event => {
    event.preventDefault();
    const input = document.getElementById("subject-name");
    const name = input.value.trim();
    if (!name) return;
    if (appData.subjects.some(subject => subject.name.toLowerCase() === name.toLowerCase())) {
      alert("You have already added that subject.");
      return;
    }
    appData.subjects.push({ id: makeId(), name, topics: [] });
    saveData();
    input.value = "";
    renderChecklist();
    renderProgress();
  });

  const topicForm = document.getElementById("topic-form");
  if (topicForm) topicForm.addEventListener("submit", event => {
    event.preventDefault();
    const subjectId = document.getElementById("topic-subject").value;
    const input = document.getElementById("topic-name");
    const name = input.value.trim();
    const subject = appData.subjects.find(item => item.id === subjectId);
    if (!subject || !name) return;
    subject.topics.push({ id: makeId(), name, done: false });
    saveData();
    input.value = "";
    renderChecklist();
    renderProgress();
  });

  const checklist = document.getElementById("checklist-container");
  if (checklist) checklist.addEventListener("change", event => {
    if (event.target.dataset.action !== "toggle-topic") return;
    const subject = appData.subjects.find(item => item.id === event.target.dataset.subject);
    const topic = subject?.topics.find(item => item.id === event.target.dataset.topic);
    if (topic) topic.done = event.target.checked;
    saveData();
    renderChecklist();
    renderProgress();
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "delete-subject") {
      appData.subjects = appData.subjects.filter(item => item.id !== button.dataset.subject);
      appData.notes = appData.notes.filter(note => note.subjectId !== button.dataset.subject);
    } else if (action === "delete-topic") {
      const subject = appData.subjects.find(item => item.id === button.dataset.subject);
      if (subject) subject.topics = subject.topics.filter(item => item.id !== button.dataset.topic);
    } else if (action === "delete-note") {
      appData.notes = appData.notes.filter(note => note.id !== button.dataset.note);
    } else return;
    saveData();
    renderChecklist();
    renderProgress();
    renderNotes();
  });

  const noteForm = document.getElementById("note-form");
  if (noteForm) noteForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = document.getElementById("note-title").value.trim();
    const content = document.getElementById("note-content").value.trim();
    const subjectId = document.getElementById("note-subject").value;
    if (!title || !content) return;
    appData.notes.push({ id: makeId(), title, content, subjectId });
    saveData();
    noteForm.reset();
    renderNotes();
  });

  setupTimer();
});

function setupTimer() {
  const display = document.getElementById("timer-display");
  if (!display) return;
  const startButton = document.getElementById("timer-start");
  const resetButton = document.getElementById("timer-reset");
  const studyButton = document.getElementById("study-mode");
  const breakButton = document.getElementById("break-mode");
  const status = document.getElementById("timer-status");
  const labelEl = document.getElementById("timer-mode-label");
  const ringEl = document.getElementById("timer-ring-progress");

  let duration = 25 * 60;
  let remaining = duration;
  let interval = null;
  let running = false;

  if (ringEl) {
    ringEl.style.strokeDasharray = RING_CIRCUMFERENCE.toFixed(2);
  }

  function setStartLabel(text) {
    const span = startButton.querySelector("span");
    if (span) span.textContent = text;
    else startButton.textContent = text;
  }

  function updateDisplay() {
    const minutes = Math.floor(remaining / 60).toString().padStart(2, "0");
    const seconds = (remaining % 60).toString().padStart(2, "0");
    display.textContent = `${minutes}:${seconds}`;
    if (ringEl) {
      const progress = duration ? remaining / duration : 0;
      ringEl.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - progress)).toFixed(2);
    }
  }

  function stopTimer() {
    clearInterval(interval);
    interval = null;
    running = false;
    setStartLabel("Start");
  }

  function chooseMode(mode) {
    stopTimer();
    const isStudy = mode === "study";
    duration = isStudy ? 25 * 60 : 5 * 60;
    remaining = duration;
    studyButton.classList.toggle("active", isStudy);
    breakButton.classList.toggle("active", !isStudy);
    studyButton.setAttribute("aria-selected", String(isStudy));
    breakButton.setAttribute("aria-selected", String(!isStudy));
    if (ringEl) ringEl.classList.toggle("is-break", !isStudy);
    if (labelEl) labelEl.textContent = isStudy ? "FOCUS SESSION" : "BREAK TIME";
    status.textContent = isStudy ? "Ready when you are. Start whenever you want." : "Time for a quick break.";
    updateDisplay();
  }

  startButton.addEventListener("click", () => {
    if (running) {
      stopTimer();
      status.textContent = "Paused. Take your time.";
      return;
    }
    running = true;
    setStartLabel("Pause");
    status.textContent = "You have got this. Keep going!";
    interval = setInterval(() => {
      remaining--;
      updateDisplay();
      if (remaining <= 0) {
        stopTimer();
        status.textContent = "That session is done!";
        alert("Your session is finished. Nice work!");
      }
    }, 1000);
  });

  resetButton.addEventListener("click", () => {
    stopTimer();
    remaining = duration;
    status.textContent = "Timer is back to the start.";
    updateDisplay();
  });

  studyButton.addEventListener("click", () => chooseMode("study"));
  breakButton.addEventListener("click", () => chooseMode("break"));
  updateDisplay();
}