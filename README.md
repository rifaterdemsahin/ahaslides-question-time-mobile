# ahaslides-question-time-mobile

AhaSlides-inspired live audience quiz for AI Agent Builders. The instructor picks the question, and every phone shows only that question.

## Live links

| Page | Who it's for | Link |
| --- | --- | --- |
| Test console | Side-by-side testing | https://ahaslides-question-time-mobile.fly.dev/test.html |
| Mobile quiz | Audience | https://ahaslides-question-time-mobile.fly.dev/quiz.html |
| Instructor panel | Instructor (Azure or passcode) | https://ahaslides-question-time-mobile.fly.dev/presenter.html |
| Projector view | Big screen | https://ahaslides-question-time-mobile.fly.dev/presenter.html?screen |
| Explainer (home) | Everyone | https://ahaslides-question-time-mobile.fly.dev/ |
| Game mechanics | Everyone | https://ahaslides-question-time-mobile.fly.dev/mechanics.html |
| GitHub repository | Source code | https://github.com/rifaterdemsahin/ahaslides-question-time-mobile |

## Courses & Modules

- **AI Agent Basics** — 3 modules, 10 questions
- **Building Your Agents for Business** — 10 modules (`01`–`10`), 10 questions

## Run a session

1. Open the **instructor panel** and sign in with the passcode.
2. Put the **projector view** on the big screen. Don't project the instructor panel: it lists the upcoming questions.
3. The audience scans the QR code and joins.
4. Click any question to show it. Players have 20 seconds to answer.
5. Click **Reveal Answer**, then choose the next question.
6. Click **End Quiz** for the leaderboard, or **Reset Scores** to start again.

There is one live session at a time. Scores are kept in memory, so a deploy or restart clears them.

## Run locally

```sh
npm test
HOST_PASSCODE=choose-one npm start   # http://localhost:8080
```

## Deploy

```sh
npm test
fly deploy --ha=false
```

Keep it on one machine, because the session lives in that machine's memory. The instructor panel footer shows when it was last deployed.

To change the passcode: `fly secrets set HOST_PASSCODE=new-passcode`
