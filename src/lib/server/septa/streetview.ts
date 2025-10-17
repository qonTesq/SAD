import type { StreetViewRequest, StreetViewResponse } from '../types.js';
import { env } from '$env/dynamic/private';

/**
 * Service for Google Street View integration
 */
export class StreetViewService {
	/**
	 * Get Street View image URL and validate location
	 */
	static async getStreetViewImage(request: StreetViewRequest): Promise<StreetViewResponse> {
		const { lat, lon, size = '400x400', fov = '80', heading = '0', pitch = '0' } = request;
		
		const apiKey = env.GOOGLE_STREETVIEW_API_KEY;

		if (!apiKey) {
			return {
				success: false,
				error: 'Google Street View API key not configured',
				location: { lat: parseFloat(lat), lon: parseFloat(lon) }
			};
		}

		try {
			// Test if the API key and location work by making a metadata request
			const metadataUrl = new URL('https://maps.googleapis.com/maps/api/streetview/metadata');
			metadataUrl.searchParams.set('location', `${lat},${lon}`);
			metadataUrl.searchParams.set('key', apiKey);

			const metadataResponse = await fetch(metadataUrl.toString());
			const metadata = await metadataResponse.json();

			if (metadata.status !== 'OK') {
				return {
					success: false,
					error: `Street View not available: ${metadata.status}`,
					location: { lat: parseFloat(lat), lon: parseFloat(lon) }
				};
			}

			// Construct Google Street View Static API URL
			const streetViewUrl = new URL('https://maps.googleapis.com/maps/api/streetview');
			streetViewUrl.searchParams.set('size', size);
			streetViewUrl.searchParams.set('location', `${lat},${lon}`);
			streetViewUrl.searchParams.set('fov', fov);
			streetViewUrl.searchParams.set('heading', heading);
			streetViewUrl.searchParams.set('pitch', pitch);
			streetViewUrl.searchParams.set('key', apiKey);

			return {
				success: true,
				imageUrl: streetViewUrl.toString(),
				location: { lat: parseFloat(lat), lon: parseFloat(lon) }
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error occurred',
				location: { lat: parseFloat(lat), lon: parseFloat(lon) }
			};
		}
	}

	/**
	 * Get multiple Street View images for different directions
	 */
	static async getMultiDirectionStreetView(
		lat: string,
		lon: string,
		directions: number[] = [0, 90, 180, 270]
	): Promise<{ heading: number; imageUrl: string; name: string }[]> {
		const results = [];
		const directionNames = ['North', 'East', 'South', 'West'];

		for (let i = 0; i < directions.length; i++) {
			const heading = directions[i];
			const response = await this.getStreetViewImage({
				lat,
				lon,
				heading: heading.toString(),
				size: '400x300'
			});

			if (response.success && response.imageUrl) {
				results.push({
					heading,
					imageUrl: response.imageUrl,
					name: directionNames[i] || `Direction ${heading}°`
				});
			}
		}

		return results;
	}
}