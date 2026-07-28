import {useCallback, useEffect, useState} from 'react';
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {ScanBarcode} from 'lucide-react';
import SalesProductList from '../../dashboard/sales-product-list';
import {SelectedSaleItems} from '../../dashboard/selected-sale-items';

const SEARCH_DEBOUNCE_MS = 500;

export default function SalesPosSection() {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();

	const createQueryString = useCallback(
		(params: {[s: string]: unknown}) => {
			const newSearchParams = new URLSearchParams(searchParams.toString());
			Object.entries(params).forEach(([key, value]) => {
				if (value === null || value === '') {
					newSearchParams.delete(key);
				} else {
					newSearchParams.set(key, String(value));
				}
			});
			return newSearchParams.toString();
		},
		[searchParams],
	);

	const [search, setSearch] = useState(searchParams.get('product_name') || '');
	const [debouncedSearch, setDebouncedSearch] = useState(search);

	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(search);
		}, SEARCH_DEBOUNCE_MS);
		return () => clearTimeout(handler);
	}, [search]);

	useEffect(() => {
		navigate(
			`${location.pathname}?${createQueryString({
				page: 1,
				product_name: debouncedSearch || null,
			})}`,
			{replace: true},
		);
	}, [debouncedSearch, createQueryString, location.pathname, navigate]);

	const handleSearchKeyDown = (
		event: React.KeyboardEvent<HTMLInputElement>,
	) => {
		// Barcode scanners are keyboard-wedge devices that emit an Enter
		// keystroke after the scanned value - skip the debounce so a scan
		// resolves immediately instead of waiting out the delay.
		if (event.key === 'Enter') {
			setDebouncedSearch(search);
		}
	};

	return (
		<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)] gap-[22px] items-start w-full min-w-0">
			<div className="col-span-1 lg:col-span-2 flex items-center gap-2.5 bg-paper border border-line rounded-xl px-4 py-2.5">
				<ScanBarcode className="w-[18px] h-[18px] text-ink-faint shrink-0" />
				<input
					value={search}
					onChange={(event) => setSearch(event.target.value)}
					onKeyDown={handleSearchKeyDown}
					placeholder="Scan barcode or search product name…"
					className="border-none outline-none bg-transparent text-[13.5px] text-ink flex-1 placeholder:text-ink-faint"
				/>
			</div>

			<SalesProductList />
			<SelectedSaleItems />
		</div>
	);
}
