const ZOHAIB_STORAGE_KEY = "edusphere_zohaib_data";
const ZOHAIB_RING_CIRCUMFERENCE = 2 * Math.PI * 96;

function zohaibLoadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(ZOHAIB_STORAGE_KEY));
    if (saved && Array.isArray(saved.subjects) && Array.isArray(saved.notes)) return saved;
  } catch (error) {}
  return { subjects: [], notes: [] };
}

let zohaibData = zohaibLoadData();

function zohaibSaveData() {
  localStorage.setItem(ZOHAIB_STORAGE_KEY, JSON.stringify(zohaibData));
}

function zohaibMakeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function zohaibEscapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function zohaibGetCounts(subject) {
  const total = subject.topics.length;
  const completed = subject.topics.filter(topic => topic.done).length;
  return { total, completed, percent: total ? Math.round(completed / total * 100) : 0 };
}

function zohaibRefreshSubjectOptions() {
  const selects = [document.getElementById("topic-subject"), document.getElementById("note-subject")];
  selects.forEach(select => {
    if (!select) return;
    const current = select.value;
    const firstText = select.id === "note-subject" ? "General" : "Select a subject";
    select.innerHTML = `<option value="">${firstText}</option>` +
      zohaibData.subjects.map(subject => `<option value="${subject.id}">${zohaibEscapeHTML(subject.name)}</option>`).join("");
    select.value = zohaibData.subjects.some(subject => subject.id === current) ? current : "";
  });
}

function zohaibRenderChecklist() {
  const container = document.getElementById("checklist-container");
  if (!container) return;
  zohaibRefreshSubjectOptions();
  if (!zohaibData.subjects.length) {
    container.innerHTML = '<div class="panel muted">You have not added any subjects yet. Start by adding one above.</div>';
    return;
  }
  container.innerHTML = zohaibData.subjects.map(subject => {
    const counts = zohaibGetCounts(subject);
    const topics = subject.topics.length ? subject.topics.map(topic => `
      <div class="topic-row ${topic.done ? "done" : ""}">
        <input type="checkbox" data-action="toggle-topic" data-subject="${subject.id}" data-topic="${topic.id}" ${topic.done ? "checked" : ""} aria-label="Mark ${zohaibEscapeHTML(topic.name)} complete">
        <span>${zohaibEscapeHTML(topic.name)}</span>
        <button class="delete-btn" data-action="delete-topic" data-subject="${subject.id}" data-topic="${topic.id}" type="button">Delete</button>
      </div>`).join("") : '<p class="small muted">There are no topics here yet. Add one when you are ready.</p>';
    return `<article class="subject-card">
      <div class="subject-top"><div><h3>${zohaibEscapeHTML(subject.name)}</h3><span class="small muted">${counts.completed} of ${counts.total} completed</span></div>
      <button class="delete-btn" data-action="delete-subject" data-subject="${subject.id}" type="button">Delete subject</button></div>
      <div class="progress-track"><div class="progress-fill" style="width:${counts.percent}%"></div></div>
      ${topics}
    </article>`;
  }).join("");
}

function zohaibRenderProgress() {
  const container = document.getElementById("progress-container");
  if (!container) return;
  const total = zohaibData.subjects.reduce((sum, subject) => sum + subject.topics.length, 0);
  const completed = zohaibData.subjects.reduce((sum, subject) => sum + zohaibGetCounts(subject).completed, 0);
  const percent = total ? Math.round(completed / total * 100) : 0;
  document.getElementById("overall-count").textContent = `${completed} of ${total} topics completed`;
  document.getElementById("overall-percent").textContent = `${percent}%`;
  document.getElementById("overall-bar").style.width = `${percent}%`;
  if (!zohaibData.subjects.length) {
    container.innerHTML = '<div class="panel muted">Nothing to track just yet. Add a subject and a few topics in your checklist first.</div>';
    return;
  }
  container.innerHTML = zohaibData.subjects.map(subject => {
    const counts = zohaibGetCounts(subject);
    return `<article class="subject-card">
      <div class="progress-meta"><strong>${zohaibEscapeHTML(subject.name)}</strong><span>${counts.percent}% · ${counts.completed}/${counts.total} topics</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${counts.percent}%"></div></div>
    </article>`;
  }).join("");
}

