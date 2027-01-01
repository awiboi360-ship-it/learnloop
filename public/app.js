import { firebaseConfig } from "./firebase-config.js";
import { questions } from "./questions.js";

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
let questionIndex = 0;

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
  resetChat();
  showTab("tutor");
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
  for (const id of ["tutor", "practice", "history"]) $("#" + id).hidden = id !== name;
  document.querySelectorAll(".tab").forEach(tab => tab.setAttribute("aria-current", tab.dataset.tab === name));
  $("#subjects").hidden = name === "history";
  if (name === "history") loadHistory();
}
document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => showTab(tab.dataset.tab)));

function setSubject(name) {
  subject = name;
  document.querySelectorAll("[data-subject]").forEach(button => button.setAttribute("aria-pressed", button.dataset.subject === name));
  questionIndex = 0;
  showQuestion();
}
document.querySelectorAll("[data-subject]").forEach(button => button.addEventListener("click", () => {
  if (button.dataset.subject === subject) return;
  setSubject(button.dataset.subject);
  resetChat();
}));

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
  bubble("Hi. What are you working on in " + subject + "?");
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
      body: JSON.stringify({ message: question, history: turns.slice(-10), grade, subject })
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
function showQuestion() {
  const list = questions[subject], item = list[questionIndex];
  $("#count").textContent = subject + " · Question " + (questionIndex + 1) + " of " + list.length;
  $("#prompt").textContent = item.q;
  $("#feedback").hidden = true;
  $("#options").replaceChildren(...item.options.map((text, index) => {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = text;
    button.addEventListener("click", () => feedback(index === item.answer ? "Correct. " + item.why : "Not quite. " + item.hint));
    return button;
  }));
}
function feedback(text) {
  $("#feedback").textContent = text;
  $("#feedback").hidden = false;
}
$("#hint").addEventListener("click", () => feedback(questions[subject][questionIndex].hint));
$("#next").addEventListener("click", () => {
  questionIndex = (questionIndex + 1) % questions[subject].length;
  showQuestion();
});
$("#askTutor").addEventListener("click", () => {
  const item = questions[subject][questionIndex];
  showTab("tutor");
  $("#question").value = "Help me understand this question: " + item.q + " Choices: " + item.options.join("; ");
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
