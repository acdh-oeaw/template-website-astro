import { stripVTControlCharacters } from "node:util";

export type LogLevel = "error" | "info" | "warn";

export type LogFields = Record<string, boolean | number | string | null | undefined>;

interface LogRecord {
	/** Anything which can be thrown. */
	error?: unknown;
	fields?: LogFields;
	level: LogLevel;
	message: string;
}

/** The cause of an error can refer to the error itself. */
const maxCauses = 5;

/** Leaves out other properties, which could be large, or include credentials. */
function serializeError(error: unknown, depth = 0): unknown {
	if (!(error instanceof Error)) {
		return { message: String(error) };
	}

	return {
		type: error.name,
		message: error.message,
		code: "code" in error ? String(error.code) : undefined,
		stack: error.stack,
		cause:
			error.cause != null && depth < maxCauses ? serializeError(error.cause, depth + 1) : undefined,
	};
}

/** One line of json, with the same names as in the nuxt template. */
export function formatRecord(record: LogRecord): string {
	const { error, fields, level, message } = record;

	return JSON.stringify({
		...fields,
		err: error != null ? serializeError(error) : undefined,
		level,
		time: new Date().toISOString(),
		msg: stripVTControlCharacters(message),
	});
}
