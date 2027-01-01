import { firebaseConfig } from "./firebase-config.js";
import { curriculum, findUnit } from "./curriculum.js";

const $ = selector => document.querySelector(selector);
const SDK = "https://www.gstatic.com/firebasejs/11.10.0/firebase-";

function showScreen(id) {
  for (const screen of ["loading", "authGate", "profileSetup", "app"]) $("#" + screen).hidden = screen !== id;
}

let appSdk, authSdk, storeSdk;
try {
  [appSdk, authSdk, storeSdk] = await Promise.all(["app", "auth", "firestore"].map(name => import(SDK + name + ".js")));
} catch (error) {
  $("#loading").textContent = "LearnLoop couldn't load. Check your connection and reload the page.";
  throw error;
}

const firebase = appSdk.initializeApp(firebaseConfig);
const auth = authSdk.getAuth(firebase);
const db = storeSdk.getFirestore(firebase);

let user = null, grade = 7, subject = "Mathematics", signingUp = false;
let turns = [];      // the current conversation, sent with each question
let chatId = 0;      // changes on reset, so late replies are dropped
let unitId = "";       // the unit chosen from the curriculum
let quiz = [], questionIndex = 0, score = 0, answered = false, quizId = 0;

const authErrors = {
  "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
  "auth/unauthorized-domain": "This web address isn't authorized for sign-in yet.",
  "auth/network-request-failed": "A network error interrupted sign-in. Check your connection."
};
function authMessage(text, isError = false) {
  $("#authMessage").textContent = text;
  $("#authMessage").classList.toggle("error", isError);
}
const showAuthError = error => authMessage(authErrors[error.code] || error.message, true);

// ---- Account ----
let signup = false;
$("#modeSwitch").addEventListener("click", () => {
  signup = !signup;
  $("#authTitle").textContent = signup ? "Create your account" : "Welcome back";
  $("#authSubmit").textContent = signup ? "Create account" : "Sign in";
  $("#modeSwitch").textContent = signup ? "Already have an account? Sign in" : "New to LearnLoop? Create an account";
  $("#nameField").hidden = $("#gradeField").hidden = !signup;
  $("#displayName").required = signup;
  $("#resetPassword").hidden = signup;
  $("#password").autocomplete = signup ? "new-password" : "current-password";
  authMessage("");
});

async function saveProfile(account, name, chosenGrade) {
  const profile = { uid: account.uid, displayName: name || account.displayName || "Student", email: account.email || "", grade: Number(chosenGrade), updatedAt: storeSdk.serverTimestamp() };
  await storeSdk.setDoc(storeSdk.doc(db, "students", account.uid), profile, { merge: true });
  return profile;
}

function enter(profile) {
  grade = profile.grade;
  $("#studentName").textContent = (profile.displayName || "Student") + " · Grade " + grade;
  setSubject(subject);
  showTab("curriculum");
  showScreen("app");
}

function askForProfile(account, message = "") {
  $("#profileName").value = account.displayName || "";
  $("#profileMessage").textContent = message;
  showScreen("profileSetup");
}

$("#authForm").addEventListener("submit", async event => {
  event.preventDefault();
  $("#authSubmit").disabled = true;
  authMessage("Please wait…");
  const email = $("#email").value.trim(), password = $("#password").value;
  try {
    if (!signup) {
      await authSdk.signInWithEmailAndPassword(auth, email, password);
    } else {
      // Hold the sign-in listener until the profile exists.
      signingUp = true;
      const { user: account } = await authSdk.createUserWithEmailAndPassword(auth, email, password);
      user = account;
      const name = $("#displayName").value.trim();
      try {
        await authSdk.updateProfile(account, { displayName: name });
        enter(await saveProfile(account, name, $("#grade").value));
      } catch {
        askForProfile(account, "Your account was created, but your profile didn't save. Please try again.");
      }
    }
    authMessage("");
  } catch (error) {
    showAuthError(error);
  } finally {
    signingUp = false;
    $("#authSubmit").disabled = false;
  }
});

$("#googleSignIn").addEventListener("click", async () => {
  authMessage("");
  try { await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider()); }
  catch (error) { showAuthError(error); }
});

$("#resetPassword").addEventListener("click", async () => {
  const email = $("#email").value.trim();
  if (!email) return authMessage("Enter your email address first.", true);
  try { await authSdk.sendPasswordResetEmail(auth, email); authMessage("Password reset email sent."); }
  catch (error) { showAuthError(error); }
});

