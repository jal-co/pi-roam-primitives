// The demo: the plugin's own parts under a theme you pick.
import "@earendil-works/design-tokens/pi.css";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { GalleryParts } from "../gallery.tsx";
import {
	Badge,
	Button,
	Card,
	Field,
	Input,
	Item,
	Menu,
	Request,
	Select,
	Steps,
	Switch,
	Tabs,
} from "../primitives.web.ts";
import "../web.tsx";
import "./site.css";

const REPOSITORY = "https://github.com/jal-co/pi-roam-primitives";
const GUIDE = `${REPOSITORY}/blob/main/docs/themes.md`;
const INSTALL = "pi-roam plugin install git:github.com/jal-co/pi-roam-primitives";
const THEMES = [
	["plain", "Plain"],
	["pierre", "Pierre Dark"],
	["moss", "Moss"],
] as const;
const SCHEMES = [
	{ value: "system", label: "System" },
	{ value: "light", label: "Light" },
	{ value: "dark", label: "Dark" },
];
type Theme = (typeof THEMES)[number][0];

function keep(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// A browser that keeps nothing still shows the theme.
	}
}

function useLook() {
	const page = document.documentElement;
	const [theme, setTheme] = useState(page.dataset.theme ?? "plain");
	const [scheme, setScheme] = useState(page.dataset.colorScheme ?? "system");
	const pickScheme = (next: string) => {
		if (next === "system") delete page.dataset.colorScheme;
		else page.dataset.colorScheme = next;
		keep("scheme", next);
		setScheme(next);
	};
	const pickTheme = (next: string) => {
		for (const sheet of document.querySelectorAll<HTMLLinkElement>("[data-sheet]"))
			sheet.disabled = sheet.dataset.sheet !== next;
		page.dataset.theme = next;
		keep("theme", next);
		history.replaceState(null, "", `?theme=${next}`);
		setTheme(next);
		// It has colours for dark alone.
		if (next === ("pierre" satisfies Theme)) pickScheme("dark");
	};
	return { theme, pickTheme, scheme, pickScheme };
}

function Bar({ look }: { readonly look: ReturnType<typeof useLook> }) {
	return (
		<div className="bar">
			<div className="bar-in">
				<Tabs.Root onValueChange={look.pickTheme} value={look.theme}>
					<Tabs.List aria-label="Theme">
						{THEMES.map(([id, name]) => (
							<Tabs.Trigger aria-controls="parts" key={id} value={id}>
								{name}
							</Tabs.Trigger>
						))}
					</Tabs.List>
				</Tabs.Root>
				<Select
					className="scheme"
					label="Light or dark"
					onValueChange={look.pickScheme}
					options={SCHEMES}
					value={look.scheme}
				/>
			</div>
		</div>
	);
}

function Install() {
	const [copied, setCopied] = useState(false);
	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(false), 2000);
		return () => clearTimeout(timer);
	}, [copied]);
	return (
		<div className="install">
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: it scrolls on a phone, which the keyboard has to reach too */}
			<code tabIndex={0}>{INSTALL}</code>
			<Button
				onClick={() =>
					void navigator.clipboard.writeText(INSTALL).then(
						() => setCopied(true),
						() => {},
					)
				}
				size="small"
				variant="outline"
			>
				{copied ? "Copied" : "Copy"}
			</Button>
			<span className="unseen" role="status">
				{copied ? "Copied" : ""}
			</span>
		</div>
	);
}