function zohaibRenderNotes() {
  const container = document.getElementById("notes-container");
  if (!container) return;
  zohaibRefreshSubjectOptions();
  if (!zohaibData.notes.length) {
    container.innerHTML = '<div class="panel muted">You have not saved any notes yet. Add one using the form above.</div>';
    return;
  }
  container.innerHTML = zohaibData.notes.slice().reverse().map(note => {
    const subject = zohaibData.subjects.find(item => item.id === note.subjectId);
    const subjectName = subject ? subject.name : "General";
    return `<article class="note-card">
      <div class="subject-top"><h3>${zohaibEscapeHTML(note.title)}</h3>
      <button class="delete-btn" data-action="delete-note" data-note="${note.id}" type="button">Delete</button></div>
      <div class="small">${zohaibEscapeHTML(subjectName)}</div>
      <p>${zohaibEscapeHTML(note.content)}</p>
    </article>`;
  }).join("");
}

function zohaibSetupTimer() {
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
    ringEl.style.strokeDasharray = ZOHAIB_RING_CIRCUMFERENCE.toFixed(2);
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
      ringEl.style.strokeDashoffset = (ZOHAIB_RING_CIRCUMFERENCE * (1 - progress)).toFixed(2);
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

document.addEventListener("DOMContentLoaded", () => {
  zohaibRenderChecklist();
  zohaibRenderProgress();
  zohaibRenderNotes();

  const subjectForm = document.getElementById("subject-form");
  if (subjectForm) subjectForm.addEventListener("submit", event => {
    event.preventDefault();
    const input = document.getElementById("subject-name");
    const name = input.value.trim();
    if (!name) return;
    if (zohaibData.subjects.some(subject => subject.name.toLowerCase() === name.toLowerCase())) {
      alert("You have already added that subject.");
      return;
    }
    zohaibData.subjects.push({ id: zohaibMakeId(), name, topics: [] });
    zohaibSaveData();
    input.value = "";
    zohaibRenderChecklist();
    zohaibRenderProgress();
  });

  const topicForm = document.getElementById("topic-form");
  if (topicForm) topicForm.addEventListener("submit", event => {
    event.preventDefault();
    const subjectId = document.getElementById("topic-subject").value;
    const input = document.getElementById("topic-name");
    const name = input.value.trim();
    const subject = zohaibData.subjects.find(item => item.id === subjectId);
    if (!subject || !name) return;
    subject.topics.push({ id: zohaibMakeId(), name, done: false });
    zohaibSaveData();
    input.value = "";
    zohaibRenderChecklist();
    zohaibRenderProgress();
  });

  const checklist = document.getElementById("checklist-container");
  if (checklist) checklist.addEventListener("change", event => {
    if (event.target.dataset.action !== "toggle-topic") return;
    const subject = zohaibData.subjects.find(item => item.id === event.target.dataset.subject);
    const topic = subject?.topics.find(item => item.id === event.target.dataset.topic);
    if (topic) topic.done = event.target.checked;
    zohaibSaveData();
    zohaibRenderChecklist();
    zohaibRenderProgress();
  });

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "delete-subject") {
      zohaibData.subjects = zohaibData.subjects.filter(item => item.id !== button.dataset.subject);
      zohaibData.notes = zohaibData.notes.filter(note => note.subjectId !== button.dataset.subject);
    } else if (action === "delete-topic") {
      const subject = zohaibData.subjects.find(item => item.id === button.dataset.subject);
      if (subject) subject.topics = subject.topics.filter(item => item.id !== button.dataset.topic);
    } else if (action === "delete-note") {
      zohaibData.notes = zohaibData.notes.filter(note => note.id !== button.dataset.note);
    } else return;
    zohaibSaveData();
    zohaibRenderChecklist();
    zohaibRenderProgress();
    zohaibRenderNotes();
  });

  const noteForm = document.getElementById("note-form");
  if (noteForm) noteForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = document.getElementById("note-title").value.trim();
    const content = document.getElementById("note-content").value.trim();
    const subjectId = document.getElementById("note-subject").value;
    if (!title || !content) return;
    zohaibData.notes.push({ id: zohaibMakeId(), title, content, subjectId });
    zohaibSaveData();
    noteForm.reset();
    zohaibRenderNotes();
  });

  zohaibSetupTimer();
});

function getSubjects() {
    let text = localStorage.getItem("eduSubjects");
    if (text === null) {
        return [];
    }
    return JSON.parse(text);
}

function saveSubjects(subjects) {
    localStorage.setItem("eduSubjects", JSON.stringify(subjects));
}

function daysLeft(examDate) {
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let exam = new Date(examDate + "T00:00");
    let ms = exam - today;
    let oneDay = 1000 * 60 * 60 * 24;
    return Math.round(ms / oneDay);
}

