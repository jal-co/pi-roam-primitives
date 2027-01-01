import { type ComponentProps, createContext, type MouseEvent, type RefObject, use, useRef } from "react";
import { Menu } from "./base-ui.js";
import { Check, Onward } from "./icons.tsx";
import { checked, drawn, opened } from "./named.tsx";
import { allows, type Change, Floating, PopupRoot, usePagePopup } from "./popup.tsx";
import type { MenuItemProps, Menu as MenuParts } from "./primitives.web.ts";

/** The press an item's `onSelect` prevented, which leaves the menu and those around it open. */
const Kept = createContext<RefObject<Event | undefined>>({ current: undefined });

export function MenuRoot({ children, modal, ...state }: ComponentProps<typeof MenuParts.Root>) {
	const { open, onOpenChange } = usePagePopup(state);
	const kept = useRef<Event>(undefined);
	const why = useRef<string>(undefined);
	const change = (next: boolean, details: Change) => {
		if (!next && details.event === kept.current) return details.cancel();
		why.current = details.reason;
		onOpenChange(next);
	};
	return (
		<Menu.Root modal={modal} onOpenChange={change} open={open}>
			<Kept value={kept}>
				<PopupRoot why={why}>{children}</PopupRoot>
			</Kept>
		</Menu.Root>
	);
}

export function MenuSub({ children }: ComponentProps<typeof MenuParts.Sub>) {
	const kept = use(Kept);
	return (
		<Menu.SubmenuRoot onOpenChange={(next, details) => next || details.event !== kept.current || details.cancel()}>
			{children}
		</Menu.SubmenuRoot>
	);
}

export function MenuContent({ align = "center", ...props }: ComponentProps<typeof MenuParts.Content>) {
	return <Floating {...props} align={align} name="menu-content" parts={Menu} />;
}

export function MenuSubContent(props: ComponentProps<typeof MenuParts.SubContent>) {
	return <Floating {...props} name="menu-sub-content" parts={Menu} sideOffset={0} />;
}

/** An item's press: `onSelect` first, which may keep the menu open. */
function useSelect({ onSelect, onClick }: Pick<MenuItemProps, "onSelect" | "onClick">) {
	const kept = use(Kept);
	return (event: MouseEvent<HTMLDivElement>) => {
		onClick?.(event);
		if (onSelect && !allows(onSelect, event.currentTarget)) kept.current = event.nativeEvent;
	};
}

export function MenuItem({ variant, asChild, onSelect, ...props }: ComponentProps<typeof MenuParts.Item>) {
	return (
		<Menu.Item
			{...props}
			data-variant={variant}
			onClick={useSelect({ onSelect, onClick: props.onClick })}
			render={drawn("menu-item", "div", asChild)}
		/>
	);
}

export function MenuCheckboxItem({
	asChild,
	onSelect,
	onCheckedChange,
	children,
	...props
}: ComponentProps<typeof MenuParts.CheckboxItem>) {
	return (
		<Menu.CheckboxItem
			{...props}
			closeOnClick
			onCheckedChange={(next) => onCheckedChange(next)}
			onClick={useSelect({ onSelect, onClick: props.onClick })}
			render={drawn("menu-checkbox-item", "div", asChild, checked)}
		>
			{children}
			<Menu.CheckboxItemIndicator render={drawn("menu-item-indicator", "span", false, checked)}>
				<Check />
			</Menu.CheckboxItemIndicator>
		</Menu.CheckboxItem>
	);
}

export function MenuRadioGroup({ asChild, onValueChange, ...props }: ComponentProps<typeof MenuParts.RadioGroup>) {
	return (
		<Menu.RadioGroup
			{...props}
			onValueChange={(next) => onValueChange(next)}
			render={drawn("menu-radio-group", "div", asChild)}
		/>
	);
}

export function MenuRadioItem({ asChild, onSelect, children, ...props }: ComponentProps<typeof MenuParts.RadioItem>) {
	return (
		<Menu.RadioItem
			{...props}
			closeOnClick
			onClick={useSelect({ onSelect, onClick: props.onClick })}
			render={drawn("menu-radio-item", "div", asChild, checked)}
		>
			{children}
			<Menu.RadioItemIndicator render={drawn("menu-item-indicator", "span", false, checked)}>
				<Check />
			</Menu.RadioItemIndicator>
		</Menu.RadioItem>
	);
}

export function MenuSubTrigger({ asChild, children, ...props }: ComponentProps<typeof MenuParts.SubTrigger>) {
	return (
		<Menu.SubmenuTrigger {...props} render={drawn("menu-sub-trigger", "div", asChild, opened)}>
			{children}
			<span data-primitive="menu-sub-arrow">
				<Onward />
			</span>
		</Menu.SubmenuTrigger>
	);
}
