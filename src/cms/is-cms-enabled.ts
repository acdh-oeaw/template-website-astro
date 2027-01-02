import { env } from "@/config/env.config";

/**
 * The admin ui, and its api, are only served in the dev server, unless github mode is configured. In local mode, anyone
 * is signed in, and content is written to the file system of the server.
 */
export const isCmsEnabled = import.meta.env.DEV || env.CMS_MODE === "github";
