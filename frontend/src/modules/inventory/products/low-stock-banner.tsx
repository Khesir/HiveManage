import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {PaginationResponse, request} from '@/api/axios';
import {Product} from '@/components/validation/product';
import {TriangleAlert} from 'lucide-react';
import {isLowStock} from '@/lib/util/low-stock';
import useSelectedLocationStore from '../locations/_components/use-selected-location';

interface Props {
	// Where "View" navigates. Defaults to appending ?low_stock=true to the
	// current route (the Products list's own behavior). Callers outside the
	// Products list (e.g. the Dashboard) pass an absolute path to the
	// Products list so the low-stock filter lands somewhere that renders it.
	linkTo?: string;
}

// "N product(s) at or below re-order level" — driven by the same client-side
// comparison as the "LOW" badge in product-table.tsx. Never backed by a
// stored server-side flag, per CONTEXT.md.
export function LowStockBanner({linkTo}: Props) {
	const navigate = useNavigate();
	const [lowStockCount, setLowStockCount] = useState(0);

	const selectedLocationId = useSelectedLocationStore(
		(state) => state.location?.location_id,
	);

	useEffect(() => {
		const fetchLowStockCount = async () => {
			const response = await request<PaginationResponse<Product>>(
				'GET',
				`/api/v1/ims/product?no_pagination=true` +
					(selectedLocationId ? `&location_id=${selectedLocationId}` : ''),
			);
			setLowStockCount(response.data.filter(isLowStock).length);
		};
		fetchLowStockCount();
	}, [selectedLocationId]);

	if (lowStockCount === 0) {
		return null;
	}

	return (
		<div className="flex items-center gap-3 rounded-xl border border-danger/25 bg-danger-soft px-[18px] py-3.5">
			<TriangleAlert className="h-[18px] w-[18px] flex-shrink-0 text-danger" />
			<div className="flex-1 text-[13px] font-bold text-danger">
				{lowStockCount} product{lowStockCount === 1 ? '' : 's'} at or below
				re-order level — review inventory
			</div>
			<button
				onClick={() => navigate(linkTo ?? '?low_stock=true')}
				className="flex-shrink-0 rounded-lg border border-danger/30 px-3 py-1.5 text-[12.5px] font-bold text-danger hover:bg-danger/10"
			>
				View →
			</button>
		</div>
	);
}
