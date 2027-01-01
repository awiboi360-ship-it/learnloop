import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signInWithRedirect, getRedirectResult, GoogleAuthProvider,
  sendPasswordResetEmail, signOut, updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, collection, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBJ1oWQWGPCHlxtVrTF7_jUJ-tNw1cSRos",
  authDomain: "learnloop-7dee5.firebaseapp.com",
  projectId: "learnloop-7dee5",
  storageBucket: "learnloop-7dee5.firebasestorage.app",
  messagingSenderId: "1052070786018",
  appId: "1:1052070786018:web:c5cc194ad6e3a27cf33fbb",
  measurementId: "G-C5GWZ0SJPC"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

const authGate = document.querySelector("#authGate");
const authForm = document.querySelector("#authForm");
const authTitle = document.querySelector("#authTitle");
const authSubmit = document.querySelector("#authSubmit");
const authMessage = document.querySelector("#authMessage");
const nameField = document.querySelector("#nameField");
const nameInput = document.querySelector("#displayName");
const gradeInput = document.querySelector("#grade");
const gradeField = document.querySelector("#gradeField");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
let authMode = "login";
let currentUser = null;
let studentProfile = null;

async function saveStudentProfile(user, name, grade) {
  const profile = {
    uid: user.uid,
    displayName: name || user.displayName || "Student",
    email: user.email || "",
    grade: Number(grade),
    updatedAt: serverTimestamp()
  };
  await setDoc(doc(db, "students", user.uid), profile, { merge: true });
  studentProfile = { ...profile, grade: Number(grade) };
  document.querySelector("#studentName").textContent = profile.displayName;
  document.querySelector("#studentInitial").textContent = profile.displayName.trim().charAt(0).toUpperCase();
  document.querySelector("#studentEmail").textContent = "Grade " + grade;
  document.querySelector("#profileSetup").hidden = true;
  document.querySelector(".shell").hidden = false;
}

async function loadStudentProfile(user) {
  const snap = await getDoc(doc(db, "students", user.uid));
  if (snap.exists() && snap.data().grade) {
    studentProfile = snap.data();
    document.querySelector("#studentName").textContent = studentProfile.displayName || user.displayName || "Student";
    document.querySelector("#studentInitial").textContent = (studentProfile.displayName || user.displayName || "S").trim().charAt(0).toUpperCase();
    document.querySelector("#studentEmail").textContent = "Grade " + studentProfile.grade;
    document.querySelector("#profileSetup").hidden = true;
    document.querySelector(".shell").hidden = false;
  } else {
    document.querySelector("#profileSetup").hidden = false;
    document.querySelector(".shell").hidden = true;
  }
}

