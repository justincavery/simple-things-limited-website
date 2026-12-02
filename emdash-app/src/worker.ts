import { EmDashWorker } from "@emdash-cms/cloudflare/worker";
import { handleContactPost } from "./contact-handler";
import { handleSitemapGet, isSitemapPath } from "./sitemap-handler";

export { PluginBridge } from "@emdash-cms/cloudflare/worker";

const permanentRedirects = new Map([
	["/posts", "/blog"],
	["/posts/", "/blog"],
	["/work", "/projects"],
	["/work/", "/projects"],
]);

// EmDashWorker is the default entrypoint so scheduled jobs (publishing,
// cleanup, backups) can purge the Workers Cache. Its own scheduled handler
// runs on the every-minute Cron Trigger in wrangler.jsonc.
export default class extends EmDashWorker {
	override async fetch(request: Request) {
		const env = this.env as Env;
		const url = new URL(request.url);

		if (url.pathname === "/api/contact") {
			if (request.method !== "POST") {
				return new Response("Method not allowed", { status: 405 });
			}
			return handleContactPost(request, env);
		}

		if (isSitemapPath(url.pathname)) {
			if (request.method !== "GET" && request.method !== "HEAD") {
				return new Response("Method not allowed", { status: 405 });
			}
			return handleSitemapGet(request, env);
		}

		const destination = permanentRedirects.get(url.pathname);
		if (destination) {
			const redirectUrl = new URL(destination, url.origin);
			redirectUrl.search = url.search;
			return Response.redirect(redirectUrl.toString(), 301);
		}

		return super.fetch(request);
	}
}
