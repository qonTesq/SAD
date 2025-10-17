<script lang="ts">
	import * as Tabs from '$lib/components/ui/tabs/index.js';
	import TrainFrontIcon from '@lucide/svelte/icons/train-front';
	import TramFrontIcon from '@lucide/svelte/icons/tram-front';
	import RegionalRailSection from './RegionalRailSection.svelte';
	import TrolleySection from './TrolleySection.svelte';

	interface TrolleyRoute {
		route_id: string;
		route_short_name: string;
		route_long_name: string;
		route_color?: string;
		route_text_color?: string;
	}

	interface RegionalRailLine {
		route_id: string;
		route_short_name: string;
		route_long_name: string;
		route_color: string;
		route_text_color: string;
	}

	interface Station {
		stop_id: string;
		stop_name: string;
		stop_lat: number;
		stop_lon: number;
		wheelchair_boarding: number;
		line_name: string;
		full_name?: string;
	}

	let {
		activeTab = $bindable(),
		regionalRailLines,
		trolleyRoutes,
		trolleyStations,
		trolleyLoading,
		carouselStates = $bindable()
	} = $props<{
		activeTab: string;
		regionalRailLines: RegionalRailLine[];
		trolleyRoutes: TrolleyRoute[];
		trolleyStations: Station[];
		trolleyLoading: boolean;
		carouselStates: { [key: string]: number };
	}>();
</script>

<div class="mb-8">
	<Tabs.Root bind:value={activeTab} class="w-full">
		<Tabs.List
			class="relative grid h-16 w-full grid-cols-2 gap-4 rounded-lg border-2 bg-white/50 p-2 shadow-none backdrop-blur-xl dark:border dark:bg-white/3"
		>
			<Tabs.Trigger
				value="regional-rail"
				class="flex h-full items-center justify-center gap-2 rounded-md text-base font-medium transition-colors data-[state=active]:border data-[state=active]:border-blue-200 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-900 data-[state=active]:dark:border-blue-800 data-[state=active]:dark:bg-blue-950/20 data-[state=active]:dark:text-blue-100"
			>
				<TrainFrontIcon class="h-5 w-5" />
				Regional Rail
			</Tabs.Trigger>
			<div
				class="absolute top-1/2 left-1/2 h-6 w-px -translate-x-1/2 -translate-y-1/2 bg-border/50"
			></div>
			<Tabs.Trigger
				value="trolley"
				class="flex h-full items-center justify-center gap-2 rounded-md text-base font-medium transition-colors data-[state=active]:border data-[state=active]:border-green-200 data-[state=active]:bg-green-50 data-[state=active]:text-green-900 data-[state=active]:dark:border-green-800 data-[state=active]:dark:bg-green-950/20 data-[state=active]:dark:text-green-100"
			>
				<TramFrontIcon class="h-5 w-5" />
				Trolley
			</Tabs.Trigger>
		</Tabs.List>

		<Tabs.Content value="regional-rail" class="mt-6">
			<RegionalRailSection {regionalRailLines} bind:carouselStates />
		</Tabs.Content>

		<Tabs.Content value="trolley" class="mt-6">
			<TrolleySection {trolleyRoutes} {trolleyStations} {trolleyLoading} bind:carouselStates />
		</Tabs.Content>
	</Tabs.Root>
</div>
