# Instructor-controlled questions (approved 2026-12-20)

**Intent:** the instructor picks which question is live; every audience phone shows that question and nothing else.

**Approaches considered**
1. Keep tab-only `BroadcastChannel` sync: cannot reach other devices.
2. Hosted realtime service: works, but adds another account and keys.
3. **Chosen:** a small Node server with no dependencies, using server-sent events, on one Fly machine.

**Design**
- `lib/game.mjs` holds session state and scoring. `server.mjs` serves allowlisted files, the event stream and actions.
- `presenter.html`: passcode (`HOST_PASSCODE`), question list in any order, reveal, close, end, reset. The footer shows the last deploy time, read from the ID in `FLY_IMAGE_REF`.
- `presenter.html?screen`: projector view with no question list, so the audience cannot see upcoming questions.
- `quiz.html`: waits until a question is live, then shows only that one. Own answers can be reviewed after the quiz ends.
- The correct answer is sent to phones and projector only at reveal. The question bank is never served.
- Answers lock after 20 seconds, checked on the server. Asking a question again replaces its earlier score.

**Limits:** one session at a time, held in memory on one machine. A restart clears scores; phones rejoin by themselves.
