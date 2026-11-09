# Changelog

## Unreleased · micro-interactions

- Good and Bad response play Feedback/Icon: the stroke thumb gives way to the filled one with a pop.
- Send turns into Stop inside one button (arrow-up-stop) instead of swapping buttons.
- Disclosure: Activity: the thinking dots (dots-triangle-think) loop from send until the first word, then rest; the chevron turns 90° (Feedback/Rotate).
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
