// Home, Progress and Planner. Every number comes from the student's own saved activity.
import { curriculum, courseLessons } from "./curriculum.js";
import { percent } from "./mastery.js";
import { element } from "./learn.js";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const dayKey = date => date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
function addDays(date, count) {
  const next = new Date(date);
  next.setDate(next.getDate() + count);
  return next;
}
export function weekStart(today) {
  return addDays(new Date(today.getFullYear(), today.getMonth(), today.getDate()), -((today.getDay() + 6) % 7));
}
// Days in a row with activity, ending today (or yesterday, so a streak isn't lost before you study).
export function streak(dates, today) {
  const days = new Set(dates.map(dayKey));
  let day = days.has(dayKey(today)) ? today : addDays(today, -1), count = 0;
  while (days.has(dayKey(day))) { count++; day = addDays(day, -1); }
  return count;
}

// The first lesson that isn't Proficient yet, in the course the student used last.
export function nextStep(data, grade) {
  const recent = data.activity.find(item => curriculum[item.subject]?.[item.grade]);
  const subject = recent?.subject || "Mathematics", number = recent?.grade || grade;
  const levels = data.levels[subject + "-" + number] || {};
  for (const unit of curriculum[subject][number].units) {
    const lesson = unit.lessons.find(item => (levels[item.id] || 0) < 3);
    if (lesson) return { subject, grade: number, unit, lesson };
  }
  const unit = curriculum[subject][number].units[0];
  return { subject, grade: number, unit, lesson: unit.lessons[0] };
}
const lessonHash = step => `#/lesson/${step.subject}/${step.grade}/${step.unit.id}/${step.lesson.id}`;

function link(text, href, className = "") {
  const node = element("a", text, className);
  node.href = href;
  return node;
}
function section(title, ...children) {
  const node = element("section", "", "card");
  node.append(element("h2", title), ...children);
  return node;
}
function meter(value) {
  const node = element("div", "", "meter"), fill = element("i");
  fill.style.width = value + "%";
  node.append(fill);
  return node;
}
function header(title, sub) {
  const node = element("header", "", "page-head");
  node.append(element("h1", title), element("p", sub, "muted"));
  return node;
}
function stat(label, value, note) {
  const node = element("div", "", "card stat");
  node.append(element("small", label), element("strong", value), element("small", note, "muted"));
  return node;
}
function activityList(items) {
  if (!items.length) return element("p", "Finish a practice set and it will show up here", "muted");
  const list = element("ul", "", "activity");
  list.append(...items.map(item => {
    const row = element("li"), text = element("div");
    text.append(element("strong", item.title), element("small", `${item.subject} · ${item.date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`, "muted"));
    row.append(element("span", "", "dot " + item.subject.toLowerCase()), text, element("span", `${item.right} of ${item.total}`, "score"));
    return row;
  }));
  return list;
}
function weekStrip(dates, today) {
  const start = weekStart(today), studied = new Set(dates.map(dayKey));
  const node = element("div", "", "week");
  node.append(...DAYS.map((name, index) => {
    const day = addDays(start, index);
    const cell = element("span", name.slice(0, 1), (studied.has(dayKey(day)) ? "done" : "") + (dayKey(day) === dayKey(today) ? " today" : ""));
    cell.title = name + (studied.has(dayKey(day)) ? ": studied" : "");
    return cell;
  }));
  return node;
}
const studiedThisWeek = (dates, today) => {
  const start = weekStart(today);
  return new Set(dates.filter(date => date >= start).map(dayKey)).size;
};

