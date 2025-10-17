import { json } from '@sveltejs/kit';
import { StreetViewService } from '$lib/server/septa/streetview';
import { createErrorResponse } from '$lib/server/utils/helpers';

export async function GET({ url }: { url: URL }) {
	const lat = url.searchParams.get('lat');
	const lon = url.searchParams.get('lon');
	const size = url.searchParams.get('size') || '400x400';
	const fov = url.searchParams.get('fov') || '80';
	const heading = url.searchParams.get('heading') || '0';
	const pitch = url.searchParams.get('pitch') || '0';

	if (!lat || !lon) {
		return json(createErrorResponse('Latitude and longitude are required'), { status: 400 });
	}

	try {
		const result = await StreetViewService.getStreetViewImage({
			lat: lat,
			lon: lon,
			size,
			fov,
			heading,
			pitch
		});

		return json(result);
	} catch (error) {
		console.error('Error generating Street View URL:', error);
		return json(createErrorResponse('Failed to generate Street View URL'), { status: 500 });
	}
}