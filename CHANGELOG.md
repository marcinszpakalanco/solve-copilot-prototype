# Changelog

## v0.7.3 · demo bar hidden by default · 2026-11-26

- The demo bar at the bottom (the Projects switch and the presentation states) is hidden on Vercel (Marcin, Nov 26, 2026). Add `?bar=1` to the address to show it for a presentation; every state still opens directly with `?screen=<id>`.

## v0.7.2 · HbA1c line red only outside the lab range · 2026-11-26

- HbA1c over time (Marcin, Nov 26, 2026): the line and its points are Teal Strong inside the lab range and Red Strong only above it; the line splits exactly at 6.0 (each segment is cut where it crosses 6.0 and drawn in its colour; v0.7.2 replaces the first gradient, which a non-scaling stroke ignores). Figma 5.2 draws the same data (5.7 to 6.6%) the same way.

## v0.7.0 · the Analysis tab in the Analyze Health order · 2026-11-26

- The patient's Analysis tab now follows Figma 5.2 (Nov 26, 2026) section by section: the dangerous-value Banner, Overview (a short paragraph with the conclusion), What changed since Sep 2 (each marker from before to after with New, Worse, Still off or Improved), Key markers and HbA1c over time, How findings connect, Body systems, Likely causes of the high potassium (ranked: most likely, possible, cannot tell), Next steps (each test with the question it answers, then diet) and the AI-generated line. The new sections fade in with the same stagger as the rest of the tab.
- Two states from Figma: `?screen=patient-first` is a first analysis (no comparison yet, so What changed says so) and `?screen=patient-updating` shows the info Banner "Updating the analysis with 2 new files" above the analysis of Nov 12.

## v0.6.1 · Key markers in product type styles · 2026-11-26

- Key markers use Serenity's product text styles instead of the Web ones, which are for websites only (Marcin, Nov 26, 2026), in Figma first: the value Subtitle/Large, its unit and the marker name Subtitle/Small (at these sizes eGFR's long unit fits on the line with the change, so it no longer drops a size)
- Marcin's final colours for the patient views (Nov 26, 2026), local Solve tokens on purpose, not Serenity (Figma collection "Solve: local", CSS `--solve-*`): Red Strong #E94B33 for out of range, worse, still off, weak meters and the HbA1c line; Teal Strong #52D2BF for in range, improved and strong meters; the dangerous-value Banner in Red Text #EB624D on Red Subtle (10%); the lab range band Teal Subtle (10%) with its label in Teal Text #219080; meter tracks Neutral Track (black 5%)., the category, change, limits and facts Label/Small.

## v0.6.0 · Key markers, menus and the Account form · 2026-11-20

- Key markers on the patient's Analysis tab follow Marcin's reference tile in Figma 5.2 (Nov 18 to 20, 2026), Figma first:
  - category over the name, no status Badge; the value one size down (Web Display S) with its unit (Web Heading S, Text/Disabled); eGFR's long unit one size smaller again so the change stays on the same line;
  - the change on the value's baseline, shortened to a sign, a number and a date ("+0.5 · Sep 2") behind a 16 px round badge with an arrow; worse and still off in Rose Strong, improved in the local Solve token Fill/Teal/Bright (#0D9488, Serenity's Teal 500, not yet a semantic token); a first result has no badge;
  - the range bar in two colours (in the lab range Cyan Subtle, outside it Rose Strong) with the 2 px value marker inside the bar and the limits written under the colour changes.
- Micro-interactions on the tiles: after the tile fades in (Load/Fade with its stagger), the range segments grow left to right one after another, then the value marker and the change badge pop in (Enter/Pop). Nothing moves with reduced motion or once a screen has been seen.
- Menus (Serenity RQ-053): items Gap/0 apart, Gap/4 above and below a Separator that spans the list, and the chat and project menus as wide as their longest item up to 320 instead of a fixed width. Destructive items keep the danger tone (RQ-052).
- Account (Serenity RQ-087, SR-172): the form is one 560 column on desktop instead of 720; Save changes stays Gap/40 below the last field.

## v0.5.0 · patients and the patient profile · 2026-11-18

