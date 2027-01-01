import { type ComponentProps, createContext, use, useId, useRef } from "react";
import { Popover, PreviewCard, Tooltip } from "./base-ui.js";
import { drawn, opened, Slot } from "./named.tsx";
import { type Change, Floating, PopupRoot, useAnchor, usePagePopup } from "./popup.tsx";
import type {
	HoverCard as HoverCardParts,
	PlacedProps,
	Popover as PopoverParts,
	PopupRootProps,
	Tooltip as TooltipParts,
} from "./primitives.web.ts";

export function PopoverRoot({ children, ...state }: PopupRootProps) {
	const { open, onOpenChange } = usePagePopup(state);
	const why = useRef<string>(undefined);
	const change = (next: boolean, details: Change) => {
		why.current = details.reason;
		onOpenChange(next);
	};
	return (
		<Popover.Root onOpenChange={change} open={open}>
			<PopupRoot why={why}>{children}</PopupRoot>
		</Popover.Root>
	);
}

export function PopoverAnchor({ asChild, ...props }: ComponentProps<typeof PopoverParts.Anchor>) {
	const Element = asChild ? Slot : "div";
	return <Element {...props} data-primitive="popover-anchor" ref={useAnchor()} />;
}

export function PopoverContent(props: ComponentProps<typeof PopoverParts.Content>) {
	return <Floating {...props} focuses name="popover-content" parts={Popover} />;
}

/** The hoverable of the group a tooltip is in. */
const Grouped = createContext<boolean | undefined>(undefined);
/** The id of a tooltip's words, which describe its trigger. */
const Words = createContext<string | undefined>(undefined);

export function TooltipGroup({ delay = 500, hoverable = true, children }: ComponentProps<typeof TooltipParts.Group>) {
	return (
		<Tooltip.Provider delay={delay} timeout={300}>
			<Grouped value={hoverable}>{children}</Grouped>
		</Tooltip.Provider>
	);
}

export function TooltipRoot({ open, onOpenChange, children }: PopupRootProps) {
	const hoverable = use(Grouped);
	const root = (
		<Tooltip.Root
			disableHoverablePopup={hoverable === false}
			onOpenChange={(next) => onOpenChange?.(next)}
			open={open}
		>
			<Words value={useId()}>{children}</Words>
		</Tooltip.Root>
	);
	return hoverable === undefined ? <TooltipGroup>{root}</TooltipGroup> : root;
}

export function TooltipTrigger({ asChild, ...props }: ComponentProps<typeof TooltipParts.Trigger>) {
	const words = use(Words);
	return (
		<Tooltip.Trigger
			{...props}
			render={(own, state) =>
				drawn(
					"tooltip-trigger",
					"button",
					asChild,
					opened,
				)({ ...own, "aria-describedby": state.open ? words : props["aria-describedby"] }, state)
			}
		/>
	);
}

export function TooltipContent(props: PlacedProps) {
	return <Floating id={use(Words)} role="tooltip" {...props} name="tooltip-content" parts={Tooltip} />;
}

const Delays = createContext<{ readonly delay?: number; readonly closeDelay?: number }>({});

export function HoverCardRoot({
	open,
	onOpenChange,
	openDelay = 700,
	closeDelay = 300,
	children,
}: ComponentProps<typeof HoverCardParts.Root>) {
	return (
		<PreviewCard.Root onOpenChange={(next) => onOpenChange?.(next)} open={open}>
			<Delays value={{ delay: openDelay, closeDelay }}>{children}</Delays>
		</PreviewCard.Root>
	);
}

export function HoverCardTrigger({ asChild, ...props }: ComponentProps<typeof HoverCardParts.Trigger>) {
	return (
		<PreviewCard.Trigger {...props} {...use(Delays)} render={drawn("hover-card-trigger", "a", asChild, opened)} />
	);
}

export function HoverCardContent(props: PlacedProps) {
	return <Floating {...props} name="hover-card-content" parts={PreviewCard} />;
}
