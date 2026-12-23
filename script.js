function getSubjects() {
    let text = localStorage.getItem("eduSubjects");

    if (text === null) {
        return [];
    }

    return JSON.parse(text);
}

function saveSubjects(subjects) {
    let text = JSON.stringify(subjects);
    localStorage.setItem("eduSubjects", text);
}

function daysLeft(examDate) {
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let exam = new Date(examDate + "T00:00");

    let ms = exam - today;
    let oneDay = 1000 * 60 * 60 * 24;
    return Math.round(ms / oneDay);
}

let subjectForm = document.getElementById("formsubject");
let editIndex = -1;

if (subjectForm !== null) {
    subjectForm.onsubmit = saveSubject;

    let saved = localStorage.getItem("editIndex");

    if (saved !== null) {
        editIndex = Number(saved);
        localStorage.removeItem("editIndex");

        let subjects = getSubjects();
        let s = subjects[editIndex];
        document.getElementById("Subjectname").value = s.name;
        document.getElementById("Dateofexam").value = s.examDate;
        document.getElementById("Levels").value = s.difficulty;
        document.getElementById("hours").value = s.weeklyHours;

        document.getElementById("Titleofform").textContent = "Edit Subject";
        document.getElementById("savebtn").textContent = "Update Subject";
    }
}

function saveSubject(event) {
    event.preventDefault();

    let name = document.getElementById("Subjectname").value.trim();
    let date = document.getElementById("Dateofexam").value;
    let difficulty = document.getElementById("Levels").value;
    let hours = document.getElementById("hours").value;

    document.getElementById("ERRORname").textContent = "";
    document.getElementById("ERRORdate").textContent = "";
    document.getElementById("ERRORlevels").textContent = "";
    document.getElementById("ERRORhours").textContent = "";
    document.getElementById("messageSuccessful").textContent = "";

    let ok = true;

    if (name === "") {
        document.getElementById("ERRORname").textContent = "Please enter a subject name.";
        ok = false;
    }

    if (date === "") {
        document.getElementById("ERRORdate").textContent = "Please choose an exam date.";
        ok = false;
    } else if (daysLeft(date) < 0) {
        document.getElementById("ERRORdate").textContent = "Exam date cannot be in the past.";
        ok = false;
    }

    if (difficulty === "") {
        document.getElementById("ERRORlevels").textContent = "Please choose a difficulty.";
        ok = false;
    }

    if (hours === "" || Number(hours) < 1 || Number(hours) > 40) {
        document.getElementById("ERRORhours").textContent = "Enter hours between 1 and 40.";
        ok = false;
    }

    if (ok === false) {
        return;
    }

    let subjects = getSubjects();

    if (editIndex === -1) {
        let subject = {
            id: Date.now(),
            name: name,
            examDate: date,
            difficulty: difficulty,
            weeklyHours: Number(hours),
            topics: []
        };
        subjects.push(subject);
        saveSubjects(subjects);

        let message = document.getElementById("messageSuccessful");
        message.textContent = name + " was saved!";
        message.className = "success";
        subjectForm.reset();
    } else {
        subjects[editIndex].name = name;
        subjects[editIndex].examDate = date;
        subjects[editIndex].difficulty = difficulty;
        subjects[editIndex].weeklyHours = Number(hours);
        saveSubjects(subjects);

        window.location.href = "mysubjects.html";
    }
}

let subjectList = document.getElementById("subjectList");

if (subjectList !== null) {
    showSubjects();
}

function showSubjects() {
    let subjects = getSubjects();

    if (subjects.length === 0) {
        subjectList.innerHTML = "<p>No subjects yet. <a href='add-subject.html'>Add one here</a>.</p>";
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