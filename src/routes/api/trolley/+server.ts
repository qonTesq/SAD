import { json } from '@sveltejs/kit';
import { TrolleyService, createErrorResponse } from '$lib/server/index.js';

export async function GET({ url }: { url: URL }) {
	const type = url.searchParams.get('type') || 'routes'; // 'routes' or 'stations'
	const route = url.searchParams.get('route'); // optional route filter for stations

	try {
		if (type === 'stations') {
			const stationData = await TrolleyService.getStations();
			
			// If route parameter is provided, filter stations by route
			if (route) {
				const filteredStations = stationData.stationsByLine[route] || [];
				return json({ 
					stations: filteredStations,
					route: route,
					total: filteredStations.length
				});
			}
			
			return json({
				stations: stationData.stations,
				stationsByLine: stationData.stationsByLine,
				lines: stationData.lineNames,
				total: stationData.stations.length
			});
		} else {
			// Default to routes
			const routeData = TrolleyService.getRoutes();
			return json({ 
				routes: routeData.routes,
				total: routeData.totalRoutes
			});
		}
	} catch (error) {
		console.error('Error loading trolley data:', error);
		return json(createErrorResponse('Failed to load trolley data'), { status: 500 });
	}
}