function showSubjects() {
    let subjectList = document.getElementById("subjectList");
    if (subjectList === null) {
        return;
    }

    let subjects = getSubjects();
    let html = "";
    for (let i = 0; i < subjects.length; i++) {
        let s = subjects[i];
        let level = s.difficulty.toLowerCase();

        let days = daysLeft(s.examDate);
        let daysText = days + " days left";
        if (days === 0) {
            daysText = "Exam is today!";
        }
        if (days < 0) {
            daysText = "Exam finished";
        }

        html += "<div class='subject-card card-" + level + "'>";
        html += "<h3><a href='subjectdetails.html' onclick='openSubject(" + i + ")'>" + s.name + "</a></h3>";
        html += "<span class='badge badge-" + level + "'>" + s.difficulty + "</span>";
        html += "<p>Exam: " + s.examDate + " (" + daysText + ")<br>";
        html += s.weeklyHours + " hours a week | " + s.topics.length + " topics</p>";
        html += "<button class='btn btn-small' onclick='editSubject(" + i + ")'>Edit</button>";
        html += "<button class='btn btn-small btn-danger' onclick='deleteSubject(" + i + ")'>Delete</button>";
        html += "</div>";
    }

    subjectList.innerHTML = html;
}

function editSubject(i) {
    localStorage.setItem("editIndex", i);
    window.location.href = "add-subject.html";
}

function openSubject(i) {
    localStorage.setItem("currentSubject", i);
}

function deleteSubject(i) {
    let subjects = getSubjects();
    let sure = confirm("Delete " + subjects[i].name + "?");

    if (sure === true) {
        subjects.splice(i, 1);
        saveSubjects(subjects);
        showSubjects();
    }
}

let subjectInfo = document.getElementById("subjectInfo");
let detailsIndex = -1;

if (subjectInfo !== null) {
    let saved = localStorage.getItem("currentSubject");
    let subjects = getSubjects();

    if (saved === null || Number(saved) >= subjects.length) {
        subjectInfo.innerHTML = "<p>No subject chosen. Go to <a href='mysubjects.html'>My Subjects</a> and click a subject name.</p>";
        document.getElementById("topicSection").style.display = "none";
    } else {
        detailsIndex = Number(saved);
        showDetails();
        document.getElementById("topicForm").onsubmit = addTopic;
    }
}

function showDetails() {
    let subjects = getSubjects();
    let s = subjects[detailsIndex];
    let level = s.difficulty.toLowerCase();

    let days = daysLeft(s.examDate);
    let daysText = days + " days left";
    if (days === 0) {
        daysText = "Exam is today!";
    }
    if (days < 0) {
        daysText = "Exam finished";
    }

    let doneCount = 0;
    for (let i = 0; i < s.topics.length; i++) {
        if (s.topics[i].done === true) {
            doneCount = doneCount + 1;
        }
    }

    let html = "";
    html += "<div class='details-card card-" + level + "'>";
    html += "<h3>" + s.name + "</h3>";
    html += "<span class='badge badge-" + level + "'>" + s.difficulty + "</span>";
    html += "<p class='days-big'>" + daysText + "</p>";
    html += "<p>Exam date: " + s.examDate + "<br>";
    html += "Study time: " + s.weeklyHours + " hours a week<br>";
    html += "Topics done: " + doneCount + " of " + s.topics.length + "</p>";
    html += "</div>";
    subjectInfo.innerHTML = html;

    showTopics();
}

function showTopics() {
    let subjects = getSubjects();
    let topics = subjects[detailsIndex].topics;
    let list = document.getElementById("topicList");

    if (topics.length === 0) {
        list.innerHTML = "<li>No topics yet. Add your first topic above.</li>";
        return;
    }

    let html = "";
    for (let i = 0; i < topics.length; i++) {
        let checked = "";
        let nameClass = "topic-name";
        if (topics[i].done === true) {
            checked = "checked";
            nameClass = "topic-name done";
        }

        html += "<li>";
        html += "<input type='checkbox' " + checked + " onclick='toggleTopic(" + i + ")'>";
        html += "<span class='" + nameClass + "'>" + topics[i].name + "</span>";
        html += "<button class='btn btn-small' onclick='editTopic(" + i + ")'>Edit</button>";
        html += "<button class='btn btn-small btn-danger' onclick='deleteTopic(" + i + ")'>Delete</button>";
        html += "</li>";
    }
    list.innerHTML = html;
}

