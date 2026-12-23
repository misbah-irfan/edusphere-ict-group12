function getSubjects() {
    let text = localStorage.getItem("eduSubjects");
main
    return JSON.parse(text);
}

function saveSubjects(subjects) {
 main
}

function daysLeft(examDate) {
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let exam = new Date(examDate + "T00:00");
 main
    let ms = exam - today;
    let oneDay = 1000 * 60 * 60 * 24;
    return Math.round(ms / oneDay);
}

 main
        return;
    }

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
}; main
