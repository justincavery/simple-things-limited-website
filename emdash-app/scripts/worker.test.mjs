import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { extname, join, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Miniflare } from "miniflare";
import sharp from "sharp";

// Load the build without production routes, secrets, schedules or bindings.
function localWorker(onFetch) {
	const root = fileURLToPath(new URL("../dist/server/", import.meta.url));
	const build = JSON.parse(readFileSync(join(root, "wrangler.json"), "utf8"));
	const types = { ".mjs": "esm", ".wasm": "wasm", ".bin": "data" };
	const modules = {};
	for (const file of globSync("**/*.{mjs,wasm,bin}", { cwd: root })) {
		const type = types[extname(file)];
		const contents = readFileSync(join(root, file), type === "esm" ? "utf8" : null);
		modules[file.split(sep).join("/")] = { type, contents };
	}
	return new Miniflare({
		host: "127.0.0.1",
		port: 0,
		cf: {},
		enableDevRegistry: false,
		telemetry: { enabled: false },
		workers: [{
			config: {
				name: "site",
				compatibilityDate: build.compatibility_date,
				compatibilityFlags: build.compatibility_flags,
				manifest: { mainModule: build.main, modulesRoot: root, modules },
				env: {
					DB: { type: "d1", id: "local-site" },
					MEDIA: { type: "r2", name: "local-media" },
					CACHE: { type: "kv", id: "local-cache" },
					SESSION: { type: "kv", id: "local-session" },
				},
			},
			dev: { outboundService: { type: "fetcher", handler: onFetch } },
		}],
	});
}

// The disposable CMS creates posts on first access. Add just the project
// columns read by the public card route. Never import a production export.
async function seedExamples(db) {
	await db.batch([
		db.prepare("INSERT INTO _emdash_collections (id, slug, label, title_field) VALUES ('project-set', 'projects', 'Projects', 'title')"),
		db.prepare("INSERT INTO _emdash_fields (id, collection_id, slug, label, type, column_type) VALUES ('project-title', 'project-set', 'title', 'Title', 'string', 'TEXT')"),
		db.prepare("CREATE TABLE ec_projects AS SELECT *, '' AS summary FROM ec_posts WHERE 0"),
		db.prepare("INSERT INTO ec_posts (id, slug, status, title, excerpt, published_at) VALUES ('post', 'example', 'published', ?, ?, datetime('now'))")
			.bind("An illustrated guide to working with the team", "A short note about software, access and secure delivery."),
		db.prepare("INSERT INTO ec_posts (id, slug, status, title) VALUES ('draft', 'pending', 'draft', 'Unpublished')"),
		db.prepare("INSERT INTO ec_projects (id, slug, status, title, summary, locale, published_at) VALUES ('case', 'example', 'published', ?, ?, 'en', datetime('now'))")
			.bind("Café & design — practical steps to make websites easier to use", "A small project for a distributed team."),
	]);
}

async function checkCard(response) {
	assert.equal(response.status, 200);
	assert.equal(response.headers.get("content-type"), "image/png");
	assert.equal(response.headers.get("x-content-type-options"), "nosniff");
	assert.equal(response.headers.get("cache-control"), "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800");

	const bytes = Buffer.from(await response.arrayBuffer());
	const { data, info } = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
	assert.deepEqual([info.width, info.height, info.channels], [1200, 630, 3]);

	// An incorrect box model still returns a valid PNG, but clips the footer.
	const rgb = (x, y) => Array.from(data.subarray((y * info.width + x) * 3, (y * info.width + x) * 3 + 3));
	assert.deepEqual(rgb(80, 250), [230, 51, 42]);
	assert.deepEqual(rgb(1104, 576), [230, 51, 42]);
	assert.deepEqual(rgb(80, 615), [251, 251, 250]);
	return bytes;
}

test("built Worker renders public cards locally and keeps drafts private", async (t) => {
	let requests = 0;
	const worker = localWorker(() => {
		requests++;
		throw new Error("Unexpected external request");
	});
	t.after(() => worker.dispose());
	const get = (path) => worker.dispatchFetch("https://example.test" + path, { redirect: "manual" });

	const home = await get("/");
	assert.equal(home.status, 200);
	await home.arrayBuffer();
	await seedExamples(await worker.getD1Database("DB"));

	const paths = ["/og/site.png", "/og/posts/example.png", "/og/projects/example.png"];
	const cards = await Promise.all(paths.map(async (path) => checkCard(await get(path))));
	assert.notDeepEqual(cards[0], cards[1]);
	assert.notDeepEqual(cards[1], cards[2]);
	assert.notDeepEqual(cards[2], cards[0]);
	for (const [i, path] of paths.entries()) {
		assert.deepEqual(await checkCard(await get(path)), cards[i]);
	}
	for (const path of ["/og/posts/pending.png", "/og/posts/missing.png", "/og/projects/missing.png"]) {
		const response = await get(path);
		assert.equal(response.status, 404);
		assert.equal(await response.text(), "Not found");
	}
	assert.equal(requests, 0);
});