function addTopic(event) {
    event.preventDefault();

    let name = document.getElementById("topicName").value.trim();
    document.getElementById("topicError").textContent = "";

    if (name === "") {
        document.getElementById("topicError").textContent = "Please type a topic name.";
        return;
    }

    let subjects = getSubjects();
    subjects[detailsIndex].topics.push({ name: name, done: false });
    saveSubjects(subjects);

    document.getElementById("topicName").value = "";
    showDetails();
}

function toggleTopic(i) {
    let subjects = getSubjects();
    let topic = subjects[detailsIndex].topics[i];

    if (topic.done === true) {
        topic.done = false;
    } else {
        topic.done = true;
    }

    saveSubjects(subjects);
    showDetails();
}

function editTopic(i) {
    let subjects = getSubjects();
    let topic = subjects[detailsIndex].topics[i];

    let newName = prompt("New name for this topic:", topic.name);

    if (newName !== null && newName.trim() !== "") {
        topic.name = newName.trim();
        saveSubjects(subjects);
        showDetails();
    }
}

function deleteTopic(i) {
    let subjects = getSubjects();
    let sure = confirm("Delete this topic?");

    if (sure === true) {
        subjects[detailsIndex].topics.splice(i, 1);
        saveSubjects(subjects);
        showDetails();
    }
}

function toggleAnswer(answerId) {
    let answer = document.getElementById(answerId);

    if (answer.style.display === "block") {
        answer.style.display = "none";
    } else {
        answer.style.display = "block";
    }
}

let contactForm = document.getElementById("formcontact");

if (contactForm !== null) {
    contactForm.onsubmit = sendMessage;
}

function sendMessage(event) {
    event.preventDefault();

    let name = document.getElementById("Yourname").value.trim();
    let email = document.getElementById("Youremail").value.trim();
    let message = document.getElementById("Yourmessage").value.trim();

    document.getElementById("ERRORyourname").textContent = "";
    document.getElementById("ERRORemail").textContent = "";
    document.getElementById("ERRORmessage").textContent = "";
    document.getElementById("messageSent").textContent = "";

    let ok = true;

    if (name === "") {
        document.getElementById("ERRORyourname").textContent = "Please enter your name.";
        ok = false;
    }

    let at = email.indexOf("@");
    let dot = email.lastIndexOf(".");

    if (email === "") {
        document.getElementById("ERRORemail").textContent = "Please enter your email.";
        ok = false;
    } else if (at < 1 || dot < at + 2 || dot === email.length - 1) {
        document.getElementById("ERRORemail").textContent = "Please enter a valid email, like sara@example.com.";
        ok = false;
    }

    if (message.length < 10) {
        document.getElementById("ERRORmessage").textContent = "Your message must be at least 10 characters.";
        ok = false;
    }

    if (ok === false) {
        return;
    }

    let text = localStorage.getItem("eduMessages");
    let messages = [];
    if (text !== null) {
        messages = JSON.parse(text);
    }
    messages.push({ name: name, email: email, message: message });
    localStorage.setItem("eduMessages", JSON.stringify(messages));

    document.getElementById("messageSent").textContent = "Thank you, " + name + "! Your message has been saved.";
    contactForm.reset();
}

function renderCountdown() {
    let grid = document.getElementById("countdownGrid");
    if (grid === null) {
        return;
    }

    let subjects = getSubjects();
    let html = "";

    for (let i = 0; i < subjects.length; i++) {
        let s = subjects[i];
        let left = daysLeft(s.examDate);
        let level = s.difficulty.toLowerCase();
        let urgentClass = "";
        let statusText = left + " Days Left";

        if (left >= 0 && left <= 14) {
            urgentClass = " card-urgent";
        }

        if (left === 0) {
            statusText = "Exam is Today!";
        } else if (left < 0) {
            statusText = "Exam Completed";
        }

        html += "<div class='card" + urgentClass + "'>";
        html += "<h3>" + s.name + "</h3>";
        html += "<span class='badge badge-" + level + "'>" + s.difficulty + "</span>";
        html += "<p>Exam Date: <strong>" + s.examDate + "</strong></p>";
        html += "<div class='countdown-number'>" + statusText + "</div>";
        html += "</div>";
    }

    grid.innerHTML = html;
}

let currentDate = new Date();
let selectedDateStr = "";

function getcalenderNotes() {
    let text = localStorage.getItem("educalenderNotes");
    if (text === null) {
        return {};
    }
    return JSON.parse(text);
}

function savecalenderNotes(notes) {
    localStorage.setItem("educalenderNotes", JSON.stringify(notes));
}

