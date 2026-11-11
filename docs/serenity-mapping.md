# Solve Copilot → Serenity 2.0 mapping

For Razvan. Each part of the current Copilot UI, the Serenity 2.0 component that replaces it, and where the prototype already builds it. Figma: [Solve Copilot](https://www.figma.com/design/eF8s08iTcKQlWq8tr8ZVtd/?node-id=7005-6). Live prototype: https://solve-copilot-preview.vercel.app

Status: **Ready** means the Serenity component covers it as is. **Gap** means we use a local override until Serenity adds it (Figma comment for Adam linked).

| Copilot UI | Serenity 2.0 component | Prototype | Status / notes |
|---|---|---|---|
| App shell, left navigation | Sidebar, NavItem | `Sidebar.jsx` | Ready. Current item uses the bold icon. |
| Top bar (below 1024 px) | PageHeader (mobile) | `App.jsx` | Ready. SR-276. |
| Page title (Projects, Settings) | PageHeader (desktop), Subtitle/Medium | `Project.jsx`, `Settings.jsx` | Ready. SR-274. |
| Prompt box | PromptField | `PromptField.jsx` | Ready. |
| User message | Message | `Message.jsx` | Ready. Failed send uses `isFailed`. |
| Assistant answer | Message: Response (Slot + toolbar) | `Message.jsx` (`MessageResponse`) | Ready. |
| Answer actions (copy, thumbs, share) | Toolbar: Message, ToggleButton: Icon | `Message.jsx` (`ToolbarMessage`) | Ready. Thumbs down hides thumbs up. |
| "Checked N sources" | Disclosure | `Extras.jsx` (`DisclosureActivity`) | Ready. |
| Inline citation | Link (citation) | `Extras.jsx` (`LinkCitation`) | Ready. |
| Source preview | Popover | `Extras.jsx` (`SourcePreview`) | Ready. Figma 2.7.a adds study type, n, DOI, PubMed. |
| Sources list | Side panel + GridListItem | `Extras.jsx` (`SourcesPanel`) | Ready. |
| Code in answers | CodeBlock | `Extras.jsx` | Ready. |
| Attached files | GridListItem: File (row / tile) | `Extras.jsx` (`FileMessage`, `FileTile`) | Ready. Errors use `isInvalid` + Retry. |
| Thinking indicator | Loader (dots) | `Extras.jsx` (`LoaderDots`) | Ready. |
| History loading | Skeleton | Figma 2.18 only | Ready. Not in code yet. |
| Errors (stopped, offline, rate limit) | Banner (danger / warning) | `Extras.jsx` (`Banner`) | Ready. Figma 2.13–2.16. |
| Confirmations (copied, deleted) | Toast (solid neutral) | `Extras.jsx` (`Toast`) | Ready. |
| Feedback reasons | Popover + CheckboxGroup + TextArea | Figma 2.20 only | Ready. Not in code yet. |
| Project list | SearchField + GridListItem (Actions slot) | `Project.jsx` (`ProjectsPage`) | Ready. Row inset per SR-285. |
| Empty states | EmptyState (s / m / l) | `Project.jsx`, `Settings.jsx` | Ready. SR-237, "Add", never "Create". |
| Project and chat menus | Menu, MenuItem, Separator | `Project.jsx` (`ProjectMenu`, `ChatMenu`) | **Gap**: no danger tone on MenuItem; we override with Text/Danger and Icon/Danger. Menu spacing and Separator weight also open (Figma comments #181, #182). |
| Pin / unpin | ToggleButton: Icon + Tooltip | `Project.jsx` | Ready. |
| Dialogs (new, edit, rename, delete, share) | Dialog, TextField, Button | `Project.jsx`, `Extras.jsx` | Ready. Cancel or close X, not both (SR-059). |
| Settings forms | TextField, Select, phone prefix | `Settings.jsx` | Ready. |
| Account menu | Avatar + Popover | `Sidebar.jsx` | Ready. |

## Not in code yet

Figma sections 2.13–2.21 (message states and feedback). They go into code when Marcin says so.
