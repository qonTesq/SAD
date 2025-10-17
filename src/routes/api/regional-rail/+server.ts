import { json } from '@sveltejs/kit';
import { RegionalRailService, createErrorResponse } from '$lib/server/index.js';
import type { Station } from '$lib/server/types.js';

export async function GET({ url }: { url: URL }) {
	const type = url.searchParams.get('type') || 'routes'; // 'routes' or 'stations'
	const line = url.searchParams.get('line'); // optional line filter for stations

	try {
		if (type === 'stations') {
			const stationData = await RegionalRailService.getStations();
			
			// If line parameter is provided, filter stations by line
			if (line) {
				const filteredStations = stationData.stations.filter((station: Station) => 
					station.line_name?.toLowerCase() === line.toLowerCase()
				);
				return json({ 
					stations: filteredStations,
					line: line,
					total: filteredStations.length
				});
			}
			
			return json({ 
				stations: stationData.stations,
				stationsByLine: stationData.stationsByLine,
				lineNames: stationData.lineNames,
				total: stationData.stations.length
			});
		} else {
			// Default to routes
			const routes = RegionalRailService.getRoutes();
			return json({ 
				routes,
				total: routes.length
			});
		}
	} catch (error) {
		console.error('Error with Regional Rail data:', error);
		return json(createErrorResponse('Failed to provide Regional Rail data'), { status: 500 });
	}
}