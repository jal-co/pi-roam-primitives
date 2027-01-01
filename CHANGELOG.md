## [Unreleased]

### Added

- `Card`, a box around what belongs together. `Request`, what an agent asks for, in the chat or on the message box. `Steps`,
  what is done, under way and still to do.
- A gallery of every part in the theme you have on, with the name a theme finds it by and its contrast. Cmd+K, **Open the
  Primitives gallery**.
- A guide to writing a theme, for people and agents.
- [A page on the web](https://jal-co.github.io/pi-roam-primitives/) with every part, in three themes.

### Changed

- It has a repository of its own, out of [pi-roam-stuff](https://github.com/jal-co/pi-roam-stuff). Install it from
  `git:github.com/jal-co/pi-roam-primitives` in place of the folder there.
- The parts stand on [Base UI](https://base-ui.com), as Pi Roam's own do, in place of Radix. Names, props and looks stay. The
  arrow keys now also stop at a disabled tab or menu item, so that a screen reader says it is there.

### Fixed

- A dialog without a header keeps the space above its first line under any theme.
- A choice with its label around it, as in a question from an agent, has its name for a screen reader.

## [0.1.0]

### Added

- Buttons, fields, dialogs, menus, popovers, tooltips, tabs, lists, sidebar rows and messages, in Pi Roam's look until a
  theme gives them another.
