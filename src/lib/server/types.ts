// Shared types for SEPTA data
export interface Station {
	stop_id: string;
	stop_name: string;
	stop_lat: number;
	stop_lon: number;
	wheelchair_boarding: number;
	line_name: string;
	full_name?: string;
	bike_parking?: string;
	day_parking?: string;
	overnight_parking?: string;
	fare_zone?: string;
	sales_office?: string;
	ticket_office_hours?: string;
}

export interface Route {
	route_id: string;
	route_short_name: string;
	route_long_name: string;
	route_color: string;
	route_text_color: string;
}

export interface ElevatorOutage {
	line: string;
	station: string;
	elevator: string;
	message: string;
	message_html: string;
	alternate_url: string;
}

export interface StationAmenityData {
	name: string;
	fareZone: string;
	isParking: boolean;
	totalSeptaParkingSpots: number | null;
	totalNonSeptaParkingSpots: number | null;
	isOvernightParking: boolean | null;
	isBikeRacks: boolean;
	isAccessible: boolean;
	isSalesOffice: boolean;
	phoneNumber: string | null;
	monOpen: string | null;
	monClose: string | null;
	tueOpen: string | null;
	tueClose: string | null;
	wedOpen: string | null;
	wedClose: string | null;
	thuOpen: string | null;
	thuClose: string | null;
	friOpen: string | null;
	friClose: string | null;
	satOpen: string | null;
	satClose: string | null;
	sunOpen: string | null;
	sunClose: string | null;
	surface_lots_details: string | null;
	garages_details: string | null;
	parking_custom_message: string | null;
}

export interface RegionalRailStationInfo {
	full_name: string;
	latitude: number;
	longitude: number;
	line: string;
}

export interface TrolleyStationRaw {
	X: string;
	Y: string;
	FID: string;
	StopName: string;
	LineAbbr: string;
	Lon: string;
	Lat: string;
}

export interface StreetViewRequest {
	lat: string;
	lon: string;
	size?: string;
	fov?: string;
	heading?: string;
	pitch?: string;
}

export interface StreetViewResponse {
	success: boolean;
	imageUrl?: string;
	error?: string;
	location: {
		lat: number;
		lon: number;
	};
}