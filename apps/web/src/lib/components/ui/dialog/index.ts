export type { DialogContext } from "./context";
export { default as Dialog, default as Root } from "./dialog.svelte";
export {
	default as DialogClose,
	default as Close,
} from "./dialog-close.svelte";
export {
	default as DialogContent,
	default as Content,
} from "./dialog-content.svelte";
export {
	default as DialogDescription,
	default as Description,
} from "./dialog-description.svelte";
export {
	default as DialogFooter,
	default as Footer,
} from "./dialog-footer.svelte";
export {
	default as DialogHeader,
	default as Header,
} from "./dialog-header.svelte";
export {
	default as DialogTitle,
	default as Title,
} from "./dialog-title.svelte";
export {
	default as DialogTrigger,
	default as Trigger,
} from "./dialog-trigger.svelte";
export {
	type DialogMotion,
	type DialogSize,
	type DialogVariant,
	dialogFrame,
	dialogWidth,
} from "./variants";
