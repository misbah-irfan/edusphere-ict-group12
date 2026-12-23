document.addEventListener("DOMContentLoaded", function () {
    const questions = document.querySelectorAll(".faq-question");

    questions.forEach(function (btn) {
        btn.addEventListener("click", function () {
            const answer = btn.nextElementSibling;
            if (!answer) return;

            const isOpen = btn.getAttribute("aria-expanded") === "true";
            answer.style.display = isOpen ? "none" : "block";
            btn.setAttribute("aria-expanded", String(!isOpen));
        });
    });

    const filterButtons = document.querySelectorAll(".filter-btn");
    const tipCards = document.querySelectorAll(".tip-card");

    filterButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            const filter = btn.dataset.filter;

            filterButtons.forEach(function (b) {
                b.classList.remove("active");
                b.classList.add("btn-light");
            });

            btn.classList.add("active");
            btn.classList.remove("btn-light");

            tipCards.forEach(function (card) {
                const show = filter === "all" || card.dataset.category === filter;
                card.style.display = show ? "block" : "none";
            });
        });
    });
});