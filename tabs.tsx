import { type ComponentProps, createContext, use } from "react";
import { Tabs } from "./base-ui.js";
import { active, drawn } from "./named.tsx";
import type { Tabs as TabsParts } from "./primitives.web.ts";

/** Whether an arrow key also opens the tab it goes to. */
const Follows = createContext(true);

export function TabsRoot({
	activationMode = "automatic",
	asChild,
	onValueChange,
	...props
}: ComponentProps<typeof TabsParts.Root>) {
	return (
		<Follows value={activationMode === "automatic"}>
			<Tabs.Root {...props} onValueChange={(next) => onValueChange(next)} render={drawn("tabs", "div", asChild)} />
		</Follows>
	);
}

export function TabsList({ asChild, ...props }: ComponentProps<typeof TabsParts.List>) {
	return <Tabs.List {...props} activateOnFocus={use(Follows)} render={drawn("tabs-list", "div", asChild)} />;
}

export function TabsTrigger({ asChild, ...props }: ComponentProps<typeof TabsParts.Trigger>) {
	return <Tabs.Tab {...props} render={drawn("tabs-trigger", "button", asChild, active)} />;
}

export function TabsContent({ asChild, ...props }: ComponentProps<typeof TabsParts.Content>) {
	return (
		<Tabs.Panel
			{...props}
			render={drawn<{ readonly hidden: boolean }>("tabs-content", "div", asChild, ({ hidden }) =>
				hidden ? "inactive" : "active",
			)}
		/>
	);
}
