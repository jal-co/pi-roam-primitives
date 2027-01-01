import { type ComponentProps, createContext, use, useCallback, useEffect, useId, useMemo, useState } from "react";
import { Checkbox, Menu, Radio, RadioGroup, Switch } from "./base-ui.js";
import { Check, Down } from "./icons.tsx";
import { MenuContent, MenuRadioItem, MenuRoot } from "./menu.tsx";
import { checked, drawn, opened, Slot } from "./named.tsx";
import type {
	ButtonProps,
	CheckProps,
	FieldProps,
	InputGroup,
	PartProps,
	Radio as RadioParts,
	SelectProps,
} from "./primitives.web.ts";

export function ButtonPart({
	variant = "primary",
	size = "medium",
	iconOnly = false,
	asChild = false,
	type = "button",
	...props
}: ButtonProps) {
	const shared = {
		...props,
		"data-icon-only": iconOnly ? "" : undefined,
		"data-primitive": "button",
		"data-size": size,
		"data-variant": variant,
	};
	return asChild ? <Slot {...shared} /> : <button {...shared} type={type} />;
}

type FieldWords = {
	readonly id: string;
	readonly invalid: boolean;
	readonly said: readonly string[];
	readonly say: (id: string) => () => void;
};
const InField = createContext<FieldWords | undefined>(undefined);

/** Whether a label is around: a group in it would keep its words from naming the control. */
const InLabel = createContext(false);

export function FieldRoot({ orientation = "vertical", invalid = false, asChild = false, ...props }: FieldProps) {
	const id = useId();
	const [said, setSaid] = useState<readonly string[]>([]);
	const say = useCallback((own: string) => {
		setSaid((now) => [...now, own]);
		return () => setSaid((now) => now.filter((each) => each !== own));
	}, []);
	const words = useMemo<FieldWords>(() => ({ id, invalid, said, say }), [id, invalid, said, say]);
	const Element = asChild ? Slot : "div";
	const labels = use(InLabel);
	return (
		<InField value={words}>
			<Element
				role={labels ? undefined : "group"}
				{...props}
				data-invalid={invalid ? "" : undefined}
				data-orientation={orientation}
				data-primitive="field"
			/>
		</InField>
	);
}

export function FieldLabel({ asChild = false, ...props }: PartProps<"label">) {
	const field = use(InField);
	const Element = asChild ? Slot : "label";
	return (
		<InLabel value={true}>
			<Element htmlFor={field?.id} id={field && `${field.id}-label`} {...props} data-primitive="field-label" />
		</InLabel>
	);
}

/** Words the field's control is described by, while they are there. */
function useSaid(given: string | undefined): string {
	const own = useId();
	const id = given ?? own;
	const say = use(InField)?.say;
	useEffect(() => say?.(id), [say, id]);
	return id;
}

export function FieldDescription({ asChild = false, id, ...props }: PartProps<"p">) {
	const Element = asChild ? Slot : "p";
	return <Element {...props} data-primitive="field-description" id={useSaid(id)} />;
}

export function FieldError({ children, ...props }: PartProps<"p">) {
	return children ? <Wrong {...props}>{children}</Wrong> : null;
}

function Wrong({ asChild = false, id, ...props }: PartProps<"p">) {
	const Element = asChild ? Slot : "p";
	return <Element role="alert" {...props} data-primitive="field-error" id={useSaid(id)} />;
}

type Control = Pick<ComponentProps<"input">, "id" | "aria-describedby" | "aria-invalid">;

/** What a control says of itself in a `Field`: what it is given itself goes first. */
function useControl(given: Control): Control {
	const field = use(InField);
	return {
		id: given.id ?? field?.id,
		"aria-describedby": given["aria-describedby"] ?? (field?.said.join(" ") || undefined),
		"aria-invalid": given["aria-invalid"] ?? (field?.invalid || undefined),
	};
}

export function InputPart(props: ComponentProps<"input">) {
	return <input {...props} {...useControl(props)} data-primitive="input" />;
}

