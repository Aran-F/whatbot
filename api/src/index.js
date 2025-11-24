export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);

		// Only serve /roles
		if (url.pathname !== '/roles') {
			return new Response('Not found', { status: 404 });
		}

		// --- API KEY AUTH ---
		const key = request.headers.get('x-what-key');
		if (!env.WHAT_API_KEY || key !== env.WHAT_API_KEY) {
			return new Response('Unauthorized', { status: 401 });
		}

		// --- YOUR ROLE LIST (static for now) ---
		// Later we can move this to KV/D1, but static is perfect to start.
		const roles = [
			{
				key: 'new_player',
				label: 'New Player',
				color: '#3498db',
				emoji: '🆕',
				description: 'Just joined WAWT!',
				autoCreate: true,
				sort: 1,
			},
			{
				key: 'wargamer',
				label: 'Wargamer',
				color: '#e74c3c',
				emoji: '⚔️',
				description: 'Plays wargames',
				autoCreate: true,
				sort: 2,
			},
			{
				key: 'tabletop',
				label: 'Tabletop Player',
				color: '#2ecc71',
				emoji: '🎲',
				description: 'Plays tabletop RPGs / boardgames',
				autoCreate: true,
				sort: 3,
			},
		];

		const body = JSON.stringify(roles);

		// --- ETAG (hash of body) ---
		const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body));
		const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
		const etag = `W/"${hex}"`; // weak etag is fine

		// If client already has this version, return 304
		const inm = request.headers.get('if-none-match');
		if (inm === etag) {
			return new Response(null, { status: 304 });
		}

		// --- EDGE CACHE (keeps CPU tiny) ---
		const cache = caches.default;
		const cacheKey = new Request(request.url, request);

		let cached = await cache.match(cacheKey);
		if (cached) return cached;

		const res = new Response(body, {
			headers: {
				'content-type': 'application/json; charset=utf-8',
				'cache-control': 'public, max-age=300', // 5 mins
				etag: etag,
			},
		});

		ctx.waitUntil(cache.put(cacheKey, res.clone()));
		return res;
	},
};
