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

function loadDemoSubjects() {
    let demo = [
        {
            id: 1,
            name: "Applied Physics",
            examDate: "2026-12-24",
            difficulty: "Hard",
            weeklyHours: 8,
            topics: []
        },
        {
            id: 2,
            name: "C Programming",
            examDate: "2026-12-30",
            difficulty: "Medium",
            weeklyHours: 6,
            topics: []
        },
        {
            id: 3,
            name: "ICT Lab",
            examDate: "2027-01-08",
            difficulty: "Easy",
            weeklyHours: 4,
            topics: []
        }
    ];
    saveSubjects(demo);
    generateSchedule();
    renderCountdown();
    rendercalender();
}

/* ==========================================
   MISBAH'S SECTION
   ========================================== */

function generateSchedule() {
    let tbody = document.getElementById("scheduleBody");
    let dailyBody = document.getElementById("dailyPlanBody");
    if (tbody === null) {
        return;
    }

    let subjects = getSubjects();
    let daysInput = document.getElementById("planDays");
    let hoursInput = document.getElementById("dailyHours");
    let headerCol = document.getElementById("hoursColHeader");

    let numDays = Number(daysInput.value);
    let hoursPerDay = Number(hoursInput.value);

    if (numDays < 1 || isNaN(numDays)) {
        numDays = 7;
        daysInput.value = 7;
    }

    if (hoursPerDay < 1 || isNaN(hoursPerDay)) {
        hoursPerDay = 3;
        hoursInput.value = 3;
    }

    let totalHours = numDays * hoursPerDay;
    headerCol.textContent = "Total Allocated Hours (" + numDays + " Days)";

    if (subjects.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6'>No subjects found. Click <strong>Load Sample Subjects</strong> above to test, or add subjects from the Add Subject page.</td></tr>";
        if (dailyBody !== null) {
            dailyBody.innerHTML = "<tr><td colspan='3'>No timetable available until subjects are added.</td></tr>";
        }
        return;
    }

    let weights = [];
    let totalWeight = 0;

    for (let i = 0; i < subjects.length; i++) {
        let s = subjects[i];
        let w = 1;

        if (s.difficulty === "Medium") {
            w = 2;
        } else if (s.difficulty === "Hard") {
            w = 3;
        }

        let left = daysLeft(s.examDate);
        if (left >= 0 && left <= 14) {
            w = w + 2;
        }

        weights.push(w);
        totalWeight = totalWeight + w;
    }

    let html = "";
    for (let i = 0; i < subjects.length; i++) {
        let s = subjects[i];
        let left = daysLeft(s.examDate);
        let level = s.difficulty.toLowerCase();
        let allocated = ((weights[i] / totalWeight) * totalHours).toFixed(1);

        let leftText = left + " days";
        if (left === 0) {
            leftText = "Today";
        } else if (left < 0) {
            leftText = "Finished";
        }

        html += "<tr>";
        html += "<td><strong>" + s.name + "</strong></td>";
        html += "<td><span class='badge badge-" + level + "'>" + s.difficulty + "</span></td>";
        html += "<td>" + s.examDate + "</td>";
        html += "<td>" + leftText + "</td>";
        html += "<td>" + weights[i] + "</td>";
        html += "<td><strong>" + allocated + " hrs</strong></td>";
        html += "</tr>";
    }
    tbody.innerHTML = html;

    if (dailyBody !== null) {
        let dailyHtml = "";
        let startDate = new Date();

        for (let d = 1; d <= numDays; d++) {
            let currentDayDate = new Date(startDate);
            currentDayDate.setDate(startDate.getDate() + (d - 1));
            let dateLabel = currentDayDate.toDateString();

            let tasks = [];
            for (let j = 0; j < subjects.length; j++) {
                let dailySubHours = ((weights[j] / totalWeight) * hoursPerDay).toFixed(1);
                tasks.push(subjects[j].name + " (" + dailySubHours + " hrs)");
            }

            dailyHtml += "<tr>";
            dailyHtml += "<td><strong>Day " + d + "</strong></td>";
            dailyHtml += "<td>" + dateLabel + "</td>";
            dailyHtml += "<td>" + tasks.join("  |  ") + "</td>";
            dailyHtml += "</tr>";
        }

        dailyBody.innerHTML = dailyHtml;
    }
}

function renderCountdown() {
    let grid = document.getElementById("countdownGrid");
    if (grid === null) {
        return;
    }

    let subjects = getSubjects();

    if (subjects.length === 0) {
        grid.innerHTML = "<div class='empty-box'><p>No subjects added yet. Add subjects first or load sample subjects on the Weekly Schedule page.</p></div>";
        return;
    }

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
    generateSchedule();
    renderCountdown();
    rendercalender();
};