# LearnLoop

An AI tutor for grades 7–10 with three screens: Tutor, Practice and History.

- `public/` is the whole website: plain HTML, CSS and JavaScript, with no build step.
- `api/chat.js` is the tutor API. It requires a signed-in student and calls Gemini.
- `firestore.rules` limits each student to their own profile and history.

## Deploy

Import the repository into Vercel and set `GEMINI_API_KEY` under Settings > Environment Variables.
In Firebase, enable Email/Password and Google sign-in, publish `firestore.rules`, and add your site's domain under Authentication > Settings > Authorized domains.

## Develop

Run `npx vercel dev`, with `GEMINI_API_KEY` in `.env.local`.
