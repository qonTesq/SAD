import type { Station, Route, TrolleyStationRaw } from '../types.js';
import { readStaticJsonFile, readStaticCsvFile, parseCSV, fetchWithErrorHandling } from '../utils/helpers.js';

/**
 * Service for handling Trolley routes and stations
 */
export class TrolleyService {
	/**
	 * Get all Trolley routes
	 */
	static getRoutes(): { routes: Route[]; totalRoutes: number } {
		const trolleyRoutesData = readStaticJsonFile<{ [key: string]: string }>('trolley_routes.json');

		// Use same color for all trolley routes
		const trolleyColor = '#00A651'; // Green color for all trolley routes
		const trolleyTextColor = '#FFFFFF'; // White text

		// Transform the JSON data to match the expected interface
		const trolleyRoutes: Route[] = Object.entries(trolleyRoutesData).map(
			([routeId, routeName]) => ({
				route_id: routeId,
				route_short_name: routeId,
				route_long_name: routeName,
				route_color: trolleyColor,
				route_text_color: trolleyTextColor
			})
		);

		return {
			routes: trolleyRoutes,
			totalRoutes: trolleyRoutes.length
		};
	}

	/**
	 * Get all Trolley stations
	 */
	static async getStations(): Promise<{
		stations: Station[];
		stationsByLine: { [key: string]: Station[] };
		lineNames: string[];
	}> {
		// Fetch detailed station information from SEPTA API
		const stationInfoData = await fetchWithErrorHandling('https://flat-api.septa.org/station-information.json') as Record<string, unknown>[];
		const stationDetailsMap = new Map<string, Record<string, unknown>>();
		
		for (const station of stationInfoData) {
			if (station && typeof station === 'object' && 'station_name' in station && typeof station.station_name === 'string') {
				stationDetailsMap.set(station.station_name, station);
			}
		}

		const csvContent = readStaticCsvFile('Trolley_Stations.csv');
		const rawStations = parseCSV<TrolleyStationRaw>(csvContent);

		// Transform to match expected Station interface
		const transformedStations: Station[] = rawStations.map((station) => ({
			stop_id: station.FID,
			stop_name: station.StopName,
			stop_lat: parseFloat(station.Lat),
			stop_lon: parseFloat(station.Lon),
			wheelchair_boarding: 0, // No wheelchair data in trolley CSV
			line_name: station.LineAbbr,
			full_name: station.StopName,
			bike_parking: '0', // Default values for trolley stations
			day_parking: '0',
			overnight_parking: '0',
			fare_zone: '0',
			sales_office: '0',
			ticket_office_hours: ''
		}));

		// Group stations by line
		const stationsByLine: { [key: string]: Station[] } = {};

		transformedStations.forEach((station) => {
			const lineId = station.line_name;

			if (lineId) {
				if (!stationsByLine[lineId]) {
					stationsByLine[lineId] = [];
				}

				stationsByLine[lineId].push(station);
			}
		});

		return {
			stations: transformedStations,
			stationsByLine: stationsByLine,
			lineNames: Object.keys(stationsByLine)
		};
	}
}