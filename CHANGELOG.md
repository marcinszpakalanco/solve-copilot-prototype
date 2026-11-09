# Changelog

## Unreleased · micro-interactions

- A long sample answer (about 560 words) streams for about half a minute, so the thread can be scrolled while Solve works.
- The thread follows the answer only while you are at the bottom; scroll up and it stays where you are (Enter/Stream rule).
- Scroll to latest: a round glass button above the prompt while the newest message is off screen; it holds the loading dots while Solve works and the double chevron afterwards (Enter/Pop in, Exit/Fade out).
- The activity status line changes in place (cross-fade), so "Checked 6 sources" sits exactly where "Reading 6 trials" stood.
- Web search in the PromptField is off by default.
- Good and Bad response play Feedback/Icon: the stroke thumb gives way to the filled one with a pop.
- Send turns into Stop inside one button (arrow-up-stop) instead of swapping buttons.
- Thinking lasts one full run of the loading dots (25.6 s), and the summary reports the real time.
- Disclosure: Activity: Marcin's loading dots (loader-kropki-v1) play while the model works, from their first frame each time; when it finishes they leave (Exit/Pop) and the summary slides left to line up with the answer (Expand/Width timing); the chevron turns 90° (Feedback/Rotate); a collapsed panel no longer leaves a sliver of its border.
- Under older answers the toolbar appears on hover and focus (Enter/Fade); always under the latest answer and on touch.
- The header gains its divider when the conversation scrolls under it (Scroll/Lift).
- First load: greeting, field and starters arrive in turn (Load/Fade).
- A new chat enters the Sidebar as a new row (Enter/Item); a regenerated answer enters again (Enter/Item).
- The open chat in the Sidebar has the strong label and the fill the library draws (Body/Strong/Medium, Fill/Tertiary/Hover).

## v0.1.0 · main chat · 2026-11-09

- Main chat screen on Serenity 2.0: Sidebar with projects and chats, start screen with starters, PromptField with model menu, web search, dictate and send.
- Answer flow: thinking with Activity, word-by-word streaming, Stop (button or Esc), regenerate, message toolbar.
- Light and Dark, 1440, 768 and 390; below 1024 the Sidebar opens as a sheet.
- Phone preview published as a Claude artifact from `npm run build:artifact`.
