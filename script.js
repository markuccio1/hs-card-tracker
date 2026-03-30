const TOTAL_ROUNDS = 10;
const STORAGE_KEY = "hs-memory-achievements-v1";
const CARD_DATA_URL = "https://api.hearthstonejson.com/v1/latest/enUS/cards.json";

const fallbackCards = [
  { id: "EX1_116", name: "Leeroy Jenkins", description: "Charge. Battlecry: Summon two 1/1 Whelps for your opponent." },
  { id: "CS2_029", name: "Fireball", description: "Deal 6 damage." },
  { id: "EX1_622", name: "Shadow Word: Death", description: "Destroy a minion with 5 or more Attack." },
  { id: "EX1_238", name: "Lightning Bolt", description: "Deal 3 damage. Overload: (1)." },
  { id: "EX1_246", name: "Hex", description: "Transform a minion into a 0/1 Frog with Taunt." },
  { id: "EX1_169", name: "Innervate", description: "Gain 1 Mana Crystal this turn only." },
  { id: "EX1_383", name: "Tirion Fordring", description: "Divine Shield. Taunt. Deathrattle: Equip a 5/3 Ashbringer." },
  { id: "EX1_287", name: "Counterspell", description: "Secret: When your opponent casts a spell, Counter it." },
  { id: "CS2_073", name: "Cold Blood", description: "Give a minion +2 Attack. Combo: +4 Attack instead." },
  { id: "EX1_012", name: "Bloodmage Thalnos", description: "Spell Damage +1. Deathrattle: Draw a card." }
];

const roundText = document.getElementById("roundText");
const scoreText = document.getElementById("scoreText");
const cornerScoreText = document.getElementById("cornerScoreText");
const streakText = document.getElementById("streakText");
const promptType = document.getElementById("promptType");
const cardImage = document.getElementById("cardImage");
const nameMask = document.getElementById("nameMask");
const guessForm = document.getElementById("guessForm");
const guessInput = document.getElementById("guessInput");
const skipBtn = document.getElementById("skipBtn");
const questionTracker = document.getElementById("questionTracker");
const feedback = document.getElementById("feedback");
const achievementsList = document.getElementById("achievementsList");
const newGameBtn = document.getElementById("newGameBtn");

let gameDeck = [];
let round = 0;
let score = 0;
let streak = 0;
let answeredCount = 0;
let skippedCount = 0;
let currentCard = null;
let cardPool = [];

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getCardImageUrl(cardId) {
  return `https://art.hearthstonejson.com/v1/render/latest/enUS/256x/${cardId}.png`;
}

function cleanCardText(text) {
  if (!text) return "";
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/\[x\]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function loadCardPool() {
  try {
    const response = await fetch(CARD_DATA_URL);
    if (!response.ok) {
      throw new Error(`Card data request failed: ${response.status}`);
    }

    const data = await response.json();
    const allowedCardTypes = new Set(["MINION", "SPELL", "WEAPON", "LOCATION", "HERO"]);
    const normalizedCards = data
      .filter(
        (card) =>
          card &&
          card.id &&
          card.name &&
          card.collectible === true &&
          allowedCardTypes.has(card.type)
      )
      .map((card) => ({
        id: card.id,
        name: card.name.trim(),
        description: cleanCardText(card.text)
      }));

    const uniqueById = new Map();
    normalizedCards.forEach((card) => {
      if (!uniqueById.has(card.id)) {
        uniqueById.set(card.id, card);
      }
    });

    const cards = [...uniqueById.values()].filter((card) => card.name.length > 0);
    if (cards.length < TOTAL_ROUNDS) {
      throw new Error("Not enough official cards to start game");
    }

    cardPool = cards;
    feedback.textContent = `Loaded ${cardPool.length} official cards.`;
  } catch (error) {
    cardPool = fallbackCards;
    feedback.textContent = "Could not load official card DB. Using fallback card set.";
  }
}

function loadAchievements() {
  const defaultState = {
    totalPoints: 0,
    gamesPlayed: 0,
    bestScore: 0,
    highestStreak: 0,
    perfectGames: 0
  };

  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...defaultState, ...parsed };
  } catch (error) {
    return defaultState;
  }
}