$("#profileForm").addEventListener("submit", async event => {
  event.preventDefault();
  try { enter(await saveProfile(user, $("#profileName").value.trim(), $("#profileGrade").value)); }
  catch { $("#profileMessage").textContent = "Couldn't save your profile. Please try again."; }
});

$("#logout").addEventListener("click", () => authSdk.signOut(auth));

authSdk.onAuthStateChanged(auth, async account => {
  user = account;
  if (!account) {
    resetChat();
    $("#history").replaceChildren();
    $("#password").value = "";
    return showScreen("authGate");
  }
  if (signingUp) return;
  try {
    const snapshot = await storeSdk.getDoc(storeSdk.doc(db, "students", account.uid));
    if (snapshot.exists() && snapshot.data().grade) enter(snapshot.data());
    else askForProfile(account);
  } catch {
    askForProfile(account, "Couldn't load your profile. Please try again.");
  }
});

// ---- Tabs and subjects ----
function showTab(name) {
  for (const id of ["curriculum", "tutor", "practice", "history"]) $("#" + id).hidden = id !== name;
  document.querySelectorAll(".tab").forEach(tab => tab.setAttribute("aria-current", tab.dataset.tab === name));
  $("#subjects").hidden = name === "history";
  if (name === "history") loadHistory();
}
document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => showTab(tab.dataset.tab)));

function setSubject(name) {
  subject = name;
  document.querySelectorAll("[data-subject]").forEach(button => button.setAttribute("aria-pressed", button.dataset.subject === name));
  showCurriculum();
  setUnit(curriculum[subject][grade].units[0].id);
  resetChat();
}
document.querySelectorAll("[data-subject]").forEach(button => button.addEventListener("click", () => {
  if (button.dataset.subject !== subject) setSubject(button.dataset.subject);
}));

// ---- Curriculum ----
function element(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}
function showCurriculum() {
  const course = curriculum[subject][grade];
  $("#courseName").textContent = course.name;
  $("#units").replaceChildren(...course.units.map((unit, index) => {
    const item = element("li", "");
    const details = document.createElement("details");
    details.name = "unit";              // opening one unit closes the others
    details.open = index === 0;
    const body = element("div", "", "unit-body");
    const actions = element("div", "", "unit-actions");
    const practice = element("button", "Practice", "primary");
    practice.addEventListener("click", () => { setUnit(unit.id); showTab("practice"); writeQuestions(); });
    const learn = element("button", "Learn with the tutor", "secondary");
    learn.addEventListener("click", () => {
      setUnit(unit.id);
      resetChat();
      showTab("tutor");
      $("#question").value = "Teach me the unit on " + unit.title.toLowerCase() + ". Start with the first idea.";
      $("#question").focus();
    });
    actions.append(practice, learn);
    body.append(element("p", unit.topics), element("small", "Standards " + unit.standards, "muted"), actions);
    details.append(element("summary", unit.title), body);
    item.append(details);
    return item;
  }));
  $("#unit").replaceChildren(...course.units.map(unit => new Option(unit.title, unit.id)));
}

function setUnit(id) {
  if (id !== unitId) clearQuiz();
  unitId = id;
  $("#unit").value = id;
  $("#topic").textContent = "Unit: " + findUnit(subject, grade, id).title;
}
$("#unit").addEventListener("change", () => { setUnit($("#unit").value); resetChat(); });

// ---- Tutor ----
function bubble(text, who = "tutor") {
  const element = document.createElement("div");
  element.className = "bubble " + who;
  element.textContent = text;
  $("#chat").append(element);
  $("#chat").scrollTop = $("#chat").scrollHeight;
  return element;
}

function resetChat() {
  chatId++;
  turns = [];
  $("#send").disabled = false;
  $("#question").value = "";
  $("#chat").replaceChildren();
  bubble("Ask about " + findUnit(subject, grade, unitId).title.toLowerCase() + ", or anything else in " + subject);
}
$("#newChat").addEventListener("click", resetChat);

