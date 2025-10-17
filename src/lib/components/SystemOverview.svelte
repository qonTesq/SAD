<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import TrainFrontIcon from '@lucide/svelte/icons/train-front';
	import TramFrontIcon from '@lucide/svelte/icons/tram-front';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';
	import RouteIcon from '@lucide/svelte/icons/route';
	import { onMount } from 'svelte';

	let { regionalRailLines, trolleyRoutesCount, trolleyStationsCount } = $props<{
		regionalRailLines: any[];
		trolleyRoutesCount: number;
		trolleyStationsCount: number;
	}>();

	let railStationsCount: number = $state(0);

	// Load rail stations count on mount
	onMount(async () => {
		try {
			const response = await fetch('/api/regional-rail?type=stations');
			if (response.ok) {
				const data = await response.json();
				railStationsCount = data.stations?.length || 0;
			}
		} catch (error) {
			console.warn('Failed to load rail stations count:', error);
		}
	});
</script>

<Card.Root class="border-2 bg-white/50 shadow-none backdrop-blur-xl dark:border dark:bg-white/3">
	<Card.Header>
		<h2 class="text-xl leading-none text-foreground">Directory Overview</h2>
		<Card.Description class="text-muted-foreground"
			>Complete statistics for directory</Card.Description
		>
	</Card.Header>
	<Card.Content>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			<div
				class="flex flex-col items-center space-y-2 rounded-lg border bg-purple-50 p-4 dark:bg-purple-950/20"
			>
				<div class="flex items-center space-x-2">
					<TrainFrontIcon class="h-4 w-4 text-purple-600 sm:h-5 sm:w-5 dark:text-purple-400" />
					<Badge
						variant="outline"
						class="border-purple-200 text-xs text-purple-700 sm:text-xs dark:border-purple-800 dark:text-purple-300"
						>Regional Rail Lines</Badge
					>
				</div>
				<div class="text-xl font-bold text-purple-600 sm:text-2xl md:text-3xl dark:text-purple-400">
					{regionalRailLines.length}
				</div>
				<div class="text-center text-xs text-muted-foreground sm:text-sm">Rail Lines</div>
			</div>

			<div
				class="flex flex-col items-center space-y-2 rounded-lg border bg-blue-50 p-4 dark:bg-blue-950/20"
			>
				<div class="flex items-center space-x-2">
					<MapPinIcon class="h-4 w-4 text-blue-600 sm:h-5 sm:w-5 dark:text-blue-400" />
					<Badge
						variant="outline"
						class="border-blue-200 text-xs text-blue-700 sm:text-xs dark:border-blue-800 dark:text-blue-300"
						>Rail Stations</Badge
					>
				</div>
				<div class="text-xl font-bold text-blue-600 sm:text-2xl md:text-3xl dark:text-blue-400">
					{railStationsCount}
				</div>
				<div class="text-center text-xs text-muted-foreground sm:text-sm">Stations</div>
			</div>

			<div
				class="flex flex-col items-center space-y-2 rounded-lg border bg-green-50 p-4 dark:bg-green-950/20"
			>
				<div class="flex items-center space-x-2">
					<RouteIcon class="h-4 w-4 text-green-600 sm:h-5 sm:w-5 dark:text-green-400" />
					<Badge
						variant="outline"
						class="border-green-200 text-xs text-green-700 sm:text-xs dark:border-green-800 dark:text-green-300"
						>Trolley Routes</Badge
					>
				</div>
				<div class="text-xl font-bold text-green-600 sm:text-2xl md:text-3xl dark:text-green-400">
					{trolleyRoutesCount}
				</div>
				<div class="text-center text-xs text-muted-foreground sm:text-sm">Routes</div>
			</div>

			<div
				class="flex flex-col items-center space-y-2 rounded-lg border bg-purple-50 p-4 dark:bg-purple-950/20"
			>
				<div class="flex items-center space-x-2">
					<TramFrontIcon class="h-4 w-4 text-purple-600 sm:h-5 sm:w-5 dark:text-purple-400" />
					<Badge
						variant="outline"
						class="border-purple-200 text-xs text-purple-700 sm:text-xs dark:border-purple-800 dark:text-purple-300"
						>Trolley Stops</Badge
					>
				</div>
				<div class="text-xl font-bold text-purple-600 sm:text-2xl md:text-3xl dark:text-purple-400">
					{trolleyStationsCount}
				</div>
				<div class="text-center text-xs text-muted-foreground sm:text-sm">Stops</div>
			</div>
		</div>
	</Card.Content>
</Card.Root>