function showMessage(message, isError=false) {
  authMessage.textContent = message;
  authMessage.className = "auth-message" + (isError ? " error" : "");
}
function setMode(mode) {
  authMode = mode;
  const signup = mode === "signup";
  authTitle.textContent = signup ? "Create your student account" : "Welcome back";
  authSubmit.textContent = signup ? "Create account" : "Sign in";
  nameField.hidden = !signup;
  gradeField.hidden = !signup;
  gradeInput.required = signup;
  nameInput.required = signup;
  document.querySelector("#modeSwitch").textContent = signup ? "Already have an account? Sign in" : "New to LearnLoop? Create an account";
  document.querySelector("#resetPassword").hidden = signup;
  showMessage("");
}
document.querySelector("#modeSwitch").addEventListener("click",()=>setMode(authMode==="login"?"signup":"login"));
document.querySelector("#resetPassword").addEventListener("click",async()=>{
  const email=emailInput.value.trim();
  if(!email){showMessage("Enter your email address first, then choose Forgot password.",true);return;}
  try{await sendPasswordResetEmail(auth,email);showMessage("Password reset email sent. Check your inbox.");}
  catch(error){showMessage(error.message,true);}
});
authForm.addEventListener("submit",async e=>{
  e.preventDefault();
  authSubmit.disabled=true; showMessage("Please wait…");
  try{
    const email=emailInput.value.trim(),password=passwordInput.value;
    if(authMode==="signup"){
      const credential=await createUserWithEmailAndPassword(auth,email,password);
      const name=nameInput.value.trim();
      if(name) await updateProfile(credential.user,{displayName:name});
      await saveStudentProfile(credential.user, name, gradeInput.value);
    }else{
      await signInWithEmailAndPassword(auth,email,password);
    }
  }catch(error){
    const messages={
      "auth/email-already-in-use":"An account with this email already exists. Try signing in.",
      "auth/invalid-email":"That email address doesn't look right.",
      "auth/weak-password":"Choose a password with at least 6 characters.",
      "auth/invalid-credential":"Email or password is incorrect.",
      "auth/popup-blocked":"Your browser blocked the Google sign-in window. Allow pop-ups and try again.",
      "auth/unauthorized-domain":"This website domain isn't authorized in Firebase yet. Add the LearnLoop Vercel domain under Authentication → Settings → Authorized domains."
    };
    showMessage(messages[error.code]||error.message,true);
  }finally{authSubmit.disabled=false;}
});
document.querySelector("#googleSignIn").addEventListener("click",async()=>{
  showMessage("Redirecting to Google securely…");
  try {
    await signInWithRedirect(auth, googleProvider);
  } catch (error) {
    const messages = {
      "auth/unauthorized-domain": "This LearnLoop domain is not authorized in Firebase. Add it under Authentication → Settings → Authorized domains.",
      "auth/operation-not-allowed": "Google sign-in is not enabled in Firebase Authentication → Sign-in method.",
      "auth/network-request-failed": "A network error interrupted sign-in. Check your connection and try again."
    };
    showMessage(messages[error.code] || "Google sign-in could not start. " + error.message, true);
  }
});
document.querySelector("#logout").addEventListener("click",()=>signOut(auth));

document.querySelector("#profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const grade = document.querySelector("#profileGrade").value;
  const name = document.querySelector("#profileName").value.trim() || currentUser.displayName || "Student";
  try {
    await saveStudentProfile(currentUser, name, grade);
  } catch (error) {
    document.querySelector("#profileMessage").textContent = "Couldn't save your profile. Check that Firestore is enabled and its rules are published.";
  }
});