function rendercalender() {
    let grid = document.getElementById("calenderGrid");
    let label = document.getElementById("monthYear");
    if (grid === null || label === null) {
        return;
    }

    let year = currentDate.getFullYear();
    let month = currentDate.getMonth();

    let months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    label.textContent = months[month] + " " + year;

    let firstDay = new Date(year, month, 1).getDay();
    let daysInMonth = new Date(year, month + 1, 0).getDate();
    let subjects = getSubjects();
    let notes = getcalenderNotes();

    let html = "";
    let dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    for (let i = 0; i < dayNames.length; i++) {
        html += "<div class='cal-day-header'>" + dayNames[i] + "</div>";
    }

    for (let i = 0; i < firstDay; i++) {
        html += "<div class='cal-cell cal-empty'></div>";
    }

    let today = new Date();

    for (let day = 1; day <= daysInMonth; day++) {
        let m = String(month + 1).padStart(2, "0");
        let d = String(day).padStart(2, "0");
        let dateStr = year + "-" + m + "-" + d;

        let examName = "";
        for (let j = 0; j < subjects.length; j++) {
            if (subjects[j].examDate === dateStr) {
                examName = subjects[j].name;
            }
        }

        let dayTasks = notes[dateStr] || [];

        let cellClass = "cal-cell";
        if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            cellClass += " cal-today";
        }
        if (examName !== "") {
            cellClass += " cal-exam";
        }
        if (selectedDateStr === dateStr) {
            cellClass += " cal-selected";
        }

        html += "<div class='" + cellClass + "' onclick=\"selectcalenderDate('" + dateStr + "')\">";
        html += "<strong>" + day + "</strong>";

        if (examName !== "") {
            html += "<span class='cal-exam-tag'>Exam: " + examName + "</span>";
        }

        if (dayTasks.length > 0) {
            html += "<span class='cal-note-tag'>" + dayTasks.length + " Study Task(s)</span>";
        }

        html += "</div>";
    }

    grid.innerHTML = html;
}

function selectcalenderDate(dateStr) {
    selectedDateStr = dateStr;
    rendercalender();

    let box = document.getElementById("dayDetailsBox");
    let title = document.getElementById("selectedDateTitle");
    let examsDiv = document.getElementById("selectedDateExams");
    let notesList = document.getElementById("dayNotesList");

    box.style.display = "block";
    title.textContent = "Schedule & Tasks for " + dateStr;

    let subjects = getSubjects();
    let examHtml = "";
    for (let i = 0; i < subjects.length; i++) {
        if (subjects[i].examDate === dateStr) {
            examHtml += "<p><span class='badge badge-hard'>Exam</span> <strong>" + subjects[i].name + "</strong> (" + subjects[i].difficulty + ")</p>";
        }
    }
    if (examHtml === "") {
        examHtml = "<p>No exams scheduled on this date.</p>";
    }
    examsDiv.innerHTML = examHtml;

    let notes = getcalenderNotes();
    let dayTasks = notes[dateStr] || [];
    let listHtml = "";

    for (let i = 0; i < dayTasks.length; i++) {
        listHtml += "<li>";
        listHtml += "<span>" + dayTasks[i] + "</span>";
        listHtml += "<button type='button' class='btn-remove' onclick='deleteDayNote(" + i + ")'>Delete</button>";
        listHtml += "</li>";
    }
    notesList.innerHTML = listHtml;
}

function saveDayNote() {
    if (selectedDateStr === "") {
        return;
    }

    let input = document.getElementById("dayNoteInput");
    let text = input.value.trim();
    if (text === "") {
        return;
    }

    let notes = getcalenderNotes();
    if (!notes[selectedDateStr]) {
        notes[selectedDateStr] = [];
    }
    notes[selectedDateStr].push(text);
    savecalenderNotes(notes);

    input.value = "";
    selectcalenderDate(selectedDateStr);
}

function deleteDayNote(index) {
    if (selectedDateStr === "") {
        return;
    }

    let notes = getcalenderNotes();
    if (notes[selectedDateStr]) {
        notes[selectedDateStr].splice(index, 1);
        if (notes[selectedDateStr].length === 0) {
            delete notes[selectedDateStr];
        }
        savecalenderNotes(notes);
        selectcalenderDate(selectedDateStr);
    }
}

function changeMonth(step) {
    currentDate.setMonth(currentDate.getMonth() + step);
    rendercalender();
}

window.onload = function () {
    if (typeof showSubjects === "function" && document.getElementById("subjectList")) {
        showSubjects();
    }
    if (typeof generateSchedule === "function") {
        generateSchedule();
    }
    renderCountdown();
    rendercalender();
};