import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	try {
		const response = await fetch('https://www3.septa.org/api/elevator/');

		if (!response.ok) {
			throw new Error(`SEPTA API responded with status: ${response.status}`);
		}

		const data = await response.json();

		// Return just the results array
		return json(data.results || []);
	} catch (error) {
		console.error('Error fetching elevator outages:', error);
		return json({ error: 'Failed to fetch elevator outages' }, { status: 500 });
	}
};
