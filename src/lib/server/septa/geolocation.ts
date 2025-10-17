import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

interface RegionalRailStationInfo {
	full_name: string;
	latitude: number;
	longitude: number;
	line: string;
}

interface NearestStation {
	station_name: string;
	latitude: number;
	longitude: number;
	line_name: string;
	distance: number;
	type: 'rail' | 'subway';
}

/**
 * Service for location-based operations
 */
export class GeolocationService {
	/**
	 * Calculate distance between two points using Haversine formula
	 */
	private static calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
		const R = 6371e3; // Earth's radius in meters
		const φ1 = (lat1 * Math.PI) / 180;
		const φ2 = (lat2 * Math.PI) / 180;
		const Δφ = ((lat2 - lat1) * Math.PI) / 180;
		const Δλ = ((lon2 - lon1) * Math.PI) / 180;

		const a =
			Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
			Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
		const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

		return R * c; // Distance in meters
	}

	/**
	 * Find nearest stations to a given location
	 */
	static getNearestStations(lat: number, lon: number, limit: number = 5): NearestStation[] {
		try {
			// Read Regional Rail stations from JSON file
			const jsonPath = path.join(process.cwd(), 'static', 'regional_rail_info.json');
			const jsonContent = fs.readFileSync(jsonPath, 'utf-8');
			const regionalRailData: { [key: string]: RegionalRailStationInfo } = JSON.parse(jsonContent);

			// Read subway stations from CSV
			const csvPath = path.join(process.cwd(), 'static', 'Trolley_Stations.csv');
			const subwayContent = fs.readFileSync(csvPath, 'utf-8');
			const subwayStations: {
				Station: string;
				Latitude: string;
				Longitude: string;
				Route: string;
			}[] = parse(subwayContent, { columns: true });

			// Process stations and calculate distances
			const allStations: NearestStation[] = [
				// Regional Rail stations from JSON
				...Object.entries(regionalRailData).map(([, stationInfo]) => ({
					station_name: stationInfo.full_name,
					latitude: stationInfo.latitude,
					longitude: stationInfo.longitude,
					line_name: stationInfo.line,
					distance: this.calculateDistance(lat, lon, stationInfo.latitude, stationInfo.longitude),
					type: 'rail' as const
				})),
				// Subway stations from CSV
				...subwayStations.map((station) => ({
					station_name: station.Station,
					latitude: parseFloat(station.Latitude),
					longitude: parseFloat(station.Longitude),
					line_name: station.Route,
					distance: this.calculateDistance(
						lat,
						lon,
						parseFloat(station.Latitude),
						parseFloat(station.Longitude)
					),
					type: 'subway' as const
				}))
			];

			// Sort by distance and limit results
			allStations.sort((a, b) => a.distance - b.distance);
			return allStations.slice(0, limit);
		} catch (error) {
			console.error('Error finding nearest stations:', error);
			throw new Error('Failed to find nearest stations');
		}
	}
}