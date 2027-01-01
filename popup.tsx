import { usePopup } from "@earendil-works/pi-roam/v1/web";
import {
	type ComponentProps,
	type ComponentType,
	createContext,
	type ReactElement,
	type ReactNode,
	type RefObject,
	use,
	useEffect,
	useEffectEvent,
	useMemo,
	useRef,
	useState,
} from "react";
import type { Popover } from "./base-ui.js";
import { drawn, opened } from "./named.tsx";
import type { PlacedProps, PopupRootProps } from "./primitives.web.ts";

/** Why it opened or closed, from Base UI. */
export type Change = { readonly reason: string; readonly event: Event; readonly cancel: () => void };

type Popup = {
	/** Why it last opened or closed. */
	readonly why: RefObject<string | undefined>;
	readonly anchor: Element | null;
	readonly setAnchor: (anchor: Element | null) => void;
};
const InPopup = createContext<Popup | undefined>(undefined);

/** Around the parts of one popup: what its anchor and its content tell each other. */
export function PopupRoot({ why, children }: { readonly why: Popup["why"]; readonly children: ReactNode }) {
	const [anchor, setAnchor] = useState<Element | null>(null);
	return <InPopup value={useMemo(() => ({ why, anchor, setAnchor }), [why, anchor])}>{children}</InPopup>;
}

export const useAnchor = () => use(InPopup)?.setAnchor;

/** What floats, open as one of the page's popups: Back closes it, also when the plugin holds its state. */
export function usePagePopup({ open, onOpenChange }: Pick<PopupRootProps, "open" | "onOpenChange">) {
	const popup = usePopup();
	const change = popup.onOpenChange;
	useEffect(() => {
		if (open !== undefined) change(open);
	}, [open, change]);
	const was = useRef(false);
	const closed = useEffectEvent(() => {
		if (open) onOpenChange?.(false);
	});
	useEffect(() => {
		if (was.current && !popup.open) closed();
		was.current = popup.open;
	}, [popup.open]);
	return {
		open: open ?? popup.open,
		onOpenChange: (next: boolean) => {
			if (open === undefined) change(next);
			onOpenChange?.(next);
		},
	};
}

/** Whether the handler of an event it may prevent lets it go on. */
export function allows(handler: (event: Event) => void, at: Element | null): boolean {
	const event = new Event("primitive", { cancelable: true });
	// Dispatched, so that `event.currentTarget` is the part.
	const target = at ?? document.createElement("div");
	target.addEventListener("primitive", handler, { once: true });
	target.dispatchEvent(event);
	return !event.defaultPrevented;
}

/** Where the focus goes as it opens: its first field, with what is in it selected, so that typing replaces it. */
export function opening(content: () => HTMLElement | null, handler: ((event: Event) => void) | undefined) {
	return (by: string) => {
		const at = content();
		if ((handler && !allows(handler, at)) || at?.contains(document.activeElement)) return false;
		// A finger's keyboard would cover what just opened.
		if (by === "touch") return at;
		at?.addEventListener("focusin", ({ target }) => target instanceof HTMLInputElement && target.select(), {
			once: true,
		});
		return true;
	};
}

type PopupProps = Omit<ComponentProps<"div">, "ref"> & {
	readonly render: ReturnType<typeof drawn<{ readonly open: boolean }>>;
	/** A tooltip and a hover card have no focus to place, and are given none. */
	readonly initialFocus?: ReturnType<typeof opening>;
	readonly finalFocus?: () => boolean;
};
type Parts = {
	readonly Portal: ComponentType<Popover.Portal.Props>;
	readonly Positioner: ComponentType<Popover.Positioner.Props>;
	readonly Popup: ComponentType<PopupProps>;
};

type FloatingProps = PlacedProps & {
	readonly name: string;
	/** From Base UI. */
	readonly parts: Parts;
	/** The focus goes into it as it opens. A menu places its own. */
	readonly focuses?: boolean;
	readonly onOpenAutoFocus?: (event: Event) => void;
	/** Something outside was pressed or got the focus, which closed it. */
	readonly onInteractOutside?: () => void;
};

/** Base UI's measures under the names of the contract, which outlive a change of what is under it. */
const MEASURES = {
	"--trigger-width": "var(--anchor-width)",
	"--origin": "var(--transform-origin)",
};
/** Above the page and what is open already: the last one opened comes last. */
const LAYER = { position: "fixed", zIndex: "var(--semantic-number-layer-overlay)" } as const;

export function Floating({
	name,
	parts,
	focuses = false,
	asChild,
	side,
	align,
	sideOffset = 4,
	alignOffset,
	collisionPadding = 8,
	style,
	onOpenAutoFocus,
	onCloseAutoFocus,
	onInteractOutside,
	...props
}: FloatingProps): ReactElement {
	const { Portal, Positioner, Popup } = parts;
	const placed = useRef<HTMLDivElement>(null);
	const popup = () => placed.current?.querySelector<HTMLElement>(`[data-primitive="${name}"]`) ?? null;
	const { why, anchor } = use(InPopup) ?? {};
	const closing = onCloseAutoFocus && {
		finalFocus: () => {
			if (why?.current === "outside-press" || why?.current === "focus-out") onInteractOutside?.();
			return allows(onCloseAutoFocus, popup());
		},
	};
	const focus = focuses && { initialFocus: opening(popup, onOpenAutoFocus) };
	return (
		<Portal style={LAYER}>
			<Positioner
				align={align}
				alignOffset={alignOffset}
				anchor={anchor ?? undefined}
				collisionPadding={collisionPadding}
				positionMethod="fixed"
				ref={placed}
				side={side}
				sideOffset={sideOffset}
			>
				<Popup
					{...props}
					{...focus}
					{...closing}
					render={drawn(name, "div", asChild, opened)}
					style={{ ...MEASURES, ...style }}
				/>
			</Positioner>
		</Portal>
	);
}