export function TextareaPart(props: ComponentProps<"textarea">) {
	return <textarea {...props} {...useControl(props)} data-primitive="textarea" />;
}

export function InputGroupAddon({
	align = "start",
	asChild = false,
	...props
}: ComponentProps<typeof InputGroup.Addon>) {
	const Element = asChild ? Slot : "div";
	return <Element {...props} data-align={align} data-primitive="input-group-addon" />;
}

function pressed<Props extends object>(props: Props) {
	// SAFETY: Base UI types these as a span and hands them on as they are, to the button `drawn` makes of it.
	return props as Omit<Props, keyof ComponentProps<"span">> & ComponentProps<"span">;
}

export function CheckboxPart({ onCheckedChange, ...props }: CheckProps) {
	return (
		<Checkbox.Root
			{...pressed(props)}
			{...useControl(props)}
			nativeButton
			onCheckedChange={(next) => onCheckedChange(next)}
			render={drawn("checkbox", "button", false, checked)}
		>
			<Checkbox.Indicator render={drawn("checkbox-indicator", "span", false, checked)}>
				<Check />
			</Checkbox.Indicator>
		</Checkbox.Root>
	);
}

export function SwitchPart({
	size = "medium",
	onCheckedChange,
	...props
}: CheckProps & { readonly size?: "small" | "medium" }) {
	return (
		<Switch.Root
			{...pressed(props)}
			{...useControl(props)}
			data-size={size}
			nativeButton
			onCheckedChange={(next) => onCheckedChange(next)}
			render={drawn("switch", "button", false, checked)}
		>
			<Switch.Thumb render={drawn("switch-thumb", "span", false, checked)} />
		</Switch.Root>
	);
}

export function RadioGroupPart({ asChild, onValueChange, ...props }: ComponentProps<typeof RadioParts.Group>) {
	const field = use(InField);
	const { "aria-describedby": describedBy, "aria-invalid": invalid } = useControl(props);
	return (
		<InField value={undefined}>
			<RadioGroup
				aria-labelledby={props["aria-label"] === undefined && field ? `${field.id}-label` : undefined}
				{...props}
				aria-describedby={describedBy}
				aria-invalid={invalid}
				onValueChange={(next) => onValueChange(next)}
				render={drawn("radio-group", "div", asChild)}
			/>
		</InField>
	);
}

/** Each item has a `Field` of its own for its label: the one around the group names the group. */
export function RadioItem(props: ComponentProps<typeof RadioParts.Item>) {
	return (
		<Radio.Root
			{...pressed(props)}
			{...useControl(props)}
			nativeButton
			render={drawn("radio", "button", false, checked)}
		>
			<Radio.Indicator render={drawn("radio-indicator", "span", false, checked)} />
		</Radio.Root>
	);
}

export function SelectPart({ label, value, onValueChange, options, placeholder = "", ...props }: SelectProps) {
	const field = use(InField);
	const control = useControl(props);
	const chosen = options.find((option) => option.value === value)?.label;
	const own = useId();
	const shown = `${control.id ?? own}-value`;
	return (
		<MenuRoot>
			<Menu.Trigger
				type="button"
				// Both what is chosen here and the choice made: the button's words are only the second.
				aria-label={label && `${label}: ${chosen ?? placeholder}`}
				aria-labelledby={!label && field ? `${field.id}-label ${shown}` : undefined}
				{...props}
				{...control}
				data-placeholder={chosen === undefined ? "" : undefined}
				render={drawn("select", "button", false, opened)}
			>
				<span data-primitive="select-value" id={shown}>
					{chosen ?? placeholder}
				</span>
				<span data-primitive="select-icon">
					<Down />
				</span>
			</Menu.Trigger>
			<MenuContent align="start">
				<Menu.RadioGroup onValueChange={(next) => onValueChange(next)} value={value}>
					{options.map((option) => (
						<MenuRadioItem disabled={option.disabled} key={option.value} value={option.value}>
							{option.label}
						</MenuRadioItem>
					))}
				</Menu.RadioGroup>
			</MenuContent>
		</MenuRoot>
	);
}
