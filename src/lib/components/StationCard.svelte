<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Carousel from '$lib/components/ui/carousel/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import * as Alert from '$lib/components/ui/alert/index.js';
	import * as Popover from '$lib/components/ui/popover/index.js';
	import { Skeleton } from '$lib/components/ui/skeleton/index.js';
	import AccessibilityIcon from '@lucide/svelte/icons/accessibility';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import BikeIcon from '@lucide/svelte/icons/bike';
	import CarIcon from '@lucide/svelte/icons/car';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import StoreIcon from '@lucide/svelte/icons/store';
	import MoonIcon from '@lucide/svelte/icons/moon';
	import CreditCardIcon from '@lucide/svelte/icons/credit-card';
	import { onMount } from 'svelte';

	interface Station {
		stop_id: string;
		stop_name: string;
		stop_lat: number;
		stop_lon: number;
		wheelchair_boarding: number;
		line_name: string;
		full_name?: string;
	}

	interface ElevatorOutage {
		line: string;
		station: string;
		elevator: string;
		message: string;
		message_html: string;
		alternate_url: string;
	}

	interface StationAmenityData {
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

	let {
		station,
		carouselStates = $bindable(),
		isTrolley = false
	} = $props<{
		station: Station;
		carouselStates: { [key: string]: number };
		isTrolley?: boolean;
	}>();

	let stationAmenities: StationAmenityData | null = $state(null);
	let amenitiesLoading: boolean = $state(false);
	let elevatorOutages: ElevatorOutage[] = $state([]);

	// Get elevator outages for this station
	let stationOutages = $derived(getElevatorOutagesForStation(station.stop_name));

	function getDirectionName(index: number): string {
		const directions = ['North', 'East', 'South', 'West'];
		return directions[index] || 'North';
	}

	// Load station amenities and elevator outages on mount
	onMount(async () => {
		amenitiesLoading = true;

		// Fetch both amenities and elevator outages in parallel
		const [amenities, elevatorData] = await Promise.all([
			fetchStationAmenities(station.stop_name || station.full_name),
			fetchElevatorOutages()
		]);

		stationAmenities = amenities;
		elevatorOutages = elevatorData;
		amenitiesLoading = false;
	});

	// Helper function to fetch elevator outages
	async function fetchElevatorOutages(): Promise<ElevatorOutage[]> {
		try {
			const response = await fetch('/api/system-status?type=elevators');
			if (response.ok) {
				const data = await response.json();
				return data.outages || data || [];
			}
		} catch (error) {
			console.warn('Failed to load elevator outages:', error);
		}
		return [];
	}

	// Helper function to get elevator outages for a specific station
	function getElevatorOutagesForStation(stationName: string): ElevatorOutage[] {
		return elevatorOutages.filter((outage: ElevatorOutage) => outage.station === stationName);
	}

	// Helper function to fetch station amenity data
	async function fetchStationAmenities(stationName: string): Promise<StationAmenityData | null> {
		try {
			// Generate multiple name variations to try
			const nameVariations = [
				stationName,
				station.full_name,
				station.stop_name,
				// Remove " Station" suffix
				stationName.replace(' Station', ''),
				station.full_name?.replace(' Station', ''),
				station.stop_name.replace(' Station', ''),
				// Remove " Line" suffix
				stationName.replace(' Line', ''),
				// Add " Station" suffix if not present
				stationName.includes(' Station') ? stationName : `${stationName} Station`,
				station.full_name?.includes(' Station')
					? station.full_name
					: `${station.full_name} Station`,
				// Try with different spacing
				stationName.replace(/\s+/g, ' ').trim(),
				// Try title case variations
				stationName.toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase()),
				// Try without extra spaces
				stationName.replace(/\s+/g, '')
			]
				.filter(Boolean)
				.filter((value, index, self) => self.indexOf(value) === index); // Remove duplicates

			// Try each variation
			for (const nameVariation of nameVariations) {
				const response = await fetch(
					`/api/transit-amenities?station=${encodeURIComponent(nameVariation)}`
				);

				if (response.ok) {
					const data = await response.json();
					if (data.success && data.station) {
						return data.station;
					}
				}
			}

			return null;
		} catch (error) {
			console.error('Error fetching station amenities:', error);
			return null;
		}
	}

	// Helper function to format hours
	function formatHours(amenities: StationAmenityData): string {
		const hours = [];
		const days = [
			{ name: 'Mon', open: amenities.monOpen, close: amenities.monClose },
			{ name: 'Tue', open: amenities.tueOpen, close: amenities.tueClose },
			{ name: 'Wed', open: amenities.wedOpen, close: amenities.wedClose },
			{ name: 'Thu', open: amenities.thuOpen, close: amenities.thuClose },
			{ name: 'Fri', open: amenities.friOpen, close: amenities.friClose },
			{ name: 'Sat', open: amenities.satOpen, close: amenities.satClose },
			{ name: 'Sun', open: amenities.sunOpen, close: amenities.sunClose }
		];

		for (const day of days) {
			if (day.open && day.close) {
				hours.push(`${day.name}: ${day.open} - ${day.close}`);
			}
		}

		return hours.length > 0 ? hours.join('\n') : 'Hours not available';
	}

	// Helper function to format parking info
	function formatParkingInfo(amenities: StationAmenityData): string {
		const info = [];

		if (amenities.totalSeptaParkingSpots) {
			info.push(`SEPTA: ${amenities.totalSeptaParkingSpots} spots`);
		}

		if (amenities.totalNonSeptaParkingSpots) {
			info.push(`Non-SEPTA: ${amenities.totalNonSeptaParkingSpots} spots`);
		}

		if (amenities.isOvernightParking) {
			info.push('Overnight parking available');
		}

		if (amenities.surface_lots_details) {
			info.push(`Details: ${amenities.surface_lots_details}`);
		}

		if (amenities.parking_custom_message) {
			info.push(amenities.parking_custom_message);
		}

		return info.length > 0 ? info.join('\n') : 'Parking information not available';
	}

	// Helper function to get Street View image URLs for all 4 directions
	async function getStreetViewImageUrls(
		lat: number,
		lon: number
	): Promise<{
		north: string | null;
		east: string | null;
		south: string | null;
		west: string | null;
	}> {
		const directions = [
			{ name: 'north', heading: 0 },
			{ name: 'east', heading: 90 },
			{ name: 'south', heading: 180 },
			{ name: 'west', heading: 270 }
		];

		const results = { north: null, east: null, south: null, west: null };

		try {
			// Fetch all 4 directions in parallel
			const promises = directions.map(async (dir) => {
				try {
					const response = await fetch(
						`/api/transit-images?lat=${lat}&lon=${lon}&size=400x300&heading=${dir.heading}&fov=80`
					);

					if (!response.ok) {
						console.error(`Street View API response not ok for ${dir.name}:`, response.status);
						return { name: dir.name, url: null };
					}

					const data = await response.json();

					if (data.success && data.imageUrl) {
						return { name: dir.name, url: data.imageUrl };
					}

					console.error(`Street View API error for ${dir.name}:`, data.error || 'Unknown error');
					return { name: dir.name, url: null };
				} catch (error) {
					console.error(`Error fetching Street View image for ${dir.name}:`, error);
					return { name: dir.name, url: null };
				}
			});

			const responses = await Promise.all(promises);

			// Map responses back to results object
			responses.forEach((response) => {
				if (response.name in results) {
					results[response.name as keyof typeof results] = response.url;
				}
			});

			return results;
		} catch (error) {
			console.error('Error fetching Street View images:', error);
			return results;
		}
	}
