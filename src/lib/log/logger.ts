import { formatRecord, type LogFields, type LogLevel } from "@/lib/log/format-record";

function write(level: LogLevel, message: string, fields?: LogFields, error?: unknown): void {
	if (import.meta.env.PROD) {
		console.log(formatRecord({ error, fields, level, message }));
		return;
	}

	const details = [fields, error].filter((value) => {
		return value != null;
	});
	console[level](message, ...details);
}

/** For code which runs on the server. Writes json in production, and readable text in development. */
export const logger = {
	info(message: string, fields?: LogFields): void {
		write("info", message, fields);
	},
	warn(message: string, fields?: LogFields): void {
		write("warn", message, fields);
	},
	error(message: string, error: unknown, fields?: LogFields): void {
		write("error", message, fields, error);
	},
};
