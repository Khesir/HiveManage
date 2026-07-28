import {Button} from '@/components/ui/button';
import {ChevronLeftIcon, ChevronRightIcon} from 'lucide-react';
import {DoubleArrowLeftIcon, DoubleArrowRightIcon} from '@radix-ui/react-icons';
import {
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	useReactTable,
} from '@tanstack/react-table';
import {useState} from 'react';
import {SalesItem} from '@/components/validation/sales_item';
import {ReturnDialogue} from './actions/return-dialogue';
import {dateParser} from '@/lib/util/utils';

interface Props {
	salesItems: SalesItem[];
}

// Grid template shared by the header row and every item row so columns line
// up exactly.
const ROW_GRID = '64px 2fr 1fr 0.8fr 1fr 1fr 1fr 1.2fr 1fr';

export function SalesTableList({salesItems}: Props) {
	const [{pageIndex, pageSize}, setPagination] = useState({
		pageIndex: 0,
		pageSize: 10,
	});
	const totalPages = Math.ceil(salesItems.length / pageSize);
	const table = useReactTable({
		data: salesItems,
		columns: [],
		pageCount: totalPages,
		getCoreRowModel: getCoreRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		state: {
			pagination: {pageIndex, pageSize},
		},
		onPaginationChange: setPagination,
		getPaginationRowModel: getPaginationRowModel(),
		manualPagination: true,
	});

	const start = pageIndex * pageSize;
	const pageItems = salesItems.slice(start, start + pageSize);

	return (
		<div className="flex flex-col gap-3">
			<div className="text-[15px] font-extrabold text-ink">Sold Items</div>
			<div className="overflow-hidden rounded-2xl border border-line bg-paper">
				<div
					className="grid gap-3 border-b border-line bg-sunk px-5 py-3 text-[11px] font-extrabold tracking-wide text-ink-faint"
					style={{gridTemplateColumns: ROW_GRID}}
				>
					<div>IMG</div>
					<div>NAME</div>
					<div>SERIALIZE</div>
					<div>QTY</div>
					<div>SOLD PRICE</div>
					<div>TOTAL VALUE</div>
					<div>RETURNED</div>
					<div>WARRANTY DATE</div>
					<div>ACTION</div>
				</div>

				{pageItems.map((item) => {
					const imgUrl =
						typeof item.product?.img_url === 'string'
							? item.product.img_url
							: item.product?.img_url
								? URL.createObjectURL(item.product.img_url)
								: '/img/placeholder.jpg';
					const totalValue = Number(item.quantity) * Number(item.sold_price);

					return (
						<div
							key={item.sales_items_id}
							className="grid items-center gap-3 border-b border-line-soft px-5 py-3 last:border-b-0"
							style={{gridTemplateColumns: ROW_GRID}}
						>
							<div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[10px] bg-sunk">
								<img
									src={imgUrl}
									alt={`product ID ${item.product_id} - ${item.product?.name}`}
									className="h-full w-full object-cover"
								/>
							</div>
							<div className="truncate text-[13.5px] font-bold text-ink">
								{item.product?.name}
							</div>
							<div>
								<span
									className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-bold ${item.product?.is_serialize ? 'bg-brand-accent-soft text-brand-accent' : 'bg-sunk text-ink-soft'}`}
								>
									{item.product?.is_serialize ? 'Serialized' : 'Standard'}
								</span>
							</div>
							<div className="text-[13px] font-semibold text-ink-soft">
								{item.quantity}
							</div>
							<div className="text-[13px] font-semibold text-ink-soft">
								₱{Number(item.sold_price).toLocaleString()}
							</div>
							<div className="text-[13.5px] font-extrabold text-ink">
								₱{totalValue.toLocaleString()}
							</div>
							<div className="text-[13px] font-semibold text-ink-soft">
								{item.return_qty ?? 0}
							</div>
							<div className="text-[12.5px] font-semibold text-ink-faint">
								{dateParser(item.warranty_date ?? '')}
							</div>
							<div>
								<ReturnDialogue salesItem={item} />
							</div>
						</div>
					);
				})}

				{pageItems.length === 0 && (
					<div className="px-5 py-10 text-center text-[13px] font-semibold text-ink-faint">
						No sold items on this sale.
					</div>
				)}
			</div>
			<div className="flex flex-col items-center justify-end gap-2 space-x-2 sm:flex-row">
				<div className="flex w-full items-center justify-between gap-2 sm:justify-end">
					<div className="flex w-[100px] items-center justify-center text-sm font-medium text-ink-soft">
						Page {table.getState().pagination.pageIndex + 1} of{' '}
						{table.getPageCount()}
					</div>
					<div className="flex items-center space-x-2">
						<Button
							aria-label="Go to first page"
							variant="outline"
							className="hidden h-8 w-8 border-line p-0 hover:bg-sunk lg:flex"
							onClick={() => table.setPageIndex(0)}
							disabled={!table.getCanPreviousPage()}
						>
							<DoubleArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to previous page"
							variant="outline"
							className="h-8 w-8 border-line p-0 hover:bg-sunk"
							onClick={() => table.previousPage()}
							disabled={!table.getCanPreviousPage()}
						>
							<ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to next page"
							variant="outline"
							className="h-8 w-8 border-line p-0 hover:bg-sunk"
							onClick={() => table.nextPage()}
							disabled={!table.getCanNextPage()}
						>
							<ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to last page"
							variant="outline"
							className="hidden h-8 w-8 border-line p-0 hover:bg-sunk lg:flex"
							onClick={() => table.setPageIndex(table.getPageCount() - 1)}
							disabled={!table.getCanNextPage()}
						>
							<DoubleArrowRightIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
