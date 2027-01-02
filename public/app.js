import { firebaseConfig } from "./firebase-config.js";
import { curriculum, findUnit } from "./curriculum.js";
import { createLearn, element } from "./learn.js";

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
let unitId = "";       // the unit the tutor is helping with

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
  learn.reset();
  setTopic(subject, grade, curriculum[subject][grade].units[0].id);
  showScreen("app");
  navigate();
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
    chatId++;
    learn.reset();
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

// ---- Navigation ----
async function post(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + await user.getIdToken() },
    body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

const progressDoc = key => storeSdk.doc(db, "students", user.uid, "progress", key);
const learn = createLearn({
  box: $("#learn"),
  post,
  loadLevels: async key => (await storeSdk.getDoc(progressDoc(key))).data()?.levels || {},
  saveLevels: (key, changed) => storeSdk.setDoc(progressDoc(key), { levels: changed }, { merge: true }),
  askTutor: ({ subject: name, grade: number, unit, question }) => {
    setTopic(name, number, unit);
    location.hash = "#/tutor";
    $("#question").value = question;
    $("#question").focus();
  }
});

function navigate() {
  if (!user || $("#app").hidden) return;
  const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  const tab = ["tutor", "history"].includes(parts[0]) ? parts[0] : "learn";
  for (const id of ["learn", "tutor", "history"]) $("#" + id).hidden = id !== tab;
  document.querySelectorAll(".tab").forEach(link => link.setAttribute("aria-current", link.dataset.tab === tab));
  window.scrollTo(0, 0);
  if (tab === "learn") learn.route(curriculum[parts[1]]?.[parts[2]] ? parts : ["course", "Mathematics", String(grade)]);
  else learn.leave();
  if (tab === "history") loadHistory();
}
window.addEventListener("hashchange", navigate);

// The tutor follows whatever course and unit the student last asked about.
let tutorGrade = 7;
function setTopic(name, number, unit) {
  const changed = name !== subject || Number(number) !== tutorGrade || unit !== unitId;
  subject = name;
  tutorGrade = Number(number);
  unitId = unit;
  $("#topic").textContent = curriculum[subject][tutorGrade].name + " · " + findUnit(subject, tutorGrade, unitId).title;
  if (changed) resetChat();
}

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
  bubble("What would you like help with?");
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
      body: JSON.stringify({ message: question, history: turns.slice(-10), grade: tutorGrade, subject, unit: unitId })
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

// ---- History ----
const note = text => element("p", text, "muted");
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
