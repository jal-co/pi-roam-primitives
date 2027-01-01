import {
	type ComponentProps,
	type ComponentType,
	createElement,
	type HTMLAttributes,
	isValidElement,
	type ReactElement,
	type ReactNode,
} from "react";
import { useRender } from "./base-ui.js";
import type { PartProps } from "./primitives.web.ts";

type Tag = "a" | "button" | "div" | "fieldset" | "h2" | "kbd" | "legend" | "li" | "ol" | "p" | "span" | "ul";

/** Its one child, with these props: the child's own win, and its handlers go first. */
export function Slot({ children, ...props }: ComponentProps<Exclude<Tag, "fieldset">>) {
	return useRender({ render: isValidElement(children) ? children : undefined, props });
}

/** `Part`, with the name its styles find it by. */
export function named<Props extends object>(name: string, Part: ComponentType<Props>) {
	return (props: Props): ReactElement => <Part {...props} data-primitive={name} />;
}

/** An element with its name, or its one child with it. `fixed` is what it has unless it is given another. */
export function box<Element extends Tag>(name: string, tag: Element, fixed?: ComponentProps<Element>) {
	return ({ asChild = false, ...props }: PartProps<Exclude<Element, "h2">>): ReactElement =>
		createElement(asChild ? Slot : tag, { ...fixed, ...props, "data-primitive": name });
}

type Says<State> = (state: State) => string;

/** How a part of Base UI is drawn: by its name, with its state as the contract has it. */
export function drawn<State>(name: string, tag: Tag, asChild = false, says?: Says<State>) {
	return (props: HTMLAttributes<HTMLElement>, state: State): ReactElement => {
		const shared = {
			...(tag === "button" && !asChild ? { type: "button" } : undefined),
			...props,
			...(says ? { "data-state": says(state) } : undefined),
			"data-primitive": name,
		};
		return createElement(asChild ? Slot : tag, shared);
	};
}

/** A part of Base UI as one of ours. */
export function part<State>(
	name: string,
	tag: Tag,
	Part: ComponentType<{ readonly render?: (props: HTMLAttributes<HTMLElement>, state: State) => ReactElement }>,
	says?: Says<State>,
) {
	return ({ asChild, ...props }: { readonly asChild?: boolean; readonly children?: ReactNode }): ReactElement => (
		<Part {...props} render={drawn(name, tag, asChild, says)} />
	);
}

export const opened = (state: { readonly open: boolean }) => (state.open ? "open" : "closed");
export const checked = (state: { readonly checked: boolean }) => (state.checked ? "checked" : "unchecked");
export const active = (state: { readonly active: boolean }) => (state.active ? "active" : "inactive");
