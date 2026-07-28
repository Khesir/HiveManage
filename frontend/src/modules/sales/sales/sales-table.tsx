import {useCallback, useEffect, useState} from 'react';
import {
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	useReactTable,
} from '@tanstack/react-table';
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {ChevronLeftIcon, ChevronRightIcon, MoreVertical} from 'lucide-react';
import {DoubleArrowLeftIcon, DoubleArrowRightIcon} from '@radix-ui/react-icons';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {Button} from '@/components/ui/button';
import useSales from '../_components/hooks/use-sales';
import {Sales} from '@/components/validation/sales';
import {dateParser} from '@/lib/util/utils';
import {VoidSaleDialog} from './_components/void-sale-dialog';

interface Props {
	data: Sales[];
	pageCount: number;
	pageSizecategorys?: number[];
}

const STATUS_STYLES: Record<string, string> = {
	Completed: 'bg-success-soft text-success',
	'Partially Completed': 'bg-warning-soft text-warning',
	Pending: 'bg-warning-soft text-warning',
	Cancelled: 'bg-danger-soft text-danger',
};

// Cycled by name so each handler gets a stable, distinct avatar tint.
const AVATAR_TINTS = [
	'bg-brand-accent-soft text-brand-accent',
	'bg-success-soft text-success',
	'bg-warning-soft text-warning',
	'bg-danger-soft text-danger',
];

function avatarTint(name: string): string {
	const hash = name
		.split('')
		.reduce((sum, char) => sum + char.charCodeAt(0), 0);
	return AVATAR_TINTS[hash % AVATAR_TINTS.length];
}

function handlerName(sale: Sales): string {
	const employee = sale.employee;
	if (!employee) return 'Unassigned';
	return `${employee.firstname} ${employee.lastname}`.trim();
}

function productSummary(sale: Sales): {label: string; itemCount: number} {
	const items = sale.salesItems ?? [];
	const itemCount = items.reduce((sum, item) => sum + (item.quantity ?? 0), 0);
	if (items.length === 0) {
		return {label: 'No items', itemCount: 0};
	}
	const firstName = items[0].product?.name ?? 'Item';
	const extra = items.length - 1;
	return {
		label: extra > 0 ? `${firstName} +${extra}` : firstName,
		itemCount,
	};
}

// Grid template shared by the header row and every sale row so columns line
// up exactly (design: ID 0.6fr | CUSTOMER 1.6fr | STATUS 1fr | PRODUCT SOLD
// 1.4fr | TOTAL 1fr | HANDLED BY 1.4fr | CREATED 1fr | kebab 0.7fr).
const ROW_GRID = '0.6fr 1.6fr 1fr 1.4fr 1fr 1.4fr 1fr 0.7fr';