</script>

<div
	class="w-full overflow-hidden rounded-xl border-2 bg-white/50 backdrop-blur-xl dark:border dark:bg-white/3"
>
	<!-- Station Name and Badges at Top -->
	<div class="min-h-[80px] px-4 pt-4 pb-0">
		<h3
			class="text-left text-lg font-semibold text-foreground"
			style="font-family: var(--font-heading);"
		>
			{station.full_name || station.stop_name}
		</h3>
		<!-- Badges Section -->
		{#if amenitiesLoading}
			<div class="mt-2 flex flex-wrap items-center gap-2">
				{#each Array(3) as _}
					<Skeleton class="h-6 w-20 rounded-full" />
				{/each}
			</div>
		{:else}
			<div class="mt-2 flex flex-wrap items-center gap-2">
				<!-- Accessibility Badge -->
				{#if stationAmenities?.isAccessible || (!isTrolley && station.wheelchair_boarding === 1)}
					<Badge
						variant="outline"
						class="border-blue-200 text-blue-600 dark:border-blue-800 dark:text-blue-400"
					>
						<AccessibilityIcon class="mr-1 h-3 w-3" />
						Accessible
					</Badge>
				{/if}

				<!-- Fare Zone Badge -->
				{#if stationAmenities?.fareZone && stationAmenities.fareZone !== '0'}
					<Badge
						variant="secondary"
						class="border-purple-200 text-purple-700 dark:border-purple-800 dark:text-purple-300"
					>
						<CreditCardIcon class="mr-1 h-3 w-3" />
						Zone {stationAmenities.fareZone}
					</Badge>
				{/if}
				<!-- Bike Racks Badge -->
				{#if stationAmenities?.isBikeRacks}
					<Badge
						variant="outline"
						class="border-green-200 text-green-700 dark:border-green-800 dark:text-green-400"
					>
						<BikeIcon class="mr-1 h-3 w-3" />
						Bike Racks
					</Badge>
				{/if}

				<!-- Parking Badge with Enhanced Popover -->
				{#if stationAmenities?.isParking}
					<Popover.Root>
						<Popover.Trigger>
							<Badge
								variant="outline"
								class="cursor-pointer border-orange-200 text-orange-700 dark:border-orange-800 dark:text-orange-400"
							>
								<CarIcon class="mr-1 h-3 w-3" />
								Parking
								{#if stationAmenities.isOvernightParking}
									<MoonIcon class="ml-1 h-3 w-3" />
								{/if}
							</Badge>
						</Popover.Trigger>
						<Popover.Content class="w-80 p-4" side="top" align="center">
							<div class="space-y-3">
								<h4 class="flex items-center gap-2 font-semibold">
									<CarIcon class="h-4 w-4" />
									Parking Details
								</h4>
								<div class="space-y-2 text-sm">
									{#if stationAmenities.totalSeptaParkingSpots}
										<div class="flex justify-between">
											<span class="text-muted-foreground">SEPTA spots:</span>
											<span class="font-medium">{stationAmenities.totalSeptaParkingSpots}</span>
										</div>
									{/if}
									{#if stationAmenities.totalNonSeptaParkingSpots}
										<div class="flex justify-between">
											<span class="text-muted-foreground">Non-SEPTA spots:</span>
											<span class="font-medium">{stationAmenities.totalNonSeptaParkingSpots}</span>
										</div>
									{/if}
									{#if stationAmenities.isOvernightParking}
										<div class="flex items-center gap-2 text-green-600 dark:text-green-400">
											<MoonIcon class="h-3 w-3" />
											<span class="text-xs font-medium">Overnight parking available</span>
										</div>
									{/if}
									{#if stationAmenities.surface_lots_details}
										<div class="border-t pt-2">
											<div class="text-xs text-muted-foreground">
												{stationAmenities.surface_lots_details}
											</div>
										</div>
									{/if}
								</div>
							</div>
						</Popover.Content>
					</Popover.Root>
				{/if}

				<!-- Sales Office Badge with Enhanced Popover -->
				{#if stationAmenities?.isSalesOffice}
					<Popover.Root>
						<Popover.Trigger>
							<Badge
								variant="outline"
								class="cursor-pointer border-teal-200 text-teal-700 dark:border-teal-800 dark:text-teal-400"
							>
								<StoreIcon class="mr-1 h-3 w-3" />
								Sales Office
							</Badge>
						</Popover.Trigger>
						<Popover.Content class="w-80 p-4" side="top" align="center">
							<div class="space-y-3">
								<h4 class="flex items-center gap-2 font-semibold">
									<StoreIcon class="h-4 w-4" />
									Office Hours
								</h4>
								<div class="space-y-1 text-sm">
									{#each [{ day: 'Mon', open: stationAmenities.monOpen, close: stationAmenities.monClose }, { day: 'Tue', open: stationAmenities.tueOpen, close: stationAmenities.tueClose }, { day: 'Wed', open: stationAmenities.wedOpen, close: stationAmenities.wedClose }, { day: 'Thu', open: stationAmenities.thuOpen, close: stationAmenities.thuClose }, { day: 'Fri', open: stationAmenities.friOpen, close: stationAmenities.friClose }, { day: 'Sat', open: stationAmenities.satOpen, close: stationAmenities.satClose }, { day: 'Sun', open: stationAmenities.sunOpen, close: stationAmenities.sunClose }] as dayInfo}
										{#if dayInfo.open && dayInfo.close}
											<div class="flex justify-between">
												<span class="text-muted-foreground">{dayInfo.day}:</span>
												<span class="font-medium">{dayInfo.open} - {dayInfo.close}</span>
											</div>
										{/if}
									{/each}
								</div>
								{#if stationAmenities.phoneNumber}
									<div class="border-t pt-2 text-center">
										<div class="text-xs text-muted-foreground">
											Phone: {stationAmenities.phoneNumber}
										</div>
									</div>
								{/if}
							</div>
						</Popover.Content>
					</Popover.Root>
				{/if}

				<!-- Elevator Outages Badge with Enhanced Popover -->
				{#if stationOutages.length > 0}
					<Popover.Root>
						<Popover.Trigger>
							<Badge variant="destructive" class="cursor-pointer text-xs">
								<TriangleAlertIcon class="mr-1 h-3 w-3" />
								{stationOutages.length} Alert{stationOutages.length > 1 ? 's' : ''}
							</Badge>
						</Popover.Trigger>
						<Popover.Content class="w-80 p-4" side="top" align="center">
							<div class="space-y-3">
								<h4 class="flex items-center gap-2 font-semibold text-destructive">
									<TriangleAlertIcon class="h-4 w-4" />
									Elevator Outages
								</h4>
								<div class="space-y-2">
									{#each stationOutages as outage}
										<div class="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
											<div class="text-sm font-medium text-destructive">{outage.elevator}</div>
											<div class="mt-1 text-xs text-muted-foreground">{outage.message}</div>
										</div>
									{/each}
								</div>
							</div>
						</Popover.Content>
					</Popover.Root>
				{/if}
			</div>
		{/if}
	</div>

	<!-- Street View Carousel -->
	<div class="px-4 pt-2 pb-2">
		{#await getStreetViewImageUrls(station.stop_lat, station.stop_lon)}
			<div class="flex h-72 animate-pulse items-center justify-center rounded-lg bg-muted">
				<span class="text-sm text-muted-foreground">Loading images...</span>
			</div>
		{:then imageUrls}
			{@const directions = [
				{ name: 'North', url: imageUrls.north },
				{ name: 'East', url: imageUrls.east },
				{ name: 'South', url: imageUrls.south },
				{ name: 'West', url: imageUrls.west }
			]}
			{@const validDirections = directions.filter((d) => d.url)}

			{#if validDirections.length > 0}
				{#key station.stop_id + validDirections.length}
					<Carousel.Root class="w-full" opts={{ loop: true, skipSnaps: false, startIndex: 0 }}>
						<Carousel.Content>
							{#each validDirections as direction}
								<Carousel.Item>
									<div class="relative overflow-hidden rounded-lg">
										<img
											src={direction.url}
											alt="Street view of {station.full_name ||
												station.stop_name} facing {direction.name}"
											class="h-72 w-full object-cover"
											loading="lazy"
										/>
										<!-- Direction Indicator -->
										<Badge
											variant="secondary"
											class="absolute bottom-2 left-2 h-10 border border-white/60 bg-white/70 text-gray-900 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-white/85 hover:text-black hover:shadow-xl dark:border-white/20 dark:bg-black/40 dark:text-white dark:hover:bg-black/60 dark:hover:text-white"
										>
											{direction.name}
										</Badge>
									</div>
								</Carousel.Item>
							{/each}
						</Carousel.Content>
						{#if validDirections.length > 1}
							<Carousel.Previous
								class="left-2 h-10 w-10 border border-white/60 bg-white/70 text-gray-900 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-white/85 hover:text-black hover:shadow-xl dark:border-white/20 dark:bg-black/40 dark:text-white dark:hover:bg-black/60 dark:hover:text-white"
							/>
							<Carousel.Next
								class="right-2 h-10 w-10 border border-white/60 bg-white/70 text-gray-900 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-white/85 hover:text-black hover:shadow-xl dark:border-white/20 dark:bg-black/40 dark:text-white dark:hover:bg-black/60 dark:hover:text-white"
							/>
						{/if}
					</Carousel.Root>
				{/key}
			{:else}
				<div class="flex h-72 items-center justify-center rounded-lg bg-muted">
					<span class="text-sm text-muted-foreground">No street view available</span>
				</div>
			{/if}
		{:catch}
			<div class="flex h-72 items-center justify-center rounded-lg bg-muted">
				<span class="text-sm text-muted-foreground">Images unavailable</span>
			</div>
		{/await}
	</div>
</div>

<style>
	/* Component styles if needed */
</style>