$("#ask").addEventListener("submit", async event => {
  event.preventDefault();
  const question = $("#question").value.trim();
  if (!question || !user || $("#send").disabled) return;
  const thisChat = chatId, account = user;
  $("#send").disabled = true;
  $("#question").value = "";
  const asked = bubble(question, "you");
  const reply = bubble("Thinking…");
  let answer;
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + await account.getIdToken() },
      body: JSON.stringify({ message: question, history: turns.slice(-10), grade, subject, unit: unitId })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    answer = data.reply;
  } catch (error) {
    if (thisChat !== chatId) return;
    asked.remove();
    reply.textContent = "I couldn't answer just now. " + (error.message || "Please try again.");
    $("#question").value = question;
    $("#send").disabled = false;
    return;
  }
  if (thisChat !== chatId) return;
  reply.textContent = answer;
  turns.push({ role: "user", text: question }, { role: "model", text: answer });
  $("#send").disabled = false;
  $("#chat").scrollTop = $("#chat").scrollHeight;
  // Saving is separate: a failure here must not hide the answer.
  try {
    await storeSdk.addDoc(storeSdk.collection(db, "students", account.uid, "sessions"), { question, answer, subject, createdAt: storeSdk.serverTimestamp() });
  } catch {
    if (thisChat === chatId) bubble("This answer wasn't saved to your history.");
  }
});

// ---- Practice ----
function clearQuiz() {
  quizId++;
  quiz = [];
  $("#quiz").hidden = true;
  $("#status").textContent = "";
  $("#generate").disabled = false;
}

async function writeQuestions() {
  if (!user || $("#generate").disabled) return;
  clearQuiz();
  const thisQuiz = quizId;
  $("#generate").disabled = true;
  $("#status").textContent = "Writing your questions…";
  try {
    const response = await fetch("/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + await user.getIdToken() },
      body: JSON.stringify({ grade, subject, unit: unitId })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    if (thisQuiz !== quizId) return;
    quiz = data.questions;
    questionIndex = score = 0;
    $("#status").textContent = "";
    showQuestion();
  } catch (error) {
    if (thisQuiz !== quizId) return;
    $("#status").textContent = error.message || "Couldn't write questions. Please try again.";
  }
  $("#generate").disabled = false;
}
$("#generate").addEventListener("click", writeQuestions);

function showQuestion() {
  const item = quiz[questionIndex];
  answered = false;
  $("#quiz").hidden = false;
  $("#count").textContent = "Question " + (questionIndex + 1) + " of " + quiz.length;
  $("#prompt").textContent = item.question;
  $("#feedback").hidden = true;
  $("#next").textContent = questionIndex + 1 < quiz.length ? "Next question" : "See score";
  $("#options").replaceChildren(...item.options.map((text, index) => {
    const button = element("button", text, "option");
    button.addEventListener("click", () => {
      const right = index === item.answer;
      if (!answered && right) score++;   // only a first try counts
      answered = true;
      feedback(right ? "Correct. " + item.explanation : "Not quite. " + item.hint);
    });
    return button;
  }));
}
function feedback(text) {
  $("#feedback").textContent = text;
  $("#feedback").hidden = false;
}
$("#hint").addEventListener("click", () => feedback(quiz[questionIndex].hint));
$("#next").addEventListener("click", () => {
  if (questionIndex + 1 < quiz.length) {
    questionIndex++;
    return showQuestion();
  }
  const result = "You got " + score + " of " + quiz.length + " right on the first try.";
  clearQuiz();
  $("#status").textContent = result;
});
$("#askTutor").addEventListener("click", () => {
  const item = quiz[questionIndex];
  showTab("tutor");
  $("#question").value = "Help me understand this question: " + item.question + " Choices: " + item.options.join("; ");
  $("#question").focus();
});

// ---- History ----
function note(text) {
  const element = document.createElement("p");
  element.className = "muted";
  element.textContent = text;
  return element;
}
async function loadHistory() {
  const box = $("#history"), account = user;
  box.replaceChildren(note("Loading…"));
  try {
    const sessions = storeSdk.collection(db, "students", account.uid, "sessions");
    const result = await storeSdk.getDocs(storeSdk.query(sessions, storeSdk.orderBy("createdAt", "desc"), storeSdk.limit(20)));
    if (user !== account) return;
    if (result.empty) return box.replaceChildren(note("Your questions will appear here after you ask the tutor."));
    box.replaceChildren(...result.docs.map(snapshot => {
      const data = snapshot.data();
      const entry = document.createElement("details");
      const title = document.createElement("summary");
      title.textContent = (data.subject ? data.subject + ": " : "") + data.question;
      const answer = document.createElement("p");
      answer.textContent = data.answer;
      entry.append(title, answer);
      return entry;
    }));
  } catch {
    box.replaceChildren(note("Couldn't load your history. Please try again."));
  }
}

setSubject(subject);
