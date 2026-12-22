// Alveera's JavaScript: FAQ accordion + study tips filter

// ----- FAQ accordion (how-it-works.html) -----
var questions = document.querySelectorAll(".faq-question");

questions.forEach(function (btn) {
    btn.addEventListener("click", function () {
        var answer = btn.nextElementSibling;
        var isOpen = btn.getAttribute("aria-expanded") === "true";

        answer.classList.toggle("hidden", isOpen);
        btn.setAttribute("aria-expanded", String(!isOpen));
    });
});

// ----- Tips filter (study-tips.html) -----
var filterButtons = document.querySelectorAll(".filter-btn");
var tipCards = document.querySelectorAll(".tip-card");

filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
        var filter = btn.dataset.filter;

        filterButtons.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");

        tipCards.forEach(function (card) {
            var show = filter === "all" || card.dataset.category === filter;
            card.classList.toggle("hidden", !show);
        });
    });
});