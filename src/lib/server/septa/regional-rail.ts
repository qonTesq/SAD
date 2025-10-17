import type { Station, Route, RegionalRailStationInfo } from '../types.js';
import { readStaticJsonFile, fetchWithErrorHandling } from '../utils/helpers.js';

/**
 * Service for handling Regional Rail stations and routes
 */
export class RegionalRailService {
	/**
	 * Get all Regional Rail routes
	 */
	static getRoutes(): Route[] {
		const regionalRailData = readStaticJsonFile<{ [key: string]: RegionalRailStationInfo }>('regional_rail_info.json');

		// Extract unique line names from the data
		const uniqueLines = new Set<string>();
		Object.values(regionalRailData).forEach((station) => {
			uniqueLines.add(station.line);
		});

		// Create route data from the unique lines
		return Array.from(uniqueLines)
			.map((lineName, index) => {
				// Create short codes from line names
				const shortName = lineName
					.split(' ')
					.map((word) => word.charAt(0).toUpperCase())
					.join('')
					.slice(0, 3);

				return {
					route_id: shortName + index,
					route_short_name: shortName,
					route_long_name: lineName,
					route_color: '0078C8', // SEPTA Regional Rail blue
					route_text_color: 'FFFFFF'
				};
			})
			.sort((a, b) => a.route_long_name.localeCompare(b.route_long_name));
	}

	/**
	 * Get all Regional Rail stations with amenity data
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

		// Read Regional Rail stations from JSON file
		const regionalRailData = readStaticJsonFile<{ [key: string]: RegionalRailStationInfo }>('regional_rail_info.json');

		// Transform and categorize JSON data by line names
		const stationsByLine: { [key: string]: Station[] } = {};
		const allStations: Station[] = [];

		Object.entries(regionalRailData).forEach(([stationKey, stationInfo]) => {
			const details = stationDetailsMap.get(stationInfo.full_name) || {};
			const station: Station = {
				stop_id: stationKey,
				stop_name: stationKey,
				stop_lat: stationInfo.latitude,
				stop_lon: stationInfo.longitude,
				wheelchair_boarding: (typeof details.wheelchair_boarding === 'number') ? details.wheelchair_boarding : 0,
				line_name: stationInfo.line,
				full_name: stationInfo.full_name,
				bike_parking: (typeof details.bike_parking === 'string') ? details.bike_parking : 'N/A',
				day_parking: (typeof details.day_parking === 'string') ? details.day_parking : 'N/A',
				overnight_parking: (typeof details.overnight_parking === 'string') ? details.overnight_parking : 'N/A',
				fare_zone: (typeof details.fare_zone === 'string') ? details.fare_zone : 'N/A',
				sales_office: (typeof details.sales_office === 'string') ? details.sales_office : 'N/A',
				ticket_office_hours: (typeof details.ticket_office_hours === 'string') ? details.ticket_office_hours : 'N/A'
			};

			allStations.push(station);

			// Categorize by line
			const lineName = stationInfo.line;
			if (!stationsByLine[lineName]) {
				stationsByLine[lineName] = [];
			}
			stationsByLine[lineName].push(station);
		});

		return {
			stations: allStations,
			stationsByLine: stationsByLine,
			lineNames: Object.keys(stationsByLine)
		};
	}
}