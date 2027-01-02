# LearnLoop

An AI tutor for grades 7–10 with Courses (units, lessons, practice and mastery), Tutor and History.

- `public/` is the whole website: plain HTML, CSS and JavaScript, with no build step.
- `public/curriculum.js` is the course outline for grades 7–10, based on the Michigan Academic Standards.
- `api/chat.js` (tutor), `api/lesson.js` (lessons) and `api/questions.js` (practice and tests) require a signed-in student and call Gemini.
- `firestore.rules` limits each student to their own profile and history.

## Deploy

Import the repository into Vercel and set `GEMINI_API_KEY` under Settings > Environment Variables.
In Firebase, enable Email/Password and Google sign-in, publish `firestore.rules`, and add your site's domain under Authentication > Settings > Authorized domains.

## Develop

Run `npx vercel dev`, with `GEMINI_API_KEY` in `.env.local`.

## Voice tutor

`api/live.js` gives a signed-in student a one-use Gemini Live token; `public/voice.js` streams the audio.
It picks a voice model your key supports. Set `GEMINI_LIVE_MODEL` to choose one yourself.
