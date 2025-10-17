import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * Get the project root directory reliably
 */
function getProjectRoot(): string {
	// In development, use the current working directory
	// In production/build, use the directory relative to this file
	const currentDir = path.dirname(fileURLToPath(import.meta.url));
	const projectRoot = path.resolve(currentDir, '../../../..');

	// Check if static folder exists in project root
	if (fs.existsSync(path.join(projectRoot, 'static'))) {
		return projectRoot;
	}

	// Fallback to current working directory
	return process.cwd();
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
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
 * Get the correct static directory path for both development and production
 */
function getStaticDir(): string {
	const projectRoot = getProjectRoot();
	
	// In production, static files are in build/client
	const prodStaticDir = path.join(projectRoot, 'build', 'client');
	if (fs.existsSync(prodStaticDir)) {
		return prodStaticDir;
	}
	
	// In development, static files are in the static folder
	const devStaticDir = path.join(projectRoot, 'static');
	if (fs.existsSync(devStaticDir)) {
		return devStaticDir;
	}
	
	// Fallback
	return path.join(projectRoot, 'static');
}

/**
 * Read and parse JSON file from static directory
 */
export function readStaticJsonFile<T>(filename: string): T {
	const filePath = path.join(getStaticDir(), filename);
	const content = fs.readFileSync(filePath, 'utf-8');
	return JSON.parse(content);
}

/**
 * Read CSV file from static directory
 */
export function readStaticCsvFile(filename: string): string {
	const filePath = path.join(getStaticDir(), filename);
	return fs.readFileSync(filePath, 'utf-8');
}

/**
 * Parse CSV content into array of objects
 */
export function parseCSV<T>(csvContent: string): T[] {
	const lines = csvContent.trim().split('\n');
	const headers = lines[0].split(',').map((h) => h.trim());
	const data: T[] = [];

	for (let i = 1; i < lines.length; i++) {
		const values = lines[i].split(',');
		const row: Record<string, string> = {};

		headers.forEach((header, index) => {
			row[header] = values[index] ? values[index].trim() : '';
		});

		data.push(row as unknown as T);
	}

	return data;
}

/**
 * Normalize station names for better matching
 */
export function normalizeStationName(name: string): string {
	return name
		.toLowerCase()
		.replace(/\s+/g, ' ')
		.replace(/[^\w\s]/g, '')
		.trim();
}

/**
 * Generate station name variations for fuzzy matching
 */
export function generateStationNameVariations(stationName: string, fullName?: string): string[] {
	const variations = [
		stationName,
		fullName,
		// Remove " Station" suffix
		stationName.replace(' Station', ''),
		fullName?.replace(' Station', ''),
		// Remove " Line" suffix
		stationName.replace(' Line', ''),
		// Add " Station" suffix if not present
		stationName.includes(' Station') ? stationName : `${stationName} Station`,
		fullName?.includes(' Station') ? fullName : `${fullName} Station`,
		// Try with different spacing
		stationName.replace(/\s+/g, ' ').trim(),
		// Try title case variations
		stationName.toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
		// Try without extra spaces
		stationName.replace(/\s+/g, ''),
	].filter((value): value is string => Boolean(value)).filter((value, index, self) => self.indexOf(value) === index);

	return variations;
}

/**
 * Handle API errors consistently
 */
export function createErrorResponse(message: string) {
	return {
		error: message,
		timestamp: new Date().toISOString()
	};
}

/**
 * HTTP fetch with error handling
 */
export async function fetchWithErrorHandling(url: string): Promise<unknown> {
	const response = await fetch(url);
	
	if (!response.ok) {
		throw new Error(`HTTP ${response.status}: Failed to fetch ${url}`);
	}
	
	return response.json();
}