const subjects=[{name:"Mathematics",topic:"Linear equations",done:"8 of 11 topics",progress:72,icon:"∑"},{name:"Science",topic:"Forces and motion",done:"5 of 10 topics",progress:48,icon:"⚗"},{name:"English",topic:"Reading comprehension",done:"9 of 10 topics",progress:86,icon:"Aa"}];
let page="overview";
const view=document.querySelector("#view"),heading=document.querySelector("#heading"),sub=document.querySelector("#subheading"),crumb=document.querySelector("#crumb");
function go(p){page=p;document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===p));crumb.textContent=({overview:"Overview",subjects:"My learning",tutor:"AI tutor",practice:"Practice",progress:"Progress",planner:"Study planner"})[p];heading.textContent=({overview:"A little progress adds up.",subjects:"Your subjects, your pace.",tutor:"Let's work it through.",practice:"A quick check-in.",progress:"Look how far you've come.",planner:"Make room for learning."})[p];sub.textContent=({overview:"Choose a subject, ask a question, or pick up where you left off.",subjects:"Explore a topic or revisit something familiar.",tutor:"Ask a question. We'll work through it together.",practice:"One question at a time. Take a moment to think.",progress:"A picture of what feels familiar so far.",planner:"A steady rhythm beats a sprint."})[p];render();document.querySelector(".sidebar").classList.remove("open")}
function subjectCards(){return '<div class="cards">'+subjects.map(s=>'<button class="card" data-subject="'+s.name+'"><span class="subject-icon">'+s.icon+'</span><small>'+s.name+'</small><h3>'+s.topic+'</h3><p>'+s.done+'</p><div class="track"><i style="width:'+s.progress+'%"></i></div><div class="card-foot">'+s.progress+'% explored　↗</div></button>').join("")+'</div>'}
function render(){if(page==="overview"){view.innerHTML='<section class="hero"><div class="hero-copy"><div class="kicker">✳ YOUR NEXT GOOD STEP</div><h2>Make sense of<br><em>linear equations.</em></h2><p>You’ve got the basics. A short practice session can help the next idea click.</p><button class="dark" data-go="practice">Continue learning →</button></div><div class="paper"><small>ALGEBRA NOTES　　01 / 04</small><div class="equation">3x + 4 <b>=</b> 19</div><div class="step">3x + 4 − 4　=　19 − 4</div><div class="answer">3x = 15</div><small style="text-align:center;border:0;margin-top:8px">same operation, both sides</small></div></section><div class="section-head"><div><h2>Your subjects</h2><p>Pick up where you left off.</p></div><button class="text-link" data-go="subjects">View all subjects →</button></div>'+subjectCards()+'<div class="lower"><section class="panel"><h2>Recent activity</h2><p>Your learning, lately.</p><div class="activity"><b>Solving two-step equations</b><small>Mathematics · 4 of 5 correct</small></div><div class="activity"><b>Balanced and unbalanced forces</b><small>Science · Completed</small></div><div class="activity"><b>Finding the main idea</b><small>English · 8 of 10 correct</small></div></section><section class="panel"><h2>This week</h2><p>A steady rhythm beats a sprint.</p><div class="goal">3 of 4 days</div><p class="muted">One more study day to meet your weekly goal.</p></section></div>'}else if(page==="subjects"){view.innerHTML=subjectCards()+'<section class="panel"><h2>Current topics · Mathematics</h2><p>Continue with a topic or revisit an earlier lesson.</p>'+["Expressions and variables","One-step equations","Two-step equations","Linear equations","Graphing on a coordinate plane"].map((t,i)=>'<div class="topic"><span>'+t+'<small>'+(i<2?"Previously explored":"Ready when you are")+'</small></span><span>'+(i<2?"Reviewed":"Start topic →")+'</span></div>').join("")+'</section>'}else if(page==="tutor"){view.innerHTML='<div class="tutor-layout"><section class="panel tutor"><div class="tutor-head"><span class="subject-icon">✳</span><div><strong>Your learning companion</strong><small>Patient, step-by-step help</small></div><span class="tutor-badge">● Ready</span></div><div class="chat" id="chat"><div class="bubble">Hi there. What are you working through today?</div><div class="bubble">Think of an equation like a balanced scale. Whatever you do to one side, you must do to the other.</div></div><form class="composer" id="ask"><input id="question" placeholder="Ask a question or tell me where you’re stuck…" required><button>Send ↗</button></form></section><aside class="panel"><h2>Try a different approach</h2><p>Good learning has more than one path.</p><button class="option" id="hint">Give me a hint</button><div id="hintbox"></div><div class="hint">Learning tip: Explain the steps in your own words. It helps ideas stick.</div></aside></div>'}else if(page==="practice"){view.innerHTML='<section class="panel question"><p class="eyebrow">QUESTION 01 · FOUNDATION</p><h2>Solve for x</h2><div class="problem">3x + 4 = 19</div><p>What is the first step you would take to isolate x?</p><div id="options">'+["Subtract 4 from both sides","Divide both sides by 3","Add 4 to both sides"].map((a,i)=>'<button class="option" data-answer="'+i+'">'+String.fromCharCode(65+i)+'　'+a+'</button>').join("")+'</div><div id="feedback"></div></section>'}else if(page==="progress"){view.innerHTML='<div class="stats"><div class="panel stat"><small>QUESTIONS TRIED</small><strong>42</strong><small>Across your subjects</small></div><div class="panel stat"><small>ACCURACY</small><strong>81%</strong><small>On recent practice</small></div><div class="panel stat"><small>STUDY DAYS</small><strong>3</strong><small>This week</small></div></div><section class="panel" style="margin-top:14px"><h2>Topic confidence</h2><p>A picture of what feels familiar so far.</p>'+subjects.map(s=>'<div class="topic"><b>'+s.name+' · '+s.topic+'</b><span>'+s.progress+'%</span></div><div class="track"><i style="width:'+s.progress+'%"></i></div>').join("")+'</section>'}else{view.innerHTML='<section class="panel"><h2>Your week, at a glance</h2><p>Make room for a little learning each day.</p>'+["Monday · Math practice · Completed","Tuesday · Science lesson · Completed","Wednesday · Reading · Completed","Thursday · Algebra review · Suggested · 10 min","Friday · A little time for you","Saturday · A little time for you","Sunday · A little time for you"].map(t=>'<div class="topic">'+t+'</div>').join("")+'</section>'}}
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)go(g.dataset.go);const n=e.target.closest("[data-page]");if(n)go(n.dataset.page);const s=e.target.closest("[data-subject]");if(s)go("tutor");const a=e.target.closest("[data-answer]");if(a)document.querySelector("#feedback").innerHTML='<div class="feedback">'+(a.dataset.answer==="0"?"That’s the right first step. Subtract 4 from both sides to keep the equation balanced, then divide by 3.":"Not quite. Think about undoing the +4 first. What operation reverses adding 4?")+'</div>';if(e.target.id==="hint"){document.querySelector("#hintbox").innerHTML='<div class="hint">Try undoing the +4 first. What operation would reverse adding 4?</div>'}});
document.addEventListener("submit", async e=>{
  if(e.target.id==="ask"){
    e.preventDefault();
    const input=document.querySelector("#question"),chat=document.querySelector("#chat"),q=input.value.trim();
    if(!q || !currentUser) return;
    const send=e.target.querySelector("button"); send.disabled=true;
    chat.insertAdjacentHTML("beforeend",'<div class="bubble you"></div>'); chat.lastElementChild.textContent=q;
    const waiting=document.createElement("div"); waiting.className="bubble"; waiting.textContent="Thinking through this with you…"; chat.appendChild(waiting);
    input.value=""; chat.scrollTop=chat.scrollHeight;
    try {
      const token=await currentUser.getIdToken();
      const response=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({question:q,grade:studentProfile?.grade||7})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Tutor request failed.");
      waiting.textContent=data.answer;
      await addDoc(collection(db,"students",currentUser.uid,"sessions"),{question:q,answer:data.answer,createdAt:serverTimestamp()});
    } catch(error) { waiting.textContent="I couldn't reach your tutor just now. "+error.message; }
    finally {send.disabled=false;chat.scrollTop=chat.scrollHeight;}
  }
});
document.querySelector("#menu").addEventListener("click",()=>document.querySelector(".sidebar").classList.toggle("open"));
go("overview");

getRedirectResult(auth).catch(error => {
  const messages = {
    "auth/unauthorized-domain": "This LearnLoop domain is not authorized in Firebase. Add it under Authentication → Settings → Authorized domains.",
    "auth/operation-not-allowed": "Google sign-in is not enabled in Firebase Authentication → Sign-in method.",
    "auth/account-exists-with-different-credential": "An account already exists with this email. Sign in using its original method, then link Google from account settings."
  };
  showMessage(messages[error.code] || "Google sign-in did not finish. " + error.message, true);
});

onAuthStateChanged(auth, async user=>{
  currentUser=user;
  if(user){
    authGate.hidden=true;
    try { await loadStudentProfile(user); }
    catch(error) {
      document.querySelector("#profileSetup").hidden=false;
      document.querySelector(".shell").hidden=true;
      document.querySelector("#profileMessage").textContent="Profile storage is not ready yet. Enable Firestore and publish the LearnLoop rules.";
    }
  }else{
    studentProfile=null;
    document.querySelector("#profileSetup").hidden=true;
    document.querySelector(".shell").hidden=false;
    authGate.hidden=false;
    setMode("login");
  }
});