function saveAchievements(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderAchievements() {
  const data = loadAchievements();
  const unlocked = [];

  if (data.gamesPlayed >= 1) unlocked.push("First Run: Finished your first game");
  if (data.totalPoints >= 25) unlocked.push("Collector: Reached 25 total points");
  if (data.bestScore >= 8) unlocked.push("Lore Master: Scored 8+ in a game");
  if (data.highestStreak >= 4) unlocked.push("Win Streak: 4 correct in a row");
  if (data.perfectGames >= 1) unlocked.push("Legend: Perfect 10/10 game");

  achievementsList.innerHTML = "";

  const stats = [
    `Total points: ${data.totalPoints}`,
    `Games played: ${data.gamesPlayed}`,
    `Best score: ${data.bestScore}`,
    `Highest streak: ${data.highestStreak}`,
    `Perfect games: ${data.perfectGames}`
  ];

  stats.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    achievementsList.appendChild(li);
  });

  if (unlocked.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No badges unlocked yet.";
    achievementsList.appendChild(li);
  } else {
    unlocked.forEach((badge) => {
      const li = document.createElement("li");
      li.textContent = `Unlocked: ${badge}`;
      achievementsList.appendChild(li);
    });
  }
}

function updateBoard() {
  roundText.textContent = `${round} / ${TOTAL_ROUNDS}`;
  scoreText.textContent = `${score}/${TOTAL_ROUNDS}`;
  cornerScoreText.textContent = `${score}/${TOTAL_ROUNDS}`;
  streakText.textContent = `${streak}`;
  questionTracker.textContent = `Answered: ${answeredCount} | Skipped: ${skippedCount} | Completed: ${round}/${TOTAL_ROUNDS}`;
}

function nextRound() {
  if (round >= TOTAL_ROUNDS) {
    endGame();
    return;
  }

  currentCard = gameDeck[round];
  promptType.textContent = "Name";
  cardImage.src = getCardImageUrl(currentCard.id);
  cardImage.alt = "Hearthstone card to guess";
  nameMask.parentElement.classList.add("hide-name");
  feedback.textContent = "";
  guessInput.value = "";
  guessInput.focus();
}

function checkAnswer(answer) {
  const guess = normalize(answer);
  const target = normalize(currentCard.name);

  return guess === target;
}

function endGame() {
  guessInput.disabled = true;
  document.getElementById("submitBtn").disabled = true;
  skipBtn.disabled = true;

  const data = loadAchievements();
  data.totalPoints += score;
  data.gamesPlayed += 1;
  data.bestScore = Math.max(data.bestScore, score);
  data.highestStreak = Math.max(data.highestStreak, streak);
  if (score === TOTAL_ROUNDS) {
    data.perfectGames += 1;
  }
  saveAchievements(data);
  renderAchievements();

  feedback.textContent = `Game over! Final score: ${score}/${TOTAL_ROUNDS}. Press "Start New Game" to play again.`;
}

function startGame() {
  if (cardPool.length < TOTAL_ROUNDS) {
    feedback.textContent = "Card database is still loading. Try again in a moment.";
    return;
  }

  gameDeck = shuffle(cardPool).slice(0, TOTAL_ROUNDS);
  round = 0;
  score = 0;
  streak = 0;
  answeredCount = 0;
  skippedCount = 0;
  currentCard = null;

  guessInput.disabled = false;
  document.getElementById("submitBtn").disabled = false;
  skipBtn.disabled = false;

  updateBoard();
  nextRound();
}

guessForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!currentCard) return;

  const input = guessInput.value;
  const isCorrect = checkAnswer(input);
  answeredCount += 1;

  if (isCorrect) {
    score += 1;
    streak += 1;
    feedback.textContent = "Correct! +1 point";
  } else {
    streak = 0;
    const answerText = currentCard.name;
    feedback.textContent = `Not quite. Correct answer: ${answerText}`;
  }

  round += 1;
  updateBoard();

  if (round >= TOTAL_ROUNDS) {
    setTimeout(endGame, 700);
  } else {
    setTimeout(nextRound, 700);
  }
});

skipBtn.addEventListener("click", () => {
  if (!currentCard) return;

  streak = 0;
  skippedCount += 1;
  round += 1;
  updateBoard();
  feedback.textContent = `Skipped. Correct answer: ${currentCard.name}`;

  if (round >= TOTAL_ROUNDS) {
    setTimeout(endGame, 700);
  } else {
    setTimeout(nextRound, 700);
  }
});

newGameBtn.addEventListener("click", startGame);

renderAchievements();
loadCardPool().then(() => {
  startGame();
});
