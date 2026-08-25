const notesInput = document.querySelector("#notes");
const noteCount = document.querySelector("#note-count");
const makeQuizButton = document.querySelector("#make-quiz");
const quizSection = document.querySelector("#quiz-section");
const questionsContainer = document.querySelector("#questions");
const questionTotal = document.querySelector("#question-total");
const submitButton = document.querySelector("#submit-answers");
const results = document.querySelector("#results");
const errorMessage = document.querySelector("#error-message");
const tryAgainButton = document.querySelector("#try-again");

let quizQuestions = [];

notesInput.addEventListener("input", () => {
  const count = notesInput.value.length;
  noteCount.textContent = `${count.toLocaleString()} character${count === 1 ? "" : "s"}`;
});

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function cleanSentence(sentence) {
  return sentence.replace(/^[\s\d•*#-]+/, "").replace(/\s+/g, " ").trim();
}

function buildQuestions(notes) {
  const sentences = notes.split(/(?<=[.!?])\s+|\n+/).map(cleanSentence).filter((sentence) => sentence.length > 35);
  const candidates = sentences.filter((sentence) => /\b(is|are|was|were|means|refers to|called|known as)\b/i.test(sentence));
  const source = candidates.length ? candidates : sentences;
  const selected = shuffle(source).slice(0, Math.min(5, source.length));
  const answerPool = selected.map((sentence) => sentence.match(/\b(?:is|are|was|were|means|refers to|called|known as)\s+(.+?)(?:[.!?]|$)/i)?.[1]?.trim() || sentence.split(/[,;:]/)[0].trim());

  return selected.map((sentence, index) => {
    const match = sentence.match(/^(.*?\b(?:is|are|was|were|means|refers to|called|known as)\s+)(.+?)([.!?]?)$/i);
    const answer = match ? match[2].trim() : sentence.split(/[.!?]/)[0].trim();
    const prompt = match ? `${match[1]}_____ ${match[3]}` : `Which statement is found in the notes?`;
    const distractors = shuffle(answerPool.filter((item, itemIndex) => itemIndex !== index && item !== answer)).slice(0, 3);
    const options = shuffle([answer, ...distractors]);
    return { prompt, answer, options };
  });
}

function renderQuiz() {
  questionsContainer.innerHTML = quizQuestions.map((question, questionIndex) => `
    <article class="question-card" data-question="${questionIndex}">
      <div class="question-label">QUESTION ${String(questionIndex + 1).padStart(2, "0")}</div>
      <h3>${question.prompt}</h3>
      <div class="answers">
        ${question.options.map((option, optionIndex) => `<button class="answer-option" type="button" data-option="${optionIndex}"><span class="answer-letter">${String.fromCharCode(65 + optionIndex)}</span><span>${option}</span></button>`).join("")}
      </div>
    </article>
  `).join("");
  questionsContainer.querySelectorAll(".answer-option").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".question-card");
      card.querySelectorAll(".answer-option").forEach((option) => option.classList.remove("selected"));
      button.classList.add("selected");
    });
  });
}

makeQuizButton.addEventListener("click", () => {
  errorMessage.textContent = "";
  quizQuestions = buildQuestions(notesInput.value);
  if (quizQuestions.length < 2) {
    errorMessage.textContent = "Add at least two clear sentences so there is enough to quiz you on.";
    return;
  }
  questionTotal.textContent = `${quizQuestions.length} questions`;
  renderQuiz();
  results.classList.add("hidden");
  quizSection.classList.remove("hidden");
  quizSection.scrollIntoView({ behavior: "smooth", block: "start" });
});

submitButton.addEventListener("click", () => {
  let score = 0;
  quizQuestions.forEach((question, questionIndex) => {
    const card = questionsContainer.querySelector(`[data-question="${questionIndex}"]`);
    const selected = card.querySelector(".selected");
    const selectedAnswer = selected?.querySelector("span:last-child")?.textContent;
    card.querySelectorAll(".answer-option").forEach((option) => {
      option.disabled = true;
      const optionText = option.querySelector("span:last-child").textContent;
      if (optionText === question.answer) option.classList.add("correct");
      if (option === selected && selectedAnswer !== question.answer) option.classList.add("incorrect");
    });
    if (selectedAnswer === question.answer) score += 1;
  });
  document.querySelector("#score").textContent = `${score}/${quizQuestions.length}`;
  document.querySelector("#result-title").textContent = score === quizQuestions.length ? "Perfect recall." : score >= quizQuestions.length / 2 ? "Good thinking." : "Keep going.";
  document.querySelector("#result-message").textContent = `${score === quizQuestions.length ? "You nailed every question." : "Review the highlighted answers, then give it another pass."} You scored ${score} out of ${quizQuestions.length}.`;
  results.classList.remove("hidden");
  results.scrollIntoView({ behavior: "smooth", block: "center" });
});

tryAgainButton.addEventListener("click", () => {
  notesInput.focus();
  results.classList.add("hidden");
  quizSection.classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});