/** What plugins put side by side in Pi Roam: a question from an agent, its plan, a list and a form. */
function Scene() {
	const [answer, setAnswer] = useState<string>();
	const [shown, setShown] = useState(true);
	return (
		<div className="scene">
			<Request.Root>
				<Request.Title>Run this command?</Request.Title>
				<Request.Description>It sends the spring prices to the shop.</Request.Description>
				<Request.Quote code>npm run prices -- --publish</Request.Quote>
				<Request.Footer>
					{answer === undefined ? (
						<>
							<Button onClick={() => setAnswer("Not run")} variant="outline">
								Don't run
							</Button>
							<Button onClick={() => setAnswer("Ran")}>Run it</Button>
						</>
					) : (
						<>
							<Badge tone={answer === "Ran" ? "positive" : "neutral"}>{answer}</Badge>
							<Button onClick={() => setAnswer(undefined)} variant="ghost">
								Ask again
							</Button>
						</>
					)}
				</Request.Footer>
			</Request.Root>
			<Card.Root>
				<Card.Header>
					<Card.Title>Spring sale</Card.Title>
					<Badge tone="information">2 of 4</Badge>
				</Card.Header>
				<Steps.Root>
					{(
						[
							["Collect the old prices", "done"],
							["Work out the new ones", "done"],
							["Publish them", "current"],
							["Tell the team", "waiting"],
						] as const
					).map(([words, state]) => (
						<Steps.Step key={words} state={state}>
							{words}
						</Steps.Step>
					))}
				</Steps.Root>
			</Card.Root>
			<Card.Root className="scene-wide" flush>
				<Item.Group>
					<Item.Root>
						<Item.Content>
							<Item.Title>Price list</Item.Title>
							<Item.Description>Changed 4 minutes ago</Item.Description>
						</Item.Content>
						<Item.Actions>
							<Menu.Root>
								<Menu.Trigger asChild>
									<Button size="small" variant="outline">
										Actions
									</Button>
								</Menu.Trigger>
								<Menu.Content align="end">
									<Menu.Item>Rename</Menu.Item>
									<Menu.Item>Duplicate</Menu.Item>
									<Menu.Separator />
									<Menu.Item variant="danger">Delete</Menu.Item>
								</Menu.Content>
							</Menu.Root>
						</Item.Actions>
					</Item.Root>
				</Item.Group>
			</Card.Root>
			<Card.Root className="scene-wide">
				<Field.Root>
					<Field.Label>Name of the sale</Field.Label>
					<Input defaultValue="Spring sale" />
				</Field.Root>
				<Field.Root orientation="horizontal">
					<Field.Label>Show it on the home page</Field.Label>
					<Switch checked={shown} onCheckedChange={setShown} />
				</Field.Root>
			</Card.Root>
		</div>
	);
}

const PLUGIN = `import { Button } from "./primitives.web.ts";

<Button onClick={save}>Save</Button>`;
const STYLED = `@layer primitives.theme {
  [data-primitive="button"] {
    border-radius: 99px;
  }
}`;

function Demo() {
	const look = useLook();
	return (
		<>
			<header className="top">
				<strong>Primitives</strong>
				<nav aria-label="Links">
					<a href={GUIDE}>Write a theme</a>
					<a href={REPOSITORY}>GitHub</a>
				</nav>
			</header>
			<main>
				<div className="hero">
					<div className="words">
						<h1>UI parts for Pi&nbsp;Roam plugins</h1>
						<p>
							Buttons, dialogs, menus, form fields and lists for <a href="https://pi.dev/roam">Pi Roam</a>. A
							theme can restyle them in every plugin that uses them. Pick one below and this whole page changes.
						</p>
						<Install />
					</div>
				</div>
				<Bar look={look} />
				<div className="body" id="parts">
					<Scene />
					<section aria-labelledby="how" className="how">
						<h2 id="how">How it works</h2>
						<figure>
							<figcaption>Your plugin imports a part.</figcaption>
							<pre>{PLUGIN}</pre>
						</figure>
						<figure>
							<figcaption>A theme styles that part by its name.</figcaption>
							<pre>{STYLED}</pre>
						</figure>
					</section>
					<div className="gallery">
						<GalleryParts />
					</div>
				</div>
			</main>
			<footer>
				<p>
					MIT. Built on <a href="https://www.radix-ui.com/primitives">Radix Primitives</a> and{" "}
					<a href="https://cmdk.paco.me">cmdk</a>. Plain and Moss use Pi's own fonts inside Pi Roam. I can't ship
					those, so here they fall back to Helvetica or Arial.
				</p>
			</footer>
		</>
	);
}

const page = document.querySelector("#page");
if (page !== null)
	createRoot(page).render(
		<StrictMode>
			<Demo />
		</StrictMode>,
	);
