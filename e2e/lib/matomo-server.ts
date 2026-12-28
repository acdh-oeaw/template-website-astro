import { createServer } from "node:http";

const port = Number(process.argv[2]);

/**
 * Stands in for the matomo server, so tests never send page views to a real one. Its `matomo.js` is
 * empty, so the commands of the app stay in `window._paq`, where the tests can read them.
 *
 * It is a server and not a playwright route, because every page loads the tracker, so every test
 * would need the route, and setting a route disables the http cache of the browser.
 *
 * @see {@link https://playwright.dev/docs/api/class-browsercontext#browser-context-route}
 */
const server = createServer((request, response) => {
	const pathname = request.url?.split("?")[0] ?? "/";

	switch (pathname) {
		case "/matomo.js": {
			response.writeHead(200, { "Content-Type": "text/javascript" }).end();
			break;
		}

		case "/matomo.php": {
			response.writeHead(204).end();
			break;
		}

		default: {
			response.writeHead(404).end();
		}
	}
});

server.listen(port, "localhost");