- Patients and the patient profile (Marcin, Nov 12, 2026: "buduj sekcję pacjentów na Vercel i ekran jednego pacjenta"), from Figma 5.0 and 5.2, Figma first. Patients sits under Search chats in the Sidebar with the contacts icon. The list (5.0) has a SearchField and nine patients with American names, each with a different surname (Marcin, Nov 12, 2026), each row with age and date of birth and what is new. A patient (5.2, the dashboard proposal Marcin chose) has the PageHeader with Add data and Export, Serenity Tabs (Analysis, Protocols, Data, History, Instructions, Threads; the other tabs come next in Figma) and the Analysis tab:
  - the danger Banner for the potassium result;
  - Key markers after the Mobbin research (WHOOP, Superpower, Future Pro): tiles (the counts by status are gone, Marcin: not needed) for Metabolic, Electrolytes, Kidneys and Heart and vessels with the value and its unit, the change as a number, a range bar (4 px segments in the subtle status fills, a 2 px marker) and Previous next to Lab range;
  - HbA1c over time with the lab range as a shaded band; Body systems as Meters.
- Status Badges follow Marcin's Figma comments: variant subtle, tone neutral, only the trend icon carries the colour (Worse red, Improved green, New blue, Still off grey). Meters use danger for weak, neutral for fair and success for strong instead of the brown warning tone. Tabs draw the selected 2 px indicator over the TabList line, so the edge is 2 px, not 3.
- `?screen=patients` and `?screen=patient` open them directly.
- The other patient tabs from Figma 5.3 to 5.7 (Marcin, Nov 13, 2026: "pushuj pozostałe taby na vercel"): Protocols (three protocols by specialty with owner and approval, the warning Banner for berberine and metformin), Data (a section header with search, filter and download as quiet icon buttons, the Serenity Table straight on the page with a separate Unit column; a list of rows at 390), History (uploads, analyses and protocols by date), Instructions (corrections with author and reason) and Threads (a PromptField that starts a chat, and your threads). `?screen=patient-protocols`, `patient-data`, `patient-history`, `patient-instructions` and `patient-threads` open them directly.

## v0.4.0 · v1 scope (PRD, Nov 12, 2026) · 2026-11-18

- Typography (Marcin, Nov 12, 2026, after Typograf), Figma first. In Figma, 518 texts got curly quotes and apostrophes, the ellipsis character and non-breaking spaces (number and unit, n = x, dates, short words); dashes stay as written. In code, `src/typography.js` applies the same rules to model answers paragraph by paragraph (a paragraph once it is complete) and to the sample data. Reading text takes `text-wrap-style: pretty` and headings `balance` (Serenity SR-322). New check: `npm run test:typography` on every screen, also in CI. The Share button is also gone from the chat headers in Figma (no sharing in v1).
- Demo bar (Marcin, Nov 12, 2026): a thin bar under the prototype with a Serenity Switch size s for Projects on the left, and the states for a presentation on the right as a TagGroup of Tags size m, rounded, single selection: Stopped by user, Answer stopped, Offline, Not sent, Rate limit, File errors, Feedback sent. Pressing the selected Tag again goes back to a new chat. Projects are hidden by default (outside v1); `?screen=projects` or `?projects=1` shows them. `?bar=0` turns the bar off. A prototype tool, not product UI, so there is no Figma screen for it.
- Fix: the whole page could scroll and leave an empty band under the app (Marcin, Nov 12, 2026). A visually hidden element sat at its static place at the end of a long thread and made the page taller than the window; it is now pinned to the corner of its containing block, and the document is locked (html, body overflow hidden). New check: `npm run test:page-scroll`, also in CI.
- Scope cleanup against the PRD for Copilot v1 (Marcin, Nov 12, 2026: "Rób porządek", then "zostaw projekty"), Figma first: Share chat and the video fact-check chat, starter and hint are removed, since v1 has no sharing links and no fact-checking. Projects stay for now (Marcin). Sample content is set in Toronto, Canada: the account is Toronto with a +1 (416) number and the Canadian flag, lab values in SI units only, and the CKD-EPI script takes creatinine in µmol/L. In Figma 1.0 Sign in is email only (from an invite: no Google, no Create account).

## v0.3.0 · doctor content, message states, template alignment · 2026-11-12

