const questions = [
  {
    prompt: "In what year did BYU win its consensus national championship?",
    answers: ["1984"],
    displayAnswer: "1984"
  },
  {
    prompt: "What is the name of BYU's home football stadium?",
    answers: ["lavell edwards stadium", "lavell edwards"],
    displayAnswer: "LaVell Edwards Stadium"
  },
  {
    prompt: "Which conference did BYU begin competing in during the 2023 season?",
    answers: ["big 12", "big twelve", "big xii"],
    displayAnswer: "The Big 12 Conference"
  },
  {
    prompt: "Who was BYU's head coach during its 1984 national championship season?",
    answers: ["lavell edwards", "lavell"],
    displayAnswer: "LaVell Edwards"
  },
  {
    prompt: "Which BYU quarterback won the Heisman Trophy?",
    answers: ["ty detmer", "detmer"],
    displayAnswer: "Ty Detmer"
  },
  {
    prompt: "In what year did Ty Detmer win the Heisman Trophy?",
    answers: ["1990"],
    displayAnswer: "1990"
  },
  {
    prompt: "Which team did BYU defeat 24–17 in the 1984 Holiday Bowl?",
    answers: ["michigan", "michigan wolverines", "the michigan wolverines"],
    displayAnswer: "Michigan"
  },
  {
    prompt: "What nickname is commonly used for BYU's rivalry game against Utah?",
    answers: ["holy war", "the holy war"],
    displayAnswer: "The Holy War"
  },
  {
    prompt: "How many conference championships has BYU won, according to the article? Enter a number.",
    answers: ["23", "twenty three", "twenty-three"],
    displayAnswer: "23"
  },
  {
    prompt: "Which conference did BYU compete in from 1962 through 1998?",
    answers: ["western athletic conference", "wac"],
    displayAnswer: "The Western Athletic Conference (WAC)"
  }
];

const questionCount = questions.length;
const secondsPerQuestion = 20;
const timerEl = document.querySelector('#timer');
const timerCard = document.querySelector('.timer-card');
const scoreEl = document.querySelector('#score');
const countEl = document.querySelector('#question-count');
const progressEl = document.querySelector('#progress-blocks');
const startScreen = document.querySelector('#start-screen');
const playScreen = document.querySelector('#play-screen');
const resultScreen = document.querySelector('#result-screen');
const startButton = document.querySelector('#start-button');
const playAgainButton = document.querySelector('#play-again-button');
const questionKicker = document.querySelector('#prompt-kicker');
const questionText = document.querySelector('#question-text');
const answerForm = document.querySelector('#answer-form');
const answerInput = document.querySelector('#answer-input');
const submitButton = document.querySelector('#submit-button');
const feedbackEl = document.querySelector('#feedback');
const resultTitle = document.querySelector('#result-title');
const resultCopy = document.querySelector('#result-copy');

let questionOrder = [];
let questionIndex = 0;
let score = 0;
let secondsLeft = secondsPerQuestion;
let timerId = null;
let waitingForNext = false;

function normalize(answer) {
  return answer.toLocaleLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawProgress() {
  progressEl.replaceChildren();
  for (let i = 0; i < questionCount; i += 1) {
    const block = document.createElement('span');
    block.className = 'progress-block';
    if (i < questionIndex) block.classList.add('is-done');
    if (i === questionIndex && questionIndex < questionCount) block.classList.add('is-current');
    block.setAttribute('aria-hidden', 'true');
    progressEl.append(block);
  }
  progressEl.setAttribute('aria-valuenow', String(questionIndex));
}

function startGame() {
  window.clearInterval(timerId);
  questionOrder = shuffle(questions.map((_, index) => index));
  questionIndex = 0;
  score = 0;
  waitingForNext = false;
  scoreEl.textContent = '0';
  startScreen.hidden = true;
  resultScreen.hidden = true;
  playScreen.hidden = false;
  renderQuestion();
}

function renderQuestion() {
  if (questionIndex >= questionCount) {
    finishGame();
    return;
  }
  const question = questions[questionOrder[questionIndex]];
  secondsLeft = secondsPerQuestion;
  waitingForNext = false;
  timerCard.classList.remove('is-low');
  timerEl.textContent = String(secondsLeft);
  countEl.textContent = `QUESTION ${questionIndex + 1} OF ${questionCount}`;
  questionKicker.textContent = `QUESTION ${String(questionIndex + 1).padStart(2, '0')}`;
  questionText.textContent = question.prompt;
  feedbackEl.textContent = 'Type your answer and submit before time runs out.';
  feedbackEl.className = 'feedback';
  answerInput.value = '';
  answerInput.disabled = false;
  submitButton.disabled = false;
  drawProgress();
  questionText.focus({ preventScroll: true });
  window.clearInterval(timerId);
  timerId = window.setInterval(tick, 1000);
}

function tick() {
  secondsLeft -= 1;
  timerEl.textContent = String(secondsLeft);
  if (secondsLeft <= 5) timerCard.classList.add('is-low');
  if (secondsLeft <= 0) {
    window.clearInterval(timerId);
    lockAnswer('timeout');
  }
}

function lockAnswer(outcome) {
  if (waitingForNext) return;
  waitingForNext = true;
  window.clearInterval(timerId);
  answerInput.disabled = true;
  submitButton.disabled = true;
  const question = questions[questionOrder[questionIndex]];
  if (outcome === 'correct') {
    score += 1;
    scoreEl.textContent = String(score);
    feedbackEl.textContent = 'Correct!';
    feedbackEl.className = 'feedback is-correct';
  } else if (outcome === 'timeout') {
    feedbackEl.textContent = `Time is up. Answer: ${question.displayAnswer}.`;
    feedbackEl.className = 'feedback is-timeout';
  } else {
    feedbackEl.textContent = `Not quite. Answer: ${question.displayAnswer}.`;
    feedbackEl.className = 'feedback is-wrong';
  }
  window.setTimeout(() => {
    questionIndex += 1;
    renderQuestion();
  }, outcome === 'correct' ? 850 : 1450);
}

function finishGame() {
  window.clearInterval(timerId);
  drawProgress();
  playScreen.hidden = true;
  resultScreen.hidden = false;
  countEl.textContent = 'ROUND COMPLETE';
  timerEl.textContent = '—';
  timerCard.classList.remove('is-low');
  resultTitle.textContent = score === questionCount ? 'Perfect round!' : score >= 7 ? 'Strong showing!' : 'Good effort!';
  resultCopy.textContent = `You scored ${score} out of ${questionCount}. Play again for a new question order.`;
  progressEl.setAttribute('aria-valuenow', String(questionCount));
  playAgainButton.focus({ preventScroll: true });
}

answerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (waitingForNext) return;
  const question = questions[questionOrder[questionIndex]];
  const submitted = normalize(answerInput.value);
  if (!submitted) {
    feedbackEl.textContent = 'Enter an answer first.';
    feedbackEl.className = 'feedback';
    answerInput.focus();
    return;
  }
  const accepted = question.answers.some((answer) => normalize(answer) === submitted);
  lockAnswer(accepted ? 'correct' : 'wrong');
});

startButton.addEventListener('click', startGame);
playAgainButton.addEventListener('click', startGame);
drawProgress();
