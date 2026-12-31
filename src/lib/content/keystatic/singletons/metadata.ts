import { createLabel, createSingleton } from "@acdh-oeaw/keystatic-lib";
import { fields, singleton } from "@keystatic/core";

import { socialMediaKinds } from "@/lib/content/options";

function createSocialMediaLinks(label: string) {
	return fields.array(
		fields.object(
			{
				kind: fields.select({
					label: "Kind",
					options: socialMediaKinds,
					defaultValue: "website",
				}),
				href: fields.url({
					label: "URL",
				}),
			},
			{
				label: "Social",
			},
		),
		{
			label,
			itemLabel(props) {
				return props.fields.kind.value;
			},
		},
	);
}

export const createMetadata = createSingleton("/metadata/", (paths, locale) => {
	return singleton({
		label: createLabel("Metadata", locale),
		path: paths.contentPath,
		format: { data: "json" },
		entryLayout: "form",
		schema: {
			title: fields.text({
				label: "Title",
				validation: { isRequired: true },
			}),
			description: fields.text({
				label: "Description",
				validation: { isRequired: true },
			}),
			creator: fields.text({
				label: "Creator",
				validation: { isRequired: true },
			}),
			manifest: fields.object(
				{
					name: fields.text({
						label: "Name",
						validation: { isRequired: true },
					}),
					"short-name": fields.text({
						label: "Short name",
						validation: { isRequired: true },
					}),
					description: fields.text({
						label: "Description",
						validation: { isRequired: true },
					}),
				},
				{
					label: "Webmanifest",
				},
			),
			social: fields.object(
				{
					project: createSocialMediaLinks("Project"),
					publisher: createSocialMediaLinks("Publisher"),
				},
				{
					label: "Social media",
					description:
						"Profiles of the project itself, and of its publisher, whose name is set in the creator field.",
				},
			),
		},
	});
});