- Serenity audit (Marcin, Nov 12, 2026): the project page title block (name, chat count, More) sits in the same 720 column as the field instead of at the far left of the pane; the name in Subtitle/Medium as in Figma 4.13; blocks Gap/40 apart (SR-160), headings Gap/12 above their content. In Figma: 120 raw gaps and paddings bound to Serenity Gap variables, one text given its style.
- Marcin, Nov 12, 2026: only the thread, a page's own content and the Sidebar list scroll, never the whole page; 50 more sample chats so the Sidebar list scrolls; the mode button keeps its even padding (hover plate Gap/16 both sides) and is pulled 8 px out; messages from the same person in a row (files, then text) are Gap/8 apart; fix: the Projects list lost its side padding and spacing at narrow widths (project page styles now scoped to the project page).
- Figma comments #66 to #71 (Marcin, Nov 12, 2026): new chat starters in one row that wraps, without icons, and no AI mark; the mode button sits closer to the pane edge; the citation row is Gap/12 under its paragraph; the source preview groups its texts (label and title Gap/4, study details in Caption Gap/2, links Gap/12 below, padding Gap/16).
- Template alignment with Serenity 2.0: AI Copilot sections 6 and 7 (Marcin, Nov 12, 2026: "działaj"), Figma first:
  - New chat (6.0): the AI mark, "How can I help you?" in Subtitle/Medium with its line, prompt starters stacked with icons, the field at the bottom where it stays once the chat starts, at every width.
  - Modes instead of invented models (6.5): Standard, Fast, Deep in a ghost Button at the start of the chat header; the PromptField no longer has a model picker.
  - Project page (7.2): PageHeader with the name and the chat count, the field with the disclaimer, Chats with a preview line and the time, Instructions as text with Edit instructions (opens Edit details).
  - Errors as 6.13: "We couldn’t answer that", "The answer stopped" (Try again) and the rate limit (neutral) are Toasts at the top; nothing is drawn in the thread.
  - Sources open as a Sheet over the Scrim at every width (6.12).
- New chat greeting gets a line under it (Marcin, Nov 12, 2026): "How can I help you?" stays; under it "Ask a clinical question, or drop in a study or lab PDF. Every answer shows its sources." Figma: 2.0 New chat (new reference screen) and 2.17 first. (A Gen Z title, "Hey doc, what’s the tea?", was tried and dropped as too young for clinicians.)
- Figma states in code (Nov 11, 2026, Marcin: "rób tak, jak uważasz"):
  - Below 1024 every page starts with the TopBar (menu, Solve logo, search, account; RQ-038, SR-276); the page header under it keeps its actions; Projects shows the title and New project in one row, as template 7 does.
  - Offline (2.14): a full-width Banner placement=top, "You’re offline", one line (SR-073). A stream that loses the connection stops with "The answer stopped" and Try again (2.13); a message sent offline is Not sent with Try again (2.15).
  - Rate limit (2.16): a warning Banner "Too many requests"; the question goes back into the field (send "too many" to see it).
  - File errors (2.17): files that did not attach are rows with the error (Upload failed with Try again; Over the 25 MB limit) and are not sent.
  - History loading (2.18): an opened chat shows Skeleton rows for a moment.
  - Copy (2.19): an answer with sources is copied with them; Toast "Copied with 3 sources".
  - Bad response (2.20, 2.21): a Popover asks what was wrong (four reasons, Details), Cancel or Send feedback, then the Toast "Thanks. Your feedback goes to the Solve team."
  - Source preview (2.7.a): study type, size, length and year, the DOI (test prefix 10.5555) and a PubMed link beside Open source.
  - Destructive menu items: label in Text/Danger and icon in Icon/Danger in every menu (the chat menu showed a black label).
  - Empty state Add project is rounded (SR-024). Screens: ?screen=interrupted, offline, not-sent, rate-limit, file-errors, history-loading, copied, feedback-sent.
  - Fix: screens without messages (projects, settings) no longer crash on load.
- docs/serenity-mapping.md: a table for Razvan mapping each part of the Copilot UI to its Serenity 2.0 component, the prototype file that builds it and the open gaps (MenuItem danger tone, Menu spacing).
- New project dialog: the submit button says Add project, not Create project (Serenity chapter 16, Marcin, Nov 11, 2026). Figma 4.x changed first.
- Figma sync (Nov 11, 2026): list rows run 12 px past the column with 12 px inside on both sides (Figma 4.x, SR-285); the chat menu has icons (edit, folder, minus-circle, delete), the submenu chevron, a Separator and Delete chat in Text/Danger, and Move to project › lists New project, which moves the chat into the project it creates (4.17, 4.18); the Chat header More opens the same menu, with Remove from project only for a chat in a project, Rename in a Dialog (2.12); 4.1 No projects says "Add your first project to keep its chats and instructions together." with the action Add project.
- Sample content now speaks to a doctor, not a patient (Marcin, Nov 11, 2026, after the Solve brief: Solve is an AI layer for clinicians). Figma first, then the prototype; layout and components unchanged.
- Sidebar chats: Time-restricted eating and BP, eGFR calculation script, Video: magnesium for sleep, Statins and cognitive decline, Lipid panel review, Miller 2025, Figure 2. Projects: Patient education instead of Nutrition claims; project chats and the instructions example written for clinicians.
- Starters: Check the evidence, Fact-check a claim, Review lab results (attaches the sample files), Check a patient's video. The rotating hints follow.
- The main answer is written for a clinician: RCTs, office SBP, GRADE certainty, medication review, a clinical takeaway; no "ask your doctor". The lipid panel answer reads LDL-C against targets and names what is missing for an ASCVD risk estimate.
- Code: the script is the 2021 CKD-EPI creatinine equation (eGFR 46, stage G3a, for the sample patient) instead of a sleep diary average; the eGFR chat opens it.
- Sources carry the study type, size and year; the account role is Family physician.

