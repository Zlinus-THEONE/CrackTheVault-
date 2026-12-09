const click_SFX = new Audio("Assets/Click SFX.mp3");
const delete_SFX = new Audio("Assets/Delete SFX.mp3");
const enter_SFX = new Audio("Assets/Enter SFX.mp3");
const invalid_SFX = new Audio("Assets/Invalid SFX.mp3");

const win_SFX = new Audio("Assets/Win SFX.mp3");
const loss_SFX = new Audio("Assets/Loss SFX.mp3");
const restart_SFX = new Audio("Assets/Restart SFX.mp3");

const timer_SFX = new Audio("Assets/Timer SFX.mp3");
timer_SFX.loop = true;

let isPlaying = false;
let inIntro = false;
let digitIndex = 0;
let codeIndex = 0;

let userNumberCode_Array = [];
let userCode;
let ownedUserCode_Array = [false, false, false, false];

let randomNumberCode_Array = [];
let randomCode;
let ownedRandomCode_Array = [false, false, false, false];

let timer_h1 = document.getElementById("timer");
let secondsLeft = 60;
let milisecondsLeft = 60;

let message_div = document.getElementById("message-div");
let message1_h2 = document.getElementById("message1");
let message2_h2 = document.getElementById("message2");

let message_correct = document.getElementById("message-corrects");
let message_misplaced = document.getElementById("message-misplaced");
let message_incorrect = document.getElementById("message-incorrects");

let vault_div = document.getElementById("vault-div");
let intro_div = document.getElementById("intro-div");

let enter_button = document.getElementById("enter-but");
let restart_but = document.getElementById("restart-but");
let numbers_buttons = document.querySelectorAll(".numbers-button");

let correct = 0;
let totalCorrect = 0;

let incorrect = 0;
let totalIncorrect = 0;

let misplaced = 0;
let totalMisplaced = 0;

let attempts = 6;
let totalGuesses = 0;

let correct_h4 = document.getElementById("correct-h4");
let incorrect_h4 = document.getElementById("incorrect-h4");
let misplaced_h4 = document.getElementById("misplaced-h4");
let attempts_h3 = document.getElementById("attempts-h3");

let intro_video = document.getElementById("intro-vid");
let outcome_video = document.getElementById("outcome-vid");

vault_div.style.display = "none";
message_div.style.display = "flex";
message_div.classList.add("Appear");

outcome_video.muted = outcome_video.loop = true;
outcome_video.play();

restart_but.onclick = function () {
  if (!isPlaying && !inIntro) {
    inIntro = true;

    outcome_video.pause();
    outcome_video.muted = outcome_video.loop = false;

    AnimationManager(message_div, "Disappear");

    AnimationManager(intro_div, "Appear");
    message_div.style.position = "fixed";
    intro_div.style.display = "flex";
    intro_video.play();

    timer_h1.innerHTML = "TIME: <br /> 60.00s";

    GenerateRandomCode();
  }
};

function AnimationManager(Element, type) {
  Element.classList.remove("Appear", "Disappear");
  void Element.offsetWidth;

  Element.classList.add(type);

  Element.addEventListener(
    "animationend",
    () => {
      if (Element.id == "message-div" && type == "Disappear") {
        Element.style.display = "none";
        Element.style.position = "static";
        Element.classList.remove(type);
      }
    },
    { once: true },
  );
}