export function home(data, { name, grade, goal }) {
  const today = new Date();
  const step = nextStep(data, grade);
  const hour = today.getHours();
  const greeting = (hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening") + ", " + name;
  const days = studiedThisWeek(data.dates, today), run = streak(data.dates, today);

  const hero = element("section", "", "hero " + step.subject.toLowerCase());
  const copy = element("div");
  const actions = element("div", "", "row");
  actions.append(link(data.activity.length ? "Continue learning" : "Start learning", lessonHash(step), "primary"), link("Ask the tutor", "#/tutor", "secondary"));
  copy.append(element("p", "Your next step", "kicker"), element("h2", step.lesson.title), element("p", `${curriculum[step.subject][step.grade].name} · ${step.unit.title}`, "muted"), actions);
  const paper = element("div", "", "paper");
  paper.append(element("small", "In this unit"), ...step.unit.lessons.slice(0, 5).map(lesson => element("p", lesson.title, lesson === step.lesson ? "current" : "")));
  hero.append(copy, paper);

  const subjects = element("div", "", "subject-grid");
  subjects.append(...Object.keys(curriculum).map(subject => {
    const value = percent(courseLessons(subject, grade), data.levels[subject + "-" + grade] || {});
    const card = link("", `#/course/${subject}/${grade}`, "card subject " + subject.toLowerCase());
    card.append(element("span", { Mathematics: "∑", Science: "⚗", English: "Aa" }[subject], "subject-icon"), element("strong", curriculum[subject][grade].name),
      element("small", `${courseLessons(subject, grade).length} lessons`, "muted"), meter(value), element("small", value + "% mastery", "muted"));
    return card;
  }));

  const lower = element("div", "", "two-column");
  lower.append(
    section("Recent activity", activityList(data.activity.slice(0, 4))),
    section("This week", element("p", `${days} of ${goal} study days`, "big"), weekStrip(data.dates, today),
      element("p", days >= goal ? "Weekly goal reached" : `${goal - days} more to reach your goal`, "muted"),
      element("p", run ? `${run}-day streak` : "Study today to start a streak", "muted"), link("Open planner", "#/planner")));

  return [header(greeting, today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })), hero, element("h2", "Your courses", "section-title"), subjects, lower];
}

export function progress(data, { grade }) {
  const tried = data.activity.reduce((sum, item) => sum + item.total, 0);
  const right = data.activity.reduce((sum, item) => sum + item.right, 0);
  const stats = element("div", "", "stats");
  stats.append(stat("Questions answered", tried, "Recent practice and tests"), stat("Accuracy", tried ? Math.round(right / tried * 100) + "%" : "–", tried ? right + " correct" : "No answers yet"),
    stat("Streak", streak(data.dates, new Date()), "Days in a row"));

  const keys = new Set([...Object.keys(curriculum).map(subject => subject + "-" + grade), ...Object.keys(data.levels)]);
  const rows = [...keys].map(key => {
    const [subject, number] = key.split("-");
    if (!curriculum[subject]?.[number]) return null;
    const value = percent(courseLessons(subject, number), data.levels[key] || {});
    const row = element("div", "", "course-row " + subject.toLowerCase());
    row.append(link(curriculum[subject][number].name, `#/course/${subject}/${number}`), element("span", value + "%"), meter(value));
    return row;
  }).filter(Boolean);

  return [header("Your progress", "Built from your own practice, tests and questions"), stats, section("Course mastery", ...rows), section("Activity", activityList(data.activity.slice(0, 15)))];
}

export function planner(data, { grade, goal }, setGoal) {
  const today = new Date(), start = weekStart(today), step = nextStep(data, grade);
  const select = element("select");
  for (let n = 1; n <= 7; n++) select.append(new Option(n === 1 ? "1 day a week" : n + " days a week", n));
  select.value = goal;
  select.addEventListener("change", () => setGoal(Number(select.value)));
  const label = element("label", "Weekly goal");
  label.append(select);

  const studied = new Set(data.dates.map(dayKey));
  const days = studiedThisWeek(data.dates, today);
  let open = Math.max(goal - days, 0);          // suggested sessions still to place
  const list = element("ul", "", "plan");
  list.append(...DAYS.map((name, index) => {
    const date = addDays(start, index), isToday = dayKey(date) === dayKey(today);
    const row = element("li", "", isToday ? "today" : "");
    const when = element("div");
    when.append(element("strong", name), element("small", date.toLocaleDateString(undefined, { month: "short", day: "numeric" }), "muted"));
    const what = element("div");
    const done = data.activity.filter(item => dayKey(item.date) === dayKey(date));
    if (studied.has(dayKey(date))) {
      what.append(element("span", done.length ? done.map(item => item.title).slice(0, 3).join(", ") : "Asked the tutor"), element("small", "Done", "tag done"));
    } else if (date >= new Date(today.getFullYear(), today.getMonth(), today.getDate()) && open > 0) {
      open--;
      what.append(link(isToday ? step.lesson.title : "Study session", isToday ? lessonHash(step) : `#/course/${step.subject}/${step.grade}`), element("small", "Suggested", "tag"));
    } else {
      what.append(element("span", date < today ? "No study" : "Rest day", "muted"));
    }
    row.append(when, what);
    return row;
  }));
  return [header("Study planner", `${days} of ${goal} study days done this week`), section("Your goal", label), section("This week", list)];
}