## v0.2.0 · more states, micro-interactions, projects · 2026-11-11

### More states

- Feedback (Marcin, Nov 11, 2026): the account photo is a sharp 256 px export from Figma (was 96 px); the phone prefix is the Figma Prefix, a ghost rounded pill with the country flag, the code and a chevron, no divider (flags from Serenity icon: flag; Figma swapped the Spanish flag for the US one); the current NavigationTreeItem draws its icon heavier (1.75 against 1.25, as in Figma), not only the label.
- Feedback round (Marcin, Nov 11, 2026): 1) a project or chat row's hover fill covers the whole row, its pin and More too; 2) the chat menu in a project is no longer cut (the new row's height animation clipped it) and flips above its button when there is no room below; 3) American names everywhere (Emily Carter, Jake Miller, Miller et al.; profile New York, +1), Figma first; 4) the account shows the Avatar photo from Figma instead of initials, in the Sidebar, Settings and Share; 5) the account button is the Avatar alone, as in Figma, with a soft ring on hover; 6) New chat in the header (below 1024) is a plus, Figma and prototype.
- Projects, full flow from Figma 4.0–4.9 (Marcin, Nov 11, 2026): pinned projects on top of the list and in Pinned in the Sidebar, in the same order; on a pinned row the filled pin is a ToggleButton (Tooltip Unpin) that unpins it; the row and project-page More menu is Pin or Unpin, Edit details, a Separator, Delete (Text/Danger); Edit details opens a Dialog (name, instructions, Save changes, Toast Changes saved); Delete from the list asks in a Dialog over the list and leaves Toast Project deleted with the delete icon. Archive left out for now. Icons unpin and delete exported from Serenity 2. Screens: ?screen=projects-edit, ?screen=projects-delete.
- Projects rows (Marcin, Figma #43 to #46, Nov 11, 2026): a pinned project shows the filled pin first, an unpinned one no leading slot; the pin toggle is gone, pinning sits in the row's More menu. New project is Button size s (40, the PageHeader Bar height Field/S).
- Projects list on Serenity patterns (Marcin, Nov 11, 2026): PageHeader (title Subtitle/Medium, SR-274; New project as its action, last; below 1024 the Bar holds the menu and New project over the title, SR-276), no Your projects heading, a folder icon on every row, and the empty states (SR-237): first use (EmptyState l, ?screen=projects-empty) and no results (EmptyState m with Clear search). Figma: 4.0 rebuilt with PageHeader, new 4.1 No projects and 4.2 No results, the project screens renumbered 4.3 to 4.11.
- Figma section 4 renumbered (Marcin, Nov 11, 2026): 4.0 is now Projects, the list of every project with Projects current in the Sidebar; the single project and its states moved to 4.1 to 4.9. 4.2 New project opens over the list, and its Dialog drops the close X since it has Cancel (SR-059).
- Projects (Marcin, Nov 11, 2026; like Claude): a Projects row under Search chats in the Sidebar opens 4.9 Projects: the title with New project, Search projects, and every project as a row with Pin (ToggleButton, pin / pin filled) and More (Pin, Delete). The Sidebar section is now Pinned and lists only pinned projects; the project menu gains Pin to sidebar. Figma: Projects row in all 70 sidebars, section renamed Pinned, new section 4.0 Projects at five widths. Icons pin and pin-filled exported from Serenity 2.
- Removed the New project row from the Sidebar (Marcin, Nov 11, 2026: to be solved another way). The New project Dialog stays reachable with ?screen=new-project.

- New chat: the field no longer takes focus on load, so no caret blinks over the rotating hints until the person clicks or tabs into it.

- New chat: the empty field rotates its hint (Grok-style): each stays 3 s, then drifts up slowly (800 ms, 2 × Duration/Enter/L) while it fades out quickly (gone at 30 %); the next then drifts up from below, fully visible after 25 % of its way; it stops while typing; reduced motion cross-fades. The browser tab says "Solve".

- New project in the Sidebar opens the New project Dialog (Project name, Instructions, Create project). Each project chat has a More menu: Rename (in place), Move to project › (the other projects), Remove from project (both with Undo in a Toast, SR-061) and Delete chat (Dialog, Modal width=s). Figma comments 40 and 41; ?screen=new-project.

- Under the person's message: Toolbar: Message with Copy (copy-check) and Edit (the text goes back in the field, focused), on hover and focus within on desktop, always on touch (Figma comment 39).

- Projects (Figma 4.0 to 4.5): a Sidebar project opens its page: the name, PromptField "Start a chat in this project" (the new chat joins the project's list), Instructions (saved as typed), the project's chats or the EmptyState; the More button opens Rename project (in place, Enter saves, Esc cancels) and Delete project (Dialog in Modal width=s, Cancel then a danger Delete, Toast "Project deleted"). ?screen=project, project-chats, project-delete.

- Settings › Personalization (Figma 3.1): Appearance with the Theme row, a rounded ToggleButtonGroup (System, Light, Dark) whose plate slides to the choice (Feedback/Indicator); the whole prototype fades into the new theme (a View Transition over Duration/Enter/L; a colour cross-fade where View Transitions are missing; at once with reduced motion) and keeps the choice for the next visit; Language as a Select. ?screen=personalization opens it.

- Settings (Figma 3.0 Account): the Avatar at the bottom of the Sidebar opens the Account menu (Settings ⌘,, Help, Sign out); Settings swaps the Sidebar for its navigation (Back to app, Search settings, Account, Security, Personalization, Privacy and data, AI assistant) and shows Account: photo with Change photo, Email with Change, Name, Role, Country (Select), City (follows the country), Phone with the country code prefix, LinkedIn, Save changes (Feedback/Pending, then the Toast "Changes saved") and Discard once something changed. The other pages say they are not designed yet. ?screen=settings opens it.

- Sidebar collapses to the rail (56, size s) instead of disappearing: logo, New chat, Search, the project icons and the account stay on one axis with their names in Tooltips; the logo is Expand sidebar (sidebar icon on hover); the chat history waits for the expanded Sidebar; Expand/Width between the two; ⌘B / Ctrl+B toggles.
- Sources pane (from 1440) opens and closes with Expand/Width like the Sidebar; the rows replay Enter/Item on each opening.
- Motion pass: the send button pops out when the field empties (Exit/Pop); the recording timer digits roll (Feedback/Value); the tool row fades back in after a recording (Enter/Fade); a removed file tile pops out before it goes (Exit/Pop); the source preview slides away toward its chip (Exit/Slide); the arrows of Try again and Open source nudge on hover (Feedback/Nudge).

- Voice input: Dictate opens the recording row (cancel, waveform, timer, microphone, send). The waveform follows the PromptField component: bars 2 px wide (Size/2, Marcin's call; the component draws Size/4), Gap/2 apart, heights 4–20 in Icon/Primary, as many whole bars as the row holds. Pressing the microphone again transcribes (send pending) and puts the text in the field; send in the recording row does the same. The text goes to the chat only with the next Send. Esc cancels.
- Files: Add files and the Analyze a document starter attach two sample files as tiles; sending shows the file messages and an answer that reads the PDF.
- Code: a prompt about a script gets an answer with a CodeBlock (language, line numbers, Copy with the copy-check icon): a 13-line Python script in Code/Small with the component's syntax colours (keywords and names Text/Brand/Default, strings Text/Success, comments Text/Tertiary).
- Source preview: Gap/12 padding, the texts Gap/4 apart and the link Gap/8 below them (Figma comment 17).
- Image loading: a prompt about a chart shows Skeleton: Image with "Loading Figure 2…", then the chart.
- Sources: hovering a citation previews the source (Popover: Source); pressing it opens the Sources panel, beside the thread from 1440 and as a Sheet from the end below.
- Sharing: Share chat opens the Share dialog (add people, roles, general access, Copy link, Done) in a centred Modal, full width minus 16 at 390.
- Couldn't answer: a Banner (subtle, danger, horizontal) in place of the answer, "We couldn't answer that" with Try again, which writes the answer again in the same place (Message: Response spec).
- PromptField focus ring as the library draws it; the disclaimer under the prompt in Text/Tertiary.
- New ?screen= ids: voice, files, files-done, files-attached, code, image, sources, share, failed. Sidebar chats Lab report summary, TikTok sleep hack check and Keto and cholesterol open the files, code and image chats.

### Micro-interactions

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
