import {useEffect, useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {MapPin, Plus} from 'lucide-react';
import {PaginationResponse, request} from '@/api/axios';
import {Location} from '@/components/validation/location';
import {Button} from '@/components/ui/button';
import {Skeleton} from '@/components/ui/skeleton';
import useLocationStore from './_components/use-location';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';

const STATUS_BADGE_STYLE: Record<string, string> = {
	Active: 'bg-success-soft text-success',
	Inactive: 'bg-sunk text-ink-faint',
};

export default function LocationList() {
	const navigate = useNavigate();
	const {user} = useEmployeeRoleDetailsStore();
	const canManageLocations = user?.role.name === 'Admin';
	const [searchParams, setSearchParams] = useSearchParams();
	const [locations, setLocations] = useState<Location[]>([]);
	const [pageCount, setPageCount] = useState<number>(0);
	const [loading, setLoading] = useState(true);

	const page = Number(searchParams.get('page')) || 1;
	const pageLimit = Number(searchParams.get('limit')) || 10;
	const sort = searchParams.get('sort') || null;
	const offset = (page - 1) * pageLimit;

	useEffect(() => {
		const fetchLocations = async () => {
			setLoading(true);
			const res = await request<PaginationResponse<Location>>(
				'GET',
				`/api/v1/ims/location?limit=${pageLimit}&offset=${offset}` +
					(sort ? `&sort=${sort}` : ''),
			);
			setLocations(res.data);
			setPageCount(Math.ceil(res.total_data / pageLimit));
			setLoading(false);
		};

		fetchLocations();
	}, [offset, pageLimit, sort]);

	const goToPage = (nextPage: number) => {
		const newParams = new URLSearchParams(searchParams);
		newParams.set('page', String(nextPage));
		setSearchParams(newParams);
	};

	const handleCardClick = (loc: Location) => {
		if (!canManageLocations) return;
		useLocationStore.getState().setLocation(loc);
		navigate(`edit/${loc.location_id}`);
	};

	return (
		<div className="flex w-full max-w-none flex-col gap-[18px]">
			<div className="flex items-center justify-between">
				<div>
					<div className="text-xl font-extrabold tracking-tight text-ink">
						Locations
					</div>
					<div className="mt-0.5 text-[13px] font-medium text-ink-faint">
						Branches and warehouses, and the staff/stock tied to each
					</div>
				</div>
				{canManageLocations && (
					<Button
						onClick={() => navigate('create')}
						className="flex items-center gap-1.5 rounded-[10px] bg-ink px-4 py-2 text-[13px] font-bold text-paper hover:bg-ink/90"
					>
						<Plus size={15} strokeWidth={2} />
						Add Location
					</Button>
				)}
			</div>

			{loading ? (
				<div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
					{Array.from({length: 4}).map((_, i) => (
						<Skeleton key={i} className="h-[142px] rounded-2xl" />
					))}
				</div>
			) : locations.length ? (
				<div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
					{locations.map((loc) => (
						<button
							key={loc.location_id}
							type="button"
							disabled={!canManageLocations}
							onClick={() => handleCardClick(loc)}
							className={`flex flex-col gap-3.5 rounded-2xl border border-line bg-paper p-5 text-left transition-colors ${
								canManageLocations
									? 'hover:border-line-soft hover:bg-sunk'
									: 'cursor-default'
							}`}
						>
							<div className="flex items-center justify-between">
								<div className="flex h-[38px] w-[38px] items-center justify-center rounded-[11px] bg-brand-accent-soft">
									<MapPin
										size={18}
										strokeWidth={1.8}
										className="text-brand-accent"
									/>
								</div>
								<span
									className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
										STATUS_BADGE_STYLE[loc.status ?? 'Active']
									}`}
								>
									{loc.status ?? 'Active'}
								</span>
							</div>
							<div>
								<div className="text-[15px] font-extrabold text-ink">
									{loc.name}
								</div>
								{loc.address && (
									<div className="mt-0.5 text-xs font-semibold text-ink-faint">
										{loc.address}
									</div>
								)}
							</div>
							<div className="flex gap-[18px] border-t border-line-soft pt-3">
								<div>
									<div className="text-[16px] font-extrabold text-ink">
										{loc.employeeCount ?? 0}
									</div>
									<div className="text-[11px] font-semibold text-ink-faint">
										Employees
									</div>
								</div>
								<div>
									<div className="text-[16px] font-extrabold text-ink">
										{loc.skuCount ?? 0}
									</div>
									<div className="text-[11px] font-semibold text-ink-faint">
										SKUs stocked
									</div>
								</div>
							</div>
						</button>
					))}
				</div>
			) : (
				<div className="flex h-24 items-center justify-center rounded-2xl border border-line bg-paper text-sm text-ink-faint">
					No locations found.
				</div>
			)}

			{pageCount > 1 && (
				<div className="flex items-center justify-between gap-2">
					<span className="text-xs font-semibold text-ink-faint">
						Page {page} of {pageCount}
					</span>
					<div className="flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							className="border-line text-ink hover:bg-sunk"
							disabled={page <= 1}
							onClick={() => goToPage(page - 1)}
						>
							Previous
						</Button>
						<Button
							variant="outline"
							size="sm"
							className="border-line text-ink hover:bg-sunk"
							disabled={page >= pageCount}
							onClick={() => goToPage(page + 1)}
						>
							Next
						</Button>
					</div>
				</div>
			)}
		</div>
	);
}
