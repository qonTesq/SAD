import { json } from '@sveltejs/kit';
import { SeptaApiService } from '$lib/server/septa/api';
import { createErrorResponse } from '$lib/server/utils/helpers';

export async function GET({ url }: { url: URL }) {
	const stationName = url.searchParams.get('station');

	if (!stationName) {
		return json(createErrorResponse('Station name is required'), { status: 400 });
	}

	try {
		const amenities = await SeptaApiService.findStationByName(stationName);
		
		if (!amenities) {
			return json(createErrorResponse('Station not found'), { status: 404 });
		}
		
		return json({
			success: true,
			station: amenities
		});
	} catch (error) {
		console.error('Error fetching station amenities:', error);
		return json(createErrorResponse('Failed to fetch station amenities'), { status: 500 });
	}
}