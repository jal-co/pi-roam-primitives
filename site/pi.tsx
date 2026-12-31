// What this plugin asks of Pi Roam, for a page without one: a place to register its parts, and to open what floats. Each name
// here is one of `@earendil-works/pi-roam/v1…`; `build.mjs` puts this file in its place.
import { type ComponentType, createElement, useCallback, useMemo, useState } from "react";

type Part = ComponentType<Record<string, unknown>>;
type Host = { readonly contribute: (registry: unknown, values: unknown) => void };

const parts = new Map<Part, Part>();

export function plugin(name: string) {
	return {
		id: (own: string) => `${name}.${own}`,
		app: (own: string) => `${name}.${own}`,
		component(own: string): Part {
			const Named: Part = (props) => {
				const drawn = parts.get(Named);
				return drawn === undefined ? null : createElement(drawn, props);
			};
			Named.displayName = `${name}.${own}`;
			return Named;
		},
		messages: <Words extends object>({ en }: { readonly en: Words }) => ({
			en,
			translations: en,
			message: (key: keyof Words) => en[key],
		}),
	};
}

export const Components = "components";
export const Translations = "translations";
export const componentOf = (named: Part, drawn: Part) => ({ named, drawn });

/** Runs the plugin's facet at once: its parts are what this page is after. */
export function defineFacet(facet: (host: undefined, self: Host) => void) {
	facet(undefined, {
		contribute(registry, values) {
			if (registry !== Components) return;
			for (const { named, drawn } of values as readonly ReturnType<typeof componentOf>[]) parts.set(named, drawn);
		},
	});
	return facet;
}
export const appView = () => {};
export const command = () => {};
export const pageHold = () => {};

export const useMessages = <Words extends object>(messages: { readonly en: Words }) => ({
	t: (key: keyof Words, ...given: readonly unknown[]) => {
		const words = messages.en[key];
		return typeof words === "function" ? words(...given) : words;
	},
});

export function useSheet() {
	const [open, setOpen] = useState<ReadonlyMap<string, (() => void) | undefined>>(new Map());
	const close = useCallback(() => {
		setOpen((now) => {
			for (const ended of now.values()) if (ended !== undefined) queueMicrotask(ended);
			return new Map();
		});
	}, []);
	return useMemo(
		() => ({
			open: (id: string, options?: { readonly ended?: () => void }) =>
				setOpen((now) => (now.has(id) ? now : new Map([...now, [id, options?.ended]]))),
			close,
			isOpen: (id: string) => open.has(id),
		}),
		[open, close],
	);
}

export function usePopup() {
	const [open, onOpenChange] = useState(false);
	return { open, onOpenChange };
}

// The gallery's app in Pi, which this page doesn't show.
export const homePath = () => "";
export const navigate = () => {};
export const useAction = () => ({ run: () => {}, error: undefined });
export const useCommand = () => {};
export const useLinks = () => ({ replace: () => {} });
export const useMe = () => undefined;
export const usePreference = () => ["system", () => {}];
export const PluginsApp = "plugins";
export const Theme = "theme";
