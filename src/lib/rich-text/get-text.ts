import type { RichTextNode } from "@acdh-oeaw/cms/schema";

/** The plain text of nodes, for example for the id of a heading. */
export function getText(nodes: ReadonlyArray<RichTextNode>): string {
	return nodes
		.map((node) => {
			return "text" in node ? node.text : getText(node.content ?? []);
		})
		.join("");
}