export function SalesTable({
	data,
	pageCount,
	pageSizecategorys = [10, 20, 30, 40, 50],
}: Props) {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();
	const [voidedIds, setVoidedIds] = useState<Set<number>>(new Set());
	const [saleToVoid, setSaleToVoid] = useState<Sales | null>(null);

	const page = searchParams.get('page') || '1';
	const pageAsNumber = Number(page);
	const fallbackPage =
		isNaN(pageAsNumber) || pageAsNumber < 1 ? 1 : pageAsNumber;

	const per_page = searchParams.get('limit') || '10';
	const perPageAsNumber = Number(per_page);
	const fallBackPerPage = isNaN(perPageAsNumber) ? 10 : perPageAsNumber;

	const createQueryString = useCallback(
		(params: {[s: string]: unknown} | ArrayLike<unknown>) => {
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

	const [{pageIndex, pageSize}, setPagination] = useState({
		pageIndex: fallbackPage - 1,
		pageSize: fallBackPerPage,
	});

	useEffect(() => {
		navigate(
			`${location.pathname}?${createQueryString({
				page: pageIndex + 1,
				limit: pageSize,
			})}`,
			{replace: true},
		);
	}, [pageIndex, pageSize, navigate, location.pathname, createQueryString]);

	const table = useReactTable({
		data,
		columns: [],
		pageCount: pageCount ?? -1,
		getCoreRowModel: getCoreRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		state: {
			pagination: {pageIndex, pageSize},
		},
		onPaginationChange: setPagination,
		getPaginationRowModel: getPaginationRowModel(),
		manualPagination: true,
		manualFiltering: true,
	});

	// Set the first sale data to Zustand on initial render
	useEffect(() => {
		if (data.length > 0) {
			useSales.getState().setSale(data[0]);
		}
	}, [data]);

	const handleView = (sale: Sales) => {
		useSales.getState().setSale(sale);
		navigate(`view/${sale.sales_id}`);
	};

	const handleVoided = (salesId: number) => {
		setVoidedIds((prev) => new Set(prev).add(salesId));
	};

	const visibleData = data.filter(
		(sale) => sale.sales_id === undefined || !voidedIds.has(sale.sales_id),
	);

	return (
		<div className="flex flex-col gap-4">
			<div className="overflow-hidden rounded-2xl border border-line bg-paper">
				<div
					className="grid gap-3 border-b border-line bg-sunk px-5 py-3 text-[11px] font-extrabold tracking-wide text-ink-faint"
					style={{gridTemplateColumns: ROW_GRID}}
				>
					<div>ID</div>
					<div>CUSTOMER</div>
					<div>STATUS</div>
					<div>PRODUCT SOLD</div>
					<div>TOTAL</div>
					<div>HANDLED BY</div>
					<div>CREATED</div>
					<div></div>
				</div>

				{visibleData.map((sale) => {
					const status = (sale.status as string) ?? 'Pending';
					const statusStyle = STATUS_STYLES[status] ?? 'bg-sunk text-ink-soft';
					const handler = handlerName(sale);
					const {label: productLabel, itemCount} = productSummary(sale);
					const customerName =
						sale.customer && Object.keys(sale.customer).length !== 0
							? `${sale.customer.firstname} ${sale.customer.lastname}`.trim()
							: 'No Selected Customer';

					return (
						<div
							key={sale.sales_id}
							className="grid items-center gap-3 border-b border-line-soft px-5 py-3.5 last:border-b-0 hover:bg-sunk"
							style={{gridTemplateColumns: ROW_GRID}}
						>
							<div
								onClick={() => handleView(sale)}
								className="cursor-pointer text-[12.5px] font-bold text-ink-faint"
							>
								#{sale.sales_id}
							</div>
							<div
								onClick={() => handleView(sale)}
								className="cursor-pointer truncate text-[13.5px] font-bold text-ink"
							>
								{customerName}
							</div>
							<div onClick={() => handleView(sale)} className="cursor-pointer">
								<span
									className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${statusStyle}`}
								>
									<span className="h-1.5 w-1.5 rounded-full bg-current" />
									{status}
								</span>
							</div>
							<div
								onClick={() => handleView(sale)}
								className="cursor-pointer truncate text-[13px] font-medium text-ink-soft"
							>
								{productLabel}{' '}
								<span className="text-[11.5px] text-ink-faint">
									({itemCount} pcs)
								</span>
							</div>
							<div
								onClick={() => handleView(sale)}
								className="cursor-pointer text-[13.5px] font-extrabold text-ink"
							>
								₱{(sale.total_price ?? 0).toLocaleString()}
							</div>
							<div
								onClick={() => handleView(sale)}
								className="flex cursor-pointer items-center gap-2"
							>
								<div
									className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${avatarTint(handler)}`}
								>
									{handler.charAt(0).toUpperCase()}
								</div>
								<span className="truncate text-[12.5px] font-semibold text-ink-soft">
									{handler}
								</span>
							</div>
							<div
								onClick={() => handleView(sale)}
								className="cursor-pointer text-[12.5px] font-semibold text-ink-faint"
							>
								{dateParser(sale.created_at ?? '')}
							</div>
							<div
								className="flex justify-end"
								onClick={(event) => event.stopPropagation()}
							>
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<button className="flex h-7 w-7 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-sunk">
											<MoreVertical className="h-3.5 w-3.5" />
										</button>
									</DropdownMenuTrigger>
									<DropdownMenuContent
										align="end"
										className="w-[140px] border-line bg-paper p-1"
									>
										<DropdownMenuItem
											className="cursor-pointer text-ink-soft"
											onClick={() => handleView(sale)}
										>
											View
										</DropdownMenuItem>
										<DropdownMenuSeparator className="bg-line" />
										<DropdownMenuItem
											className="cursor-pointer text-danger focus:text-danger"
											onClick={() => setSaleToVoid(sale)}
										>
											Void sale
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</div>
						</div>
					);
				})}

				{visibleData.length === 0 && (
					<div className="px-5 py-10 text-center text-[13px] font-semibold text-ink-faint">
						No sales recorded yet.
					</div>
				)}
			</div>

			<VoidSaleDialog
				sale={saleToVoid}
				open={saleToVoid !== null}
				onOpenChange={(open) => {
					if (!open) setSaleToVoid(null);
				}}
				onVoided={handleVoided}
			/>

			<div className="flex flex-col items-center justify-end gap-2 space-x-2 sm:flex-row">
				<div className="flex w-full items-center justify-between">
					<div className="flex-1 text-sm text-ink-faint">
						{data.length} sale(s) on this page.
					</div>
					<div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6 lg:gap-8">
						<div className="flex items-center space-x-2">
							<p className="whitespace-nowrap text-sm font-medium text-ink-soft">
								Rows per page
							</p>
							<Select
								value={`${table.getState().pagination.pageSize}`}
								onValueChange={(value) => {
									table.setPageSize(Number(value));
								}}
							>
								<SelectTrigger className="h-8 w-[70px]">
									<SelectValue
										placeholder={table.getState().pagination.pageSize}
									/>
								</SelectTrigger>
								<SelectContent side="top">
									{pageSizecategorys.map((pageSize) => (
										<SelectItem key={pageSize} value={`${pageSize}`}>
											{pageSize}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
				</div>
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
