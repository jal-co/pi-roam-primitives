# Primitives

Buttons, dialogs, menus, form fields and lists for [Pi Roam](https://pi.dev/roam) plugins. A theme can restyle them in every
plugin that uses them.

I have about twenty plugins, and each used to carry its own copy of the same buttons. A theme couldn't reach any of them. Now
they all use this one.

[Try the parts in three themes](https://jal-co.github.io/pi-roam-primitives/)

![The gallery of parts, with buttons and fields](screenshot.webp)

## Install

You need Pi Roam 1.10 or later.

```sh
pi-roam plugin install git:github.com/jal-co/pi-roam-primitives
pi-roam plugin update git:github.com/jal-co/pi-roam-primitives    # to update
```

Install it before any plugin that needs it. Those plugins won't load without it.

## The parts

| Part | What you get |
| --- | --- |
| `Button` | Six variants and three sizes. At least 44 px tall on a touch screen |
| `Field`, `Input`, `Textarea`, `InputGroup`, `Checkbox`, `Switch`, `Radio`, `Select` | `Field` connects the label, description and error to the control, so you don't write any `id`s. iOS doesn't zoom in when you tap a field |
| `Dialog` | Back closes it without leaving the page. Tab stays inside, and focus goes back to the button that opened it |
| `Menu`, `Popover` | Back closes them. Keys you press in them don't trigger the page's shortcuts |
| `Tooltip`, `HoverCard` | They open on hover and on keyboard focus. They never open on touch, so don't put anything there that people need |
| `Tabs`, `Collapsible`, `Command` | Arrow keys move between tabs. `Command` is a searchable list |
| `Card`, `Steps` | A box, and a list of steps that are done, in progress or waiting |
| `Request` | A question from an agent, in the chat or docked on the message box. Long content scrolls |
| `Item`, `Rail` | List rows, and rows for Pi Roam's sidebar |
| `Badge`, `Alert`, `ErrorLine`, `Empty`, `Loading`, `Spinner`, `Skeleton`, `Progress` | Status and loading. Screen readers announce loading |
| `Separator`, `Kbd` | A line, and a keyboard key |

Press Cmd+K in Pi Roam and pick **Open the Primitives gallery** to see all of them in your own theme. The gallery also measures
the contrast of every text on the page and lists what is too faint.

My plugins in [pi-roam-stuff](https://github.com/jal-co/pi-roam-stuff) use these parts, and
[Pierre Dark](https://github.com/jal-co/pi-roam-stuff/tree/main/plugins/pierre-theme) is a theme that styles all of them.

## Use it in a plugin

1. Copy [`primitives.web.ts`](primitives.web.ts) into your plugin and add `jalco.primitives` to `requires` in its
   `plugin.json`:

   ```sh
   curl -O https://raw.githubusercontent.com/jal-co/pi-roam-primitives/main/primitives.web.ts
   ```

2. Import the parts. Use `className` for layout only, such as a width. If you set a colour or a corner there, no theme can
   change it.

```tsx
import { Button, Dialog } from "./primitives.web.ts";

export function Rename({ onClose, onSave }: { readonly onClose: () => void; readonly onSave: () => void }) {
	return (
		<Dialog.Root onClose={onClose}>
			<Dialog.Content closeLabel="Close">
				<Dialog.Header>
					<Dialog.Title>Rename the map?</Dialog.Title>
					<Dialog.Description>Everyone sees the new name.</Dialog.Description>
				</Dialog.Header>
				<Dialog.Footer>
					<Button onClick={onClose} variant="outline">
						Cancel
					</Button>
					<Button onClick={onSave}>Rename</Button>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	);
}
```

Dialogs, menus and popovers render at the end of the page, outside your own elements. If your styles only apply inside
`[data-ui="yours"]`, put that attribute on the content too: `<Dialog.Content data-ui="yours">`.

## Style it in a theme

Every part has a name in `data-primitive`. Select by that name, inside the `primitives.theme` layer:

```css
@layer primitives.base, primitives.theme;

@layer primitives.theme {
	[data-primitive="button"][data-variant="primary"] {
		border-radius: 99px;
	}
}
```

Without a theme the parts use Pi Roam's own `--semantic-*` tokens. If your theme only changes those tokens, you don't need any
of this.

[Writing a theme](docs/themes.md) has a small theme to copy, plus light and dark, contrast and phones. If you want to restyle
everything, start from
[Pierre Dark's `primitives.ts`](https://github.com/jal-co/pi-roam-stuff/blob/main/plugins/pierre-theme/primitives.ts).

## What won't break

Plugins keep their own copy of `primitives.web.ts`, and themes select by the names in it. So I don't rename parts or change
what they mean. If a part has to work differently, it gets a new name and the old one stays until nothing uses it.

If Primitives is off or missing, the parts render nothing.

## Agents

[`skills/pi-roam-primitives`](skills/pi-roam-primitives/SKILL.md) tells an agent which part to use, how to use it and how to
style it.

## Built on

[Radix Primitives](https://www.radix-ui.com/primitives) and [cmdk](https://cmdk.paco.me), both MIT, bundled in `radix.js`. Run
`npm run radix` in `site/` to rebuild it. [`CREDITS.md`](CREDITS.md) lists everything else.
