import type { StationAmenityData } from '../types.js';
import { fetchWithErrorHandling, normalizeStationName } from '../utils/helpers.js';

interface RawStationData {
	name?: string;
	name1p0?: string;
	fareZone?: string;
	isParking?: boolean;
	totalSeptaParkingSpots?: number | null;
	totalNonSeptaParkingSpots?: number | null;
	isOvernightParking?: boolean | null;
	isBikeRacks?: boolean;
	isAccessible?: boolean;
	isSalesOffice?: boolean;
	phoneNumber?: string | null;
	monOpen?: string | null;
	monClose?: string | null;
	tueOpen?: string | null;
	tueClose?: string | null;
	wedOpen?: string | null;
	wedClose?: string | null;
	thuOpen?: string | null;
	thuClose?: string | null;
	friOpen?: string | null;
	friClose?: string | null;
	satOpen?: string | null;
	satClose?: string | null;
	sunOpen?: string | null;
	sunClose?: string | null;
	surface_lots_details?: string | null;
	garages_details?: string | null;
	parking_custom_message?: string | null;
}

/**
 * Service for handling SEPTA API interactions
 */
export class SeptaApiService {
	private static stationAmenitiesCache: { [key: string]: StationAmenityData } | null = null;
	private static cacheTimestamp: number = 0;
	private static readonly CACHE_DURATION = 1000 * 60 * 30; // 30 minutes

	/**
	 * Fetch elevator outages from SEPTA API
	 */
	static async getElevatorOutages() {
		const data = await fetchWithErrorHandling('https://www3.septa.org/api/elevator/') as { results?: unknown[] };
		return data.results || [];
	}

	/**
	 * Fetch station amenities with caching
	 */
	static async getStationAmenities(): Promise<{ [key: string]: StationAmenityData }> {
		const now = Date.now();

		// Return cached data if it's still valid
		if (this.stationAmenitiesCache && now - this.cacheTimestamp < this.CACHE_DURATION) {
			return this.stationAmenitiesCache;
		}

		const stationArray = await fetchWithErrorHandling('https://flat-api.septa.org/station-information.json') as RawStationData[];
		
		// Convert array to object with station name as key
		const stationMap: { [key: string]: StationAmenityData } = {};

		stationArray.forEach((rawStation: RawStationData) => {
			if (rawStation.name) {
				const cleanName = rawStation.name.trim();

				stationMap[cleanName] = {
					name: cleanName,
					fareZone: rawStation.fareZone || '0',
					isParking: rawStation.isParking || false,
					totalSeptaParkingSpots: rawStation.totalSeptaParkingSpots ?? null,
					totalNonSeptaParkingSpots: rawStation.totalNonSeptaParkingSpots ?? null,
					isOvernightParking: rawStation.isOvernightParking ?? null,
					isBikeRacks: rawStation.isBikeRacks || false,
					isAccessible: rawStation.isAccessible || false,
					isSalesOffice: rawStation.isSalesOffice || false,
					phoneNumber: rawStation.phoneNumber ?? null,
					monOpen: rawStation.monOpen ?? null,
					monClose: rawStation.monClose ?? null,
					tueOpen: rawStation.tueOpen ?? null,
					tueClose: rawStation.tueClose ?? null,
					wedOpen: rawStation.wedOpen ?? null,
					wedClose: rawStation.wedClose ?? null,
					thuOpen: rawStation.thuOpen ?? null,
					thuClose: rawStation.thuClose ?? null,
					friOpen: rawStation.friOpen ?? null,
					friClose: rawStation.friClose ?? null,
					satOpen: rawStation.satOpen ?? null,
					satClose: rawStation.satClose ?? null,
					sunOpen: rawStation.sunOpen ?? null,
					sunClose: rawStation.sunClose ?? null,
					surface_lots_details: rawStation.surface_lots_details ?? null,
					garages_details: rawStation.garages_details ?? null,
					parking_custom_message: rawStation.parking_custom_message ?? null
				};

				// Also add alternative name formats for better matching
				if (rawStation.name1p0 && rawStation.name1p0 !== cleanName) {
					stationMap[rawStation.name1p0.trim()] = stationMap[cleanName];
				}
			}
		});

		// Update cache
		this.stationAmenitiesCache = stationMap;
		this.cacheTimestamp = now;

		return stationMap;
	}

	/**
	 * Find station by name with fuzzy matching
	 */
	static async findStationByName(stationName: string): Promise<StationAmenityData | null> {
		const stationAmenities = await this.getStationAmenities();

		// Direct match first
		if (stationAmenities[stationName]) {
			return stationAmenities[stationName];
		}

		// Try normalized matching
		const normalizedSearchName = normalizeStationName(stationName);
		
		// Create a map of normalized names to original data
		for (const [originalName, stationData] of Object.entries(stationAmenities)) {
			const normalizedOriginal = normalizeStationName(originalName);
			
			// Exact normalized match
			if (normalizedOriginal === normalizedSearchName) {
				return stationData;
			}
			
			// Partial matches (contains)
			if (normalizedOriginal.includes(normalizedSearchName) || normalizedSearchName.includes(normalizedOriginal)) {
				return stationData;
			}
		}

		return null;
	}
}