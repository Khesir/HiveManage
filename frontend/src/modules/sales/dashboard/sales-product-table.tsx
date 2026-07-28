import {useCallback} from 'react';
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {ChevronLeftIcon, ChevronRightIcon, ImageOff} from 'lucide-react';
import {toast} from 'sonner';
import {useSalesHook} from '@/components/hooks/use-sales-hook';
import {Product} from '@/components/validation/product';
import {Category} from '../../../components/validation/category';
import {RecordSheetList} from './sheet/record-sheet-list';

const QUICK_ADD_QUANTITY = 1;

interface SalesProductGridProps {
	data: Product[];
	pageCount: number;
	categories: Category[];
}

export function SalesProductTable({data, pageCount}: SalesProductGridProps) {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();
	const {addProduct} = useSalesHook();

	const handleQuickAdd = (product: Product) => {
		addProduct(product, QUICK_ADD_QUANTITY, false, []);
		toast.success('Added item to cart');
	};

	const page = Number(searchParams.get('page')) || 1;
	const limit = Number(searchParams.get('limit')) || 10;

	const createQueryString = useCallback(
		(params: {[s: string]: unknown}) => {
			const newSearchParams = new URLSearchParams(searchParams.toString());
			Object.entries(params).forEach(([key, value]) => {
				if (value === null) {
					newSearchParams.delete(key);
				} else {
					newSearchParams.set(key, String(value));
				}
			});
			return newSearchParams.toString();
		},
		[searchParams],
	);

	const goToPage = (nextPage: number) => {
		navigate(
			`${location.pathname}?${createQueryString({page: nextPage, limit})}`,
			{replace: true},
		);
	};

	return (
		<div className="flex flex-col gap-4 min-w-0">
			<div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5">
				{data.length === 0 ? (
					<p className="col-span-full text-center text-[13px] text-ink-faint py-10">
						No products found.
					</p>
				) : (
					data.map((product) => {
						const categoryName =
							product.product_categories?.[0]?.category?.name ||
							'Uncategorized';
						const cardContent = (
							<>
								<div className="w-full aspect-[1.4] rounded-[10px] bg-sunk flex items-center justify-center overflow-hidden">
									{typeof product.img_url === 'string' && product.img_url ? (
										<img
											src={product.img_url}
											alt={product.name}
											className="w-full h-full object-cover"
										/>
									) : (
										<ImageOff
											className="w-6 h-6 text-ink-faint"
											strokeWidth={1.5}
										/>
									)}
								</div>
								<div>
									<div className="text-[13px] font-bold leading-tight text-ink">
										{product.name}
									</div>
									<div className="text-[11.5px] font-semibold text-ink-faint mt-0.5">
										{categoryName}
									</div>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-sm font-extrabold text-ink">
										₱{product.selling_price}
									</span>
									<span className="w-[26px] h-[26px] rounded-lg bg-ink text-paper flex items-center justify-center font-extrabold text-[15px] shrink-0">
										+
									</span>
								</div>
							</>
						);

						if (product.is_serialize) {
							return (
								<RecordSheetList key={product.product_id} product={product}>
									<div
										role="button"
										tabIndex={0}
										className="bg-paper border border-line rounded-[14px] p-4 flex flex-col gap-3 cursor-pointer text-left"
									>
										{cardContent}
									</div>
								</RecordSheetList>
							);
						}

						return (
							<div
								key={product.product_id}
								role="button"
								tabIndex={0}
								onClick={() => handleQuickAdd(product)}
								onKeyDown={(event) => {
									if (event.key === 'Enter' || event.key === ' ') {
										handleQuickAdd(product);
									}
								}}
								className="bg-paper border border-line rounded-[14px] p-4 flex flex-col gap-3 cursor-pointer"
							>
								{cardContent}
							</div>
						);
					})
				)}
			</div>
			{pageCount > 1 && (
				<div className="flex items-center justify-end gap-2 text-[12.5px] text-ink-soft">
					<span>
						Page {page} of {pageCount}
					</span>
					<button
						type="button"
						aria-label="Previous page"
						disabled={page <= 1}
						onClick={() => goToPage(page - 1)}
						className="w-7 h-7 rounded-md border border-line flex items-center justify-center disabled:opacity-40"
					>
						<ChevronLeftIcon className="w-3.5 h-3.5" />
					</button>
					<button
						type="button"
						aria-label="Next page"
						disabled={page >= pageCount}
						onClick={() => goToPage(page + 1)}
						className="w-7 h-7 rounded-md border border-line flex items-center justify-center disabled:opacity-40"
					>
						<ChevronRightIcon className="w-3.5 h-3.5" />
					</button>
				</div>
			)}
		</div>
	);
}
