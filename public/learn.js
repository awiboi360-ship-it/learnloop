// The course pathway: course → unit → lesson → practice, unit test or course challenge.
import { curriculum, courseLessons, findUnit } from "./curriculum.js";
import { LEVELS, percent, afterPractice, afterTest } from "./mastery.js";

export function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}
function button(text, onClick, className = "primary") {
  const node = element("button", text, className);
  node.type = "button";
  node.addEventListener("click", onClick);
  return node;
}
function link(text, href, className = "") {
  const node = element("a", text, className);
  node.href = href;
  return node;
}

export function square(level) {
  const node = element("span", "", "square level" + level);
  node.title = LEVELS[level];
  node.setAttribute("role", "img");
  node.setAttribute("aria-label", LEVELS[level]);
  return node;
}

export function createLearn({ box, post, loadLevels, saveLevels, record, share, askTutor }) {
  let view = 0;                 // changes on every screen, so late replies are dropped
  let cache = new Map();        // lesson texts for this visit
  let levels = {}, loadedKey = "";
  const courseHash = (subject, grade) => `#/course/${subject}/${grade}`;

  let open = null;              // the quiz on screen, kept while the student visits the tutor
  function reset() { open = null; view++; cache = new Map(); levels = {}; loadedKey = ""; box.replaceChildren(); }

  function legend() {
    const node = element("div", "", "legend");
    for (const level of [4, 3, 2, 1, 0]) {
      const item = element("span");
      item.append(square(level), LEVELS[level]);
      node.append(item);
    }
    return node;
  }
  function meter(value) {
    const node = element("div", "", "meter");
    const fill = element("i");
    fill.style.width = value + "%";
    node.append(fill);
    return node;
  }

  function frame(subject, grade, activeUnit, content) {
    const side = element("nav", "", "sidebar");
    side.setAttribute("aria-label", "Units");
    side.append(link(curriculum[subject][grade].name, courseHash(subject, grade), "side-title"));
    curriculum[subject][grade].units.forEach((unit, index) => {
      const item = link("", `#/unit/${subject}/${grade}/${unit.id}`, unit === activeUnit ? "active" : "");
      item.append(element("small", "Unit " + (index + 1)), element("span", unit.title));
      side.append(item);
    });
    const main = element("div", "", "course-main");
    main.append(...content);
    const layout = element("div", "", "course-layout");
    layout.append(side, main);
    box.replaceChildren(layout);
  }

  function picker(subject, grade) {
    const node = element("div", "", "course-picker");
    for (const name of Object.keys(curriculum)) {
      node.append(link(name, courseHash(name, grade), name === subject ? "active" : ""));
    }
    const select = element("select");
    select.setAttribute("aria-label", "Grade");
    for (const number of Object.keys(curriculum[subject])) select.append(new Option("Grade " + number, number));
    select.value = grade;
    select.addEventListener("change", () => { location.hash = courseHash(subject, select.value); });
    node.append(select);
    return node;
  }

  function showCourse(subject, grade) {
    const course = curriculum[subject][grade];
    const all = courseLessons(subject, grade);
    const value = percent(all, levels);
    const head = element("header");
    head.append(element("h1", course.name), element("p", `${course.units.length} units · ${all.length} lessons · Based on the Michigan Academic Standards`, "muted"),
      element("p", value + "% course mastery", "mastery-text"), meter(value), legend());

    const units = element("ol", "", "units");
    units.append(...course.units.map(unit => {
      const item = element("li");
      const title = element("h2");
      title.append(link(unit.title, `#/unit/${subject}/${grade}/${unit.id}`));
      const row = element("div", "", "squares");
      row.append(...unit.lessons.map(lesson => square(levels[lesson.id] || 0)), element("small", percent(unit.lessons, levels) + "% mastered", "muted"));
      item.append(title, element("p", unit.topics, "muted"), row);
      return item;
    }));

    const challenge = element("article", "", "card challenge");
    challenge.append(element("h2", "Course challenge"), element("p", "Ten questions from across the course to raise your mastery levels", "muted"),
      button("Start course challenge", () => quiz({ mode: "challenge", subject, grade, back: () => route() })));
    frame(subject, grade, null, [picker(subject, grade), head, units, challenge]);
  }

  function showUnit(subject, grade, unit) {
    const head = element("header");
    head.append(link("← " + curriculum[subject][grade].name, courseHash(subject, grade), "crumb"), element("h1", unit.title),
      element("p", "Standards " + unit.standards, "muted"), element("p", percent(unit.lessons, levels) + "% unit mastery", "mastery-text"),
      meter(percent(unit.lessons, levels)), legend());
    const list = element("ol", "", "lessons");
    list.append(...unit.lessons.map(lesson => {
      const item = element("li");
      const name = element("div");
      name.append(link(lesson.title, `#/lesson/${subject}/${grade}/${unit.id}/${lesson.id}`), element("small", LEVELS[levels[lesson.id] || 0], "muted"));
      item.append(square(levels[lesson.id] || 0), name,
        button("Practice", () => quiz({ mode: "practice", subject, grade, unit, lesson, back: () => route() }), "secondary"));
      return item;
    }));
    const test = element("article", "", "card challenge");
    test.append(element("h2", "Unit test"), element("p", "One question for each lesson. A right answer on a Proficient lesson makes it Mastered", "muted"),
      button("Start unit test", () => quiz({ mode: "test", subject, grade, unit, back: () => route() })));
    frame(subject, grade, unit, [head, list, test]);
  }

  async function showLesson(subject, grade, unit, lesson) {
    const thisView = view;
    const index = unit.lessons.indexOf(lesson);
    const next = unit.lessons[index + 1];
    const body = element("div", "Writing your lesson…", "article");
    const actions = element("div", "", "row");
    actions.append(
      button("Practice this lesson", () => quiz({ mode: "practice", subject, grade, unit, lesson, back: () => route() })),
      button("Ask the tutor", () => askTutor({ subject, grade, unit: unit.id, question: `Help me understand ${lesson.title.toLowerCase()}.` }), "secondary"));
    if (next) actions.append(link("Next lesson →", `#/lesson/${subject}/${grade}/${unit.id}/${next.id}`, "next-link"));
    const head = element("header");
    head.append(link("← " + unit.title, `#/unit/${subject}/${grade}/${unit.id}`, "crumb"), element("h1", lesson.title),
      element("p", `Lesson ${index + 1} of ${unit.lessons.length}`, "muted"));
    const reading = element("div", "", "reading");
    reading.append(head, body, element("p", "This lesson is written by AI and can be wrong", "muted"), actions);
    frame(subject, grade, unit, [reading]);
    try {
      if (!cache.has(lesson.id)) cache.set(lesson.id, (await post("/api/lesson", { subject, grade, unit: unit.id, lesson: lesson.id })).text);
      if (thisView !== view) return;
      // The three part names become real headings; everything stays plain text.
      body.replaceChildren(...cache.get(lesson.id).split(/^\s*(The idea|Worked example|Watch out for)\s*:?[ \t]*$/m)
        .map(part => part.trim()).filter(Boolean)
        .map(part => /^(The idea|Worked example|Watch out for)$/.test(part) ? element("h2", part) : element("p", part)));
      share({ subject, grade: Number(grade), unit: unit.id, lesson: lesson.title, text: cache.get(lesson.id) });
    } catch (error) {
      if (thisView !== view) return;
      body.textContent = error.message;
      body.append(element("br"), button("Try again", () => route(), "secondary"));
    }
  }

  async function quiz(options) {
    const { mode, subject, grade, unit, lesson, back } = options;
    const thisView = ++view;
    const title = mode === "challenge" ? "Course challenge" : mode === "test" ? unit.title + ": unit test" : lesson.title;
    const panel = element("section", "", "card quiz");
    const leave = button("Leave", () => { open = null; back(); }, "auth-link");
    open = null;
    box.replaceChildren(panel);
    panel.append(element("h2", title), element("p", "Writing your questions…", "muted"), leave);
    let questions;
    try {
      questions = (await post("/api/questions", { mode, subject, grade, unit: unit?.id, lesson: lesson?.id })).questions;
    } catch (error) {
      if (thisView !== view) return;
      panel.replaceChildren(element("h2", title), element("p", error.message), button("Try again", () => quiz(options)), leave);
      return;
    }
    if (thisView !== view) return;

    const answers = [];
    const work = [];            // what the tutor is told about this quiz
    const hash = location.hash;
    open = { panel, route: hash };
    const units = curriculum[subject][grade].units;
    const unitOf = id => units.find(u => u.lessons.some(l => l.id === id)).id;
    const tell = number => share({ subject, grade: Number(grade), unit: unitOf(questions[number].lesson), quiz: title, items: work });
    function ask(number) {
      const item = questions[number];
      let picked = null, checked = false;
      const note = element("div", "", "feedback");
      note.hidden = true;
      note.setAttribute("role", "status");
      work[number] = { number: number + 1, question: item.question, options: item.options };
      tell(number);
      const choices = item.options.map((text, index) => {
        const choice = button(text, () => {
          if (checked) return;
          picked = index;
          choices.forEach((other, i) => other.setAttribute("aria-pressed", i === index));
          check.disabled = false;
        }, "option");
        choice.setAttribute("aria-pressed", "false");
        return choice;
      });
      const hint = button("Give me a hint", () => { note.textContent = item.hint; note.hidden = false; }, "auth-link");
      const check = button("Check", () => {
        if (checked) return number + 1 < questions.length ? ask(number + 1) : finish();
        checked = true;
        const right = picked === item.answer;
        answers.push({ lesson: item.lesson, right });
        Object.assign(work[number], { chosen: item.options[picked], correct: item.options[item.answer], explanation: item.explanation });
        tell(number);
        help.hidden = false;
        help.textContent = right ? "Ask the tutor about this" : "Ask the tutor why";
        choices[item.answer].classList.add("right");
        choices[item.answer].dataset.tag = right ? "Your answer · Correct" : "Correct answer";
        if (!right) {
          choices[picked].classList.add("wrong");
          choices[picked].dataset.tag = "Your answer";
        }
        note.textContent = (right ? "Correct. " : "Not quite. ") + item.explanation;
        note.hidden = false;
        hint.hidden = true;
        check.textContent = number + 1 < questions.length ? "Next question" : "Show results";
      });
      check.disabled = true;
      const help = button("Ask the tutor about this", () => {
        const question = !checked ? `Give me a hint for question ${number + 1}.`
          : picked === item.answer ? `Explain question ${number + 1} in more detail.` : `Why was my answer to question ${number + 1} wrong?`;
        askTutor({ subject, grade, unit: unitOf(item.lesson), question, back: hash });
      }, "auth-link");
      const dots = element("div", "", "dots");
      dots.append(...questions.map((_, i) => element("i", "", answers[i] ? (answers[i].right ? "right" : "wrong") : i === number ? "now" : "")));
      const footer = element("div", "", "row quiz-footer");
      footer.append(dots, help, hint, check);
      panel.replaceChildren(leave, element("h2", title), element("p", item.question, "question"), ...choices, note, footer,
        element("p", "Questions are written by AI and can be wrong", "muted"));
    }

    async function finish() {
      const right = answers.filter(answer => answer.right).length;
      const changed = {};
      if (mode === "practice") changed[lesson.id] = afterPractice(levels[lesson.id], right, answers.length);
      else for (const answer of answers) changed[answer.lesson] = afterTest(levels[answer.lesson], answer.right);
      Object.assign(levels, changed);
      const list = element("ul", "", "results");
      const names = courseLessons(subject, grade);
      for (const [id, level] of Object.entries(changed)) {
        const row = element("li");
        row.append(square(level), `${names.find(l => l.id === id).title}: ${LEVELS[level]}`);
        list.append(row);
      }
      const warning = element("p", "", "muted");
      panel.replaceChildren(element("h2", `${right} of ${answers.length} correct`), list, warning,
        button("Continue", () => { open = null; back(); }), button("Try new questions", () => quiz(options), "auth-link"));
      record({ type: mode, title, subject, grade: Number(grade), right, total: answers.length });
      try { await saveLevels(subject + "-" + grade, changed); }
      catch { warning.textContent = "Your progress couldn't be saved. It will be lost when you leave."; }
    }
    ask(0);
  }

  let current = null;
  // Draws the course, unit or lesson named by the address.
  async function route(parts = current) {
    current = parts;
    const thisView = ++view;
    if (open?.panel.isConnected && open.route === location.hash) return;   // back from the tutor
    open = null;
    const [kind, subject, grade, unitId, lessonId] = parts;
    const key = subject + "-" + grade;
    if (key !== loadedKey) {
      box.replaceChildren(element("p", "Loading your progress…", "muted"));
      let loaded = {};
      try { loaded = await loadLevels(key); } catch { /* start empty; saving will report problems */ }
      if (thisView !== view) return;
      levels = loaded;
      loadedKey = key;
    }
    const unit = unitId && findUnit(subject, grade, unitId);
    const lesson = unit && lessonId && unit.lessons.find(item => item.id === lessonId);
    if (kind === "lesson" && lesson) showLesson(subject, grade, unit, lesson);
    else if (kind === "unit" && unit) showUnit(subject, grade, unit);
    else showCourse(subject, grade);
  }

  return { route, reset, leave: () => { view++; } };
}
