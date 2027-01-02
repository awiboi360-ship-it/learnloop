// Mastery levels for a lesson, lowest first.
export const LEVELS = ["Not started", "Attempted", "Familiar", "Proficient", "Mastered"];
const POINTS = [0, 0, 50, 80, 100];

export function percent(lessons, levels) {
  if (!lessons.length) return 0;
  return Math.round(lessons.reduce((sum, lesson) => sum + POINTS[levels[lesson.id] || 0], 0) / lessons.length);
}

// Practice on one lesson can reach Proficient. Only a test or challenge gives Mastered.
export function afterPractice(level = 0, right, total) {
  if (right === total) return level === 4 ? 4 : 3;
  return right / total >= 0.7 ? 2 : 1;
}

export function afterTest(level = 0, correct) {
  if (correct) return level >= 3 ? 4 : 3;
  return level >= 3 ? 2 : 1;
}
