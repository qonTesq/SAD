import { json } from '@sveltejs/kit';
import { GeolocationService } from '$lib/server/septa/geolocation';
import { createErrorResponse } from '$lib/server/utils/helpers';

export async function GET({ url }: { url: URL }) {
	const action = url.searchParams.get('action') || 'nearest'; // 'nearest'
	const lat = Number(url.searchParams.get('lat'));
	const lon = Number(url.searchParams.get('lon'));
	const limit = Number(url.searchParams.get('limit')) || 5;

	if (action === 'nearest') {
		if (isNaN(lat) || isNaN(lon)) {
			return json(createErrorResponse('Invalid latitude or longitude'), { status: 400 });
		}

		try {
			const nearestStations = GeolocationService.getNearestStations(lat, lon, limit);

			return json({
				success: true,
				stations: nearestStations,
				total: nearestStations.length
			});
		} catch (error) {
			console.error('Error finding nearest stations:', error);
			return json(createErrorResponse('Failed to find nearest stations'), { status: 500 });
		}
	}

	return json(createErrorResponse('Invalid action'), { status: 400 });
}