export const figureAlignments = [
	{ label: "Center", value: "center" },
	{ label: "Stretch", value: "stretch" },
] as const;

export type FigureAlignment = (typeof figureAlignments)[number]["value"];

export const navigationLinkKinds = [
	{ label: "Pages", value: "pages" },
	{ label: "Direct URL", value: "external" },
	{ label: "Heading identifier", value: "hash" },
] as const;

export const linkKinds = [
	...navigationLinkKinds,
	{ label: "Download", value: "download" },
] as const;

export type LinkKind = (typeof linkKinds)[number]["value"];

export const socialMediaKinds = [
	{ label: "Bluesky", value: "bluesky" },
	{ label: "Email", value: "email" },
	{ label: "Facebook", value: "facebook" },
	{ label: "Flickr", value: "flickr" },
	{ label: "GitHub", value: "github" },
	{ label: "Instagram", value: "instagram" },
	{ label: "LinkedIn", value: "linkedin" },
	{ label: "Mastodon", value: "mastodon" },
	{ label: "ORCID", value: "orcid" },
	{ label: "RSS Feed", value: "rss" },
	{ label: "Website", value: "website" },
	{ label: "YouTube", value: "youtube" },
] as const;

export type SocialMediaKind = (typeof socialMediaKinds)[number]["value"];

export interface SocialMediaLink {
	href: string;
	kind: SocialMediaKind;
}

export interface SocialMediaLinks {
	/** Profiles of the project itself, not of its publisher. */
	project: Array<SocialMediaLink>;
	publisher: Array<SocialMediaLink>;
}