intro_video.addEventListener("ended", () => {
  vault_div.style.display = "flex";
  AnimationManager(vault_div, "Appear");
  intro_div.style.display = "none";

  isPlaying = true;
  inIntro = false;

  PlaySoundEffects(timer_SFX);
  timer_h1.style.color = "aliceblue";
  secondsLeft = 60;
  milisecondsLeft = 60;

  const countdown = setInterval(() => {
    milisecondsLeft--;

    if (milisecondsLeft <= 10) {
      timer_h1.innerHTML = `TIME: <br /> ${secondsLeft}.0${milisecondsLeft}s`;
    } else {
      timer_h1.innerHTML = `TIME: <br /> ${secondsLeft}.${milisecondsLeft}s`;
    }

    if (milisecondsLeft <= 0) {
      secondsLeft--;
      milisecondsLeft = 60;
    }

    if (secondsLeft <= 10) {
      timer_h1.style.color = "red";
    }

    if (secondsLeft <= 0 || !isPlaying) {
      clearInterval(countdown);
      timer_SFX.pause();

      timer_h1.innerHTML = `TIME: <br /> 00.00s`;

      if (isPlaying) {
        PlaySoundEffects(loss_SFX);

        outcome_video.src = "Assets/Videos/Explosion.mp4";
        outcome_video.play();

        DefaultAfterGame(
          "YOU LOSS! YOU FAILED YOUR PEOPLE",
          "The Code was: " + randomNumberCode_Array.join(""),
          "Assets/Videos/Explosion.mp4",
          loss_SFX,
        );
      }
    }
  }, 20);
});

//---------------------------- DIGIT BUTTON FUNCTIONALITY
numbers_buttons.forEach((button) => {
  button.onclick = function () {
    if (isPlaying) {
      KeyPadInputs(button.value);
    }
  };
});

//---------------------------- WHEN THE USER ENTERED A KEY
document.addEventListener("keydown", (event) => {
  if (event.key >= "0" && event.key <= "9") {
    KeyPadInputs(event.key);
  } else if (event.key == "Delete" || event.key == "Backspace") {
    KeyPadInputs("DEL");
  } else if (event.key == "Enter") {
    UserEnteredCode();
  }
});

enter_button.onclick = function () {
  UserEnteredCode();
};

//---------------------------- KEYBOARD FUNCTIONALITY (FOR DESKTOP & LAPTOP)
function KeyPadInputs(value) {
  if (isPlaying) {
    if (value == "*") {
      ClearCodeDigits();

      PlaySoundEffects(delete_SFX);
    } else if (value == "DEL" && digitIndex != 0) {
      let digitH2 = document.getElementById("digit" + digitIndex);
      userNumberCode_Array.pop(digitIndex);
      digitH2.innerText = "-";
      digitIndex--;

      PlaySoundEffects(delete_SFX);
    } else if (digitIndex != 4 && value != "DEL") {
      digitIndex++;
      let digitH2 = document.getElementById("digit" + digitIndex);
      digitH2.innerText = value;
      userNumberCode_Array.push(value);
    } else {
      PlaySoundEffects(invalid_SFX);
    }

    PlaySoundEffects(click_SFX);
  }
}

//---------------------------- WHEN THE USER ENTERED THE CODE
function UserEnteredCode() {
  if (!isPlaying) return;

  userCode = userNumberCode_Array.join("");
  randomCode = randomNumberCode_Array.join("");

  if (userNumberCode_Array.length == 4) {
    totalGuesses++;

    if (userCode == randomCode) {
      totalCorrect += 4;

      DefaultAfterGame(
        "YOU WON! GOOD JOB COMRADE",
        "The Code is: " + randomCode,
        "Assets/Videos/Superman.mp4",
        win_SFX,
      );
    } else {
      for (let i = 0; i < 4; i++) {
        if (userNumberCode_Array[i] == randomNumberCode_Array[i]) {
          ownedUserCode_Array[i] = true;
          ownedRandomCode_Array[i] = true;
          correct++;
          totalCorrect++;
          document.getElementById("digit" + [i + 1]).style.color = "#4eed53";
        } else {
          document.getElementById("digit" + [i + 1]).style.color = " #c91212";
        }
      }

      if (attempts == 0) {
        DefaultAfterGame(
          "YOU LOSS! YOU FAILED YOUR PEOPLE",
          "The Code was: " + randomCode,
          "Assets/Videos/Explosion.mp4",
          loss_SFX,
        );
      }

      for (let i = 0; i < 4; i++) {
        if (ownedUserCode_Array[i]) {
          continue;
        }

        for (let j = 0; j < 4; j++) {
          if (
            userNumberCode_Array[i] == randomNumberCode_Array[j] &&
            !ownedRandomCode_Array[j]
          ) {
            ownedRandomCode_Array[j] = true;
            misplaced++;
            totalMisplaced++;
            document.getElementById("digit" + [i + 1]).style.color = " #ff8f10";
            break;
          }
        }
      }

      incorrect = 4 - (correct + misplaced);
      totalIncorrect += incorrect;

      attempts--;
      codeIndex++;

      if (codeIndex > 1) {
        document.getElementById("code" + [codeIndex - 1]).style.color =
          "aliceblue";
      }

      let code_h2 = document.getElementById("code" + codeIndex);
      code_h2.innerText = `${codeIndex}.) ${userCode}`;
      code_h2.style.color = "Yellow";
    }

    correct_h4.innerText = "Correct: " + correct;
    incorrect_h4.innerText = "Incorrect: " + incorrect;
    misplaced_h4.innerText = "Misplaced: " + misplaced;
    attempts_h3.innerText = "Attempts: " + attempts;

    PlaySoundEffects(enter_SFX);

    ClearCodeDigits();
  } else {
    PlaySoundEffects(invalid_SFX);
  }
}

