/** One coloured run of a highlighted line, e.g. a Shiki token mapped to `{ content, style }`. */
export type HighlightedToken = {
	content: string;
	style?: string;
	class?: string;
};

/** A line as plain text, or as tokens from any highlighter. */
export type HighlightedLine = string | HighlightedToken[];

/** Splits code into lines without the trailing empty one a final newline would add. */
export function codeLines(code: string): string[] {
	return code.replace(/\n$/, "").split("\n");
}

/** The inside of a highlighter's `<pre><code>` output, so it can sit in CodeBlockContent's own. */
export function innerCode(html: string): string {
	const match = /<code[^>]*>([\s\S]*)<\/code>/.exec(html);
	return match?.[1] ?? html;
}
