import { createAssetOptions, type Paths, withI18nPrefix } from "@acdh-oeaw/keystatic-lib";
import { fields } from "@keystatic/core";

import * as validation from "@/lib/content/keystatic/validation";
import { linkKinds, navigationLinkKinds } from "@/lib/content/options";
import type { IntlLanguage } from "@/lib/i18n/locales";

function createLinkFields(locale: IntlLanguage) {
	return {
		external: fields.url({
			label: "URL",
			validation: { isRequired: true },
		}),
		hash: fields.text({
			label: "Heading identifier",
			description: "For example `#first-heading`.",
			validation: { isRequired: true, pattern: validation.urlFragment },
		}),
		pages: fields.object({
			id: fields.relationship({
				label: "Page",
				validation: { isRequired: true },
				collection: withI18nPrefix("pages", locale),
			}),
			hash: fields.text({
				label: "URL fragment",
				description: "For example `#first-heading`.",
				validation: { isRequired: false, pattern: validation.urlFragmentOptional },
			}),
		}),
	};
}

// oxlint-disable-next-line typescript/explicit-module-boundary-types
export function createLinkSchema<TPath extends `/${string}/`>(
	downloadPath: Paths<TPath>["downloadPath"],
	locale: IntlLanguage,
) {
	return fields.conditional(
		fields.select({
			label: "Kind",
			options: linkKinds,
			defaultValue: "external",
		}),
		{
			...createLinkFields(locale),
			download: fields.file({
				label: "Download",
				validation: { isRequired: true },
				...createAssetOptions(downloadPath),
			}),
		},
	);
}

/** Same as `createLinkSchema`, but without downloads, which are unexpected in a navigation menu. */
// oxlint-disable-next-line typescript/explicit-module-boundary-types
export function createNavigationLinkSchema(locale: IntlLanguage) {
	return fields.conditional(
		fields.select({
			label: "Kind",
			options: navigationLinkKinds,
			defaultValue: "external",
		}),
		createLinkFields(locale),
	);
}
