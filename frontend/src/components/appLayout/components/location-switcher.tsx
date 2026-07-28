import {useEffect, useState} from 'react';
import {PaginationResponse, request} from '@/api/axios';
import {Location} from '@/components/validation/location';
import useSelectedLocationStore from '@/modules/inventory/locations/_components/use-selected-location';
import {cn} from '@/lib/util/utils';
import {MapPin} from 'lucide-react';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function LocationSwitcher() {
	const [locations, setLocations] = useState<Location[]>([]);
	const {location, setLocation} = useSelectedLocationStore();

	useEffect(() => {
		const fetchLocations = async () => {
			const res = await request<PaginationResponse<Location>>(
				'GET',
				'/api/v1/ims/location?no_pagination=true',
			);
			setLocations(res.data);

			const stillExists = res.data.some(
				(loc) => loc.location_id === location?.location_id,
			);
			if (!stillExists && res.data.length > 0) {
				setLocation(res.data[0]);
			}
		};

		fetchLocations();
	}, []);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button
					type="button"
					aria-label="Selected Location"
					className="flex h-[38px] shrink-0 items-center gap-2 rounded-[10px] border border-line bg-paper px-3 text-left"
				>
					<MapPin
						size={15}
						className="shrink-0 text-ink-soft"
						strokeWidth={1.8}
					/>
					<span className="max-w-[120px] truncate text-[12.5px] font-bold">
						{location?.name ?? 'Select Location'}
					</span>
					<svg
						width="13"
						height="13"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						className="shrink-0 text-ink-faint"
					>
						<path d="M6 9l6 6 6-6" />
					</svg>
				</button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="start" className="w-56">
				{locations.map((loc) => (
					<DropdownMenuItem
						key={loc.location_id}
						className={cn(
							'text-[12.5px] font-semibold',
							loc.location_id === location?.location_id &&
								'font-bold text-brand-accent',
						)}
						onSelect={() => setLocation(loc)}
					>
						{loc.name}
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
