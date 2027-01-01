import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { appView, Components, command, componentOf, pageHold } from "@earendil-works/pi-roam/v1/web";
import { Collapsible, Command, Dialog, Menu, Popover } from "./base-ui.js";
import { CardRoot, RequestQuote, RequestRoot, RequestTitle, StepMark, StepRow } from "./cards.tsx";
import { DialogContent, DialogRoot } from "./dialog.tsx";
import * as show from "./display.tsx";
import * as float from "./floating.tsx";
import * as form from "./form.tsx";
import { Gallery, GalleryApp, GalleryCommand, OpenGallery } from "./gallery.tsx";
import { Glass } from "./icons.tsx";
import * as menu from "./menu.tsx";
import { messages } from "./messages.ts";
import { box, named, opened, part as own } from "./named.tsx";
import * as part from "./primitives.web.ts";
import * as tabs from "./tabs.tsx";
import "./primitives.css";
import "./fields.css";
import "./display.css";
import "./cards.css";

export default defineFacet((_host, self) => {
	self.contribute(Components, [
		componentOf(part.Button, form.ButtonPart),

		componentOf(part.Field.Root, form.FieldRoot),
		componentOf(part.Field.Label, form.FieldLabel),
		componentOf(part.Field.Description, form.FieldDescription),
		componentOf(part.Field.Error, form.FieldError),
		componentOf(part.Field.Group, box("field-group", "div")),
		componentOf(part.Field.Set, box("field-set", "fieldset")),
		componentOf(part.Field.Legend, box("field-legend", "legend")),
		componentOf(part.Input, form.InputPart),
		componentOf(part.Textarea, form.TextareaPart),
		componentOf(part.InputGroup.Root, box("input-group", "div", { role: "group" })),
		componentOf(part.InputGroup.Addon, form.InputGroupAddon),
		componentOf(part.Checkbox, form.CheckboxPart),
		componentOf(part.Switch, form.SwitchPart),
		componentOf(part.Radio.Group, form.RadioGroupPart),
		componentOf(part.Radio.Item, form.RadioItem),
		componentOf(part.Select, form.SelectPart),

		componentOf(part.Dialog.Root, DialogRoot),
		componentOf(part.Dialog.Content, DialogContent),
		componentOf(part.Dialog.Header, box("dialog-header", "div")),
		componentOf(part.Dialog.Title, own("dialog-title", "h2", Dialog.Title)),
		componentOf(part.Dialog.Description, own("dialog-description", "p", Dialog.Description)),
		componentOf(part.Dialog.Body, box("dialog-body", "div")),
		componentOf(part.Dialog.Footer, box("dialog-footer", "div")),
		componentOf(part.Dialog.Close, own("dialog-close", "button", Dialog.Close)),

		componentOf(part.Menu.Root, menu.MenuRoot),
		componentOf(part.Menu.Trigger, own("menu-trigger", "button", Menu.Trigger, opened)),
		componentOf(part.Menu.Content, menu.MenuContent),
		componentOf(part.Menu.Item, menu.MenuItem),
		componentOf(part.Menu.CheckboxItem, menu.MenuCheckboxItem),
		componentOf(part.Menu.RadioGroup, menu.MenuRadioGroup),
		componentOf(part.Menu.RadioItem, menu.MenuRadioItem),
		componentOf(part.Menu.Label, box("menu-label", "div")),
		componentOf(part.Menu.Separator, box("menu-separator", "div", { role: "separator" })),
		componentOf(part.Menu.Shortcut, box("menu-shortcut", "span")),
		componentOf(part.Menu.Sub, menu.MenuSub),
		componentOf(part.Menu.SubTrigger, menu.MenuSubTrigger),
		componentOf(part.Menu.SubContent, menu.MenuSubContent),

		componentOf(part.Popover.Root, float.PopoverRoot),
		componentOf(part.Popover.Trigger, own("popover-trigger", "button", Popover.Trigger, opened)),
		componentOf(part.Popover.Anchor, float.PopoverAnchor),
		componentOf(part.Popover.Content, float.PopoverContent),
		componentOf(part.Popover.Title, box("popover-title", "div")),
		componentOf(part.Popover.Description, box("popover-description", "p")),
		componentOf(part.Tooltip.Root, float.TooltipRoot),
		componentOf(part.Tooltip.Trigger, float.TooltipTrigger),
		componentOf(part.Tooltip.Content, float.TooltipContent),
		componentOf(part.Tooltip.Group, float.TooltipGroup),
		componentOf(part.HoverCard.Root, float.HoverCardRoot),
		componentOf(part.HoverCard.Trigger, float.HoverCardTrigger),
		componentOf(part.HoverCard.Content, float.HoverCardContent),

		componentOf(part.Tabs.Root, tabs.TabsRoot),
		componentOf(part.Tabs.List, tabs.TabsList),
		componentOf(part.Tabs.Trigger, tabs.TabsTrigger),
		componentOf(part.Tabs.Content, tabs.TabsContent),
		componentOf(part.Collapsible.Root, own("collapsible", "div", Collapsible.Root, opened)),
		componentOf(part.Collapsible.Trigger, own("collapsible-trigger", "button", Collapsible.Trigger, opened)),
		componentOf(part.Collapsible.Content, own("collapsible-content", "div", Collapsible.Panel, opened)),
		componentOf(part.Command.Root, named("command", Command)),
		componentOf(part.Command.Input, show.CommandInput),
		componentOf(part.Command.List, named("command-list", Command.List)),
		componentOf(part.Command.Empty, named("command-empty", Command.Empty)),
		componentOf(part.Command.Group, named("command-group", Command.Group)),
		componentOf(part.Command.Item, show.CommandItem),

		componentOf(part.Item.Group, box("item-group", "div", { role: "list" })),
		componentOf(part.Item.Root, show.ItemRoot),
		componentOf(part.Item.Media, box("item-media", "div")),
		componentOf(part.Item.Content, box("item-content", "div")),
		componentOf(part.Item.Title, box("item-title", "div")),
		componentOf(part.Item.Description, box("item-description", "p")),
		componentOf(part.Item.Actions, box("item-actions", "div")),
		componentOf(part.Card.Root, CardRoot),
		componentOf(part.Card.Header, box("card-header", "div")),
		componentOf(part.Card.Title, box("card-title", "div")),
		componentOf(part.Card.Description, box("card-description", "div")),
		componentOf(part.Card.Footer, box("card-footer", "div")),
		componentOf(part.Request.Root, RequestRoot),
		componentOf(part.Request.Header, box("request-header", "div")),
		componentOf(part.Request.Title, RequestTitle),
		componentOf(part.Request.Description, box("request-description", "div")),
		componentOf(part.Request.Body, box("request-body", "div")),
		componentOf(part.Request.Quote, RequestQuote),
		componentOf(part.Request.Footer, box("request-footer", "div")),
		componentOf(part.Steps.Root, box("steps", "ol")),
		componentOf(part.Steps.Step, StepRow),
		componentOf(part.Steps.Mark, StepMark),
		componentOf(part.Rail.Group, box("rail-group", "div")),
		componentOf(part.Rail.Label, box("rail-label", "div")),
		componentOf(part.Rail.List, box("rail-list", "ul")),
		componentOf(part.Rail.Item, box("rail-item", "li")),
		componentOf(part.Rail.Row, show.RailRow),
		componentOf(part.Rail.Action, box("rail-action", "button", { type: "button" })),
		componentOf(part.Rail.Sub, box("rail-sub", "ul")),

		componentOf(part.Badge, show.BadgePart),
		componentOf(part.Alert.Root, show.AlertRoot),
		componentOf(part.Alert.Title, box("alert-title", "div")),
		componentOf(part.Alert.Description, box("alert-description", "div")),
		componentOf(part.Alert.Actions, box("alert-actions", "div")),
		componentOf(part.ErrorLine, show.ErrorLinePart),
		componentOf(part.Empty.Root, box("empty", "div")),
		componentOf(part.Empty.Media, box("empty-media", "div")),
		componentOf(part.Empty.Title, box("empty-title", "div")),
		componentOf(part.Empty.Description, box("empty-description", "div")),
		componentOf(part.Empty.Actions, box("empty-actions", "div")),
		componentOf(part.Loading, show.LoadingPart),
		componentOf(part.Spinner, show.SpinnerPart),
		componentOf(part.Skeleton, box("skeleton", "div", { "aria-hidden": true })),
		componentOf(part.Progress, show.ProgressPart),
		componentOf(part.Separator, show.SeparatorPart),
		componentOf(part.Kbd, box("kbd", "kbd")),
	]);
	self.contribute(Translations, messages.translations);
	appView(self, {
		id: GalleryApp,
		title: messages.message("title"),
		icon: Glass,
		component: Gallery,
		listed: false,
	});
	command(self, OpenGallery);
	pageHold(self, GalleryCommand);
});