//---------------------------- GENERATE A NEW RANDOM CODE AND RESETS THE GAME
function GenerateRandomCode() {
  randomNumberCode_Array.length = 0;
  attempts = 6;
  totalGuesses = 0;
  codeIndex = 0;

  totalCorrect = totalIncorrect = totalMisplaced = 0;

  ClearCodeDigits();

  for (i = 1; i <= 4; i++) {
    document.getElementById("digit" + i).style.color = "aliceblue";
  }

  for (i = 1; i <= 6; i++) {
    let codeH3 = document.getElementById("code" + i);
    codeH3.style.color = "aliceblue";
    codeH3.innerText = `${i}.) ____`;
  }

  randomNumberCode_Array = [
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 10),
  ];

  console.log(randomNumberCode_Array);
}

//---------------------------- CLEARS THE DIGITS AND RESETS CERTAIN ARRAYS AND NUMBERS
function ClearCodeDigits() {
  for (let i = digitIndex; i > 0; i--) {
    let digitH2 = document.getElementById("digit" + i);
    digitH2.innerText = "-";
  }

  userNumberCode_Array.length = 0;
  ownedUserCode_Array = [false, false, false, false];
  ownedRandomCode_Array = [false, false, false, false];

  digitIndex = correct = incorrect = misplaced = 0;
}

function DefaultAfterGame(outcome, message, src, sfx) {
  isPlaying = false;
  PlaySoundEffects(sfx);

  outcome_video.src = src;
  outcome_video.play();

  vault_div.style.display = "none";

  message_div.style.display = "flex";
  AnimationManager(message_div, "Appear");

  message1_h2.innerText = outcome;
  message2_h2.innerText = message;

  message_correct.innerText = totalCorrect;
  message_misplaced.innerText = totalMisplaced;
  message_incorrect.innerText = totalIncorrect;

  console.log(totalCorrect);
  console.log(totalIncorrect);
  console.log(totalMisplaced);

  let successRate =
    totalGuesses > 0
      ? Math.floor(
          ((totalCorrect + totalMisplaced * 0.5) / (totalGuesses * 4)) * 100,
        )
      : 0;

  if (outcome == "YOU WON! GOOD JOB COMRADE" || totalCorrect < totalIncorrect) {
    document.getElementById("message3").innerText =
      `SUCCESS RATE: ${successRate}%`;
  } else {
    document.getElementById("message3").innerText =
      `SUCCESS RATE: ${100 - successRate}%`;
  }
}

//---------------------------- PLAYS A SOUND WHILE RESETING THE STARTING TIME
function PlaySoundEffects(SFX) {
  SFX.currentTime = 0;
  SFX.play();
}
