import {useCallback, useEffect, useState} from 'react';
import {
	ColumnDef,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	Row,
	useReactTable,
} from '@tanstack/react-table'; // Adjust the import path based on your project setup
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {Button} from '@/components/ui/button';
import {ChevronLeftIcon, ChevronRightIcon} from 'lucide-react';
import {DoubleArrowLeftIcon, DoubleArrowRightIcon} from '@radix-ui/react-icons';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {Separator} from '@/components/ui/separator';
import {Badge} from '@/components/ui/badge';
import {Payment} from '@/components/validation/payment';
import usePaymentFormStore from '../_component/use-payments-hook';

interface DataTableProps<TData, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	pageSizeOptions?: number[];
	pageCount: number;
	searchParams?: {
		[key: string]: string | string[] | undefined;
	};
}

export function PaymentTable<TData extends Payment, TValue>({
	columns,
	data,
	pageCount,
	pageSizeOptions = [10, 20, 30, 40, 50],
}: DataTableProps<TData, TValue>) {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();
	// Search Params
	const page = searchParams.get('page') || '1';
	const pageAsNumber = Number(page);
	const fallbackPage =
		isNaN(pageAsNumber) || pageAsNumber < 1 ? 1 : pageAsNumber;

	const per_page = searchParams.get('limit') || '10';
	const perPageAsNumber = Number(per_page);
	const fallBackPerPage = isNaN(perPageAsNumber) ? 10 : perPageAsNumber;

	// Create query string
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

	// Handle server-side pagination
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

	// Initialize the table
	const table = useReactTable({
		data,
		columns,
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

	// Set the first payment data to Zustand on initial render
	useEffect(() => {
		if (data.length > 0) {
			const payment: Payment = data[0];
			usePaymentFormStore.getState().setPaymentFormData(payment);
		}
	}, [data]);

	// This handles the payment viewing by click
	const handleRowClick = (row: Row<TData>) => {
		// Access the data of the clicked row
		const rowData: Payment = row.original;

		// Do something with the row data
		usePaymentFormStore.getState().setPaymentFormData(rowData);
	};

	const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(
		searchParams.get('sort') === 'desc' ? 'desc' : 'asc',
	);
	const handleSortOrderChange = (order: 'asc' | 'desc') => {
		if (sortOrder === order) return;

		setSortOrder(order);
		navigate(
			`${location.pathname}?${createQueryString({
				page: pageIndex + 1,
				limit: pageSize,
				sort: order,
			})}`,
			{replace: true},
		);
	};

	return (
		<div className="flex w-full max-w-none flex-col gap-[18px]">
			<div className="flex items-center justify-between">
				<div>
					<div className="text-xl font-extrabold tracking-tight text-ink">
						Payments
					</div>
					<div className="mt-0.5 text-[13px] font-medium text-ink-faint">
						Recorded transactions with tax breakdown
					</div>
				</div>
				<DropdownMenu>
					<DropdownMenuTrigger>
						<Button
							variant={'outline'}
							className="border-line text-ink hover:bg-sunk"
						>
							Sort:{' '}
							<div className="flex items-center">
								<Separator
									orientation="vertical"
									className="mx-2 h-4 bg-line"
								/>
								<Badge className="rounded-sm px-1 font-normal bg-sunk text-ink-soft border-transparent">
									{sortOrder === 'asc' ? 'Asc' : 'Desc'}
								</Badge>
							</div>
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent className="flex flex-col border-line bg-paper">
						<Button
							variant={sortOrder === 'asc' ? 'default' : 'ghost'}
							className={
								sortOrder === 'asc'
									? 'bg-brand-accent text-paper hover:bg-brand-accent/90'
									: 'text-ink-soft hover:bg-sunk'
							}
							onClick={() => handleSortOrderChange('asc')}
						>
							Ascending
						</Button>
						<Button
							variant={sortOrder === 'desc' ? 'default' : 'ghost'}
							className={
								sortOrder === 'desc'
									? 'bg-brand-accent text-paper hover:bg-brand-accent/90'
									: 'text-ink-soft hover:bg-sunk'
							}
							onClick={() => handleSortOrderChange('desc')}
						>
							Descending
						</Button>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
			<div className="w-full overflow-hidden rounded-2xl border border-line bg-paper">
				<div className="w-full overflow-x-auto">
					<div className="min-w-[720px]">
						{table.getHeaderGroups().map((headerGroup) => (
							<div
								key={headerGroup.id}
								className="grid grid-cols-6 gap-3 border-b border-line bg-sunk px-5 py-3"
							>
								{headerGroup.headers.map((header) => (
									<div
										key={header.id}
										className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-ink-faint"
									>
										{header.isPlaceholder
											? null
											: flexRender(
													header.column.columnDef.header,
													header.getContext(),
												)}
									</div>
								))}
							</div>
						))}
						{table.getRowModel().rows?.length ? (
							table.getRowModel().rows.map((row) => (
								<div
									key={row.id}
									onClick={() => handleRowClick(row)}
									className="grid cursor-pointer grid-cols-6 items-center gap-3 border-b border-line-soft px-5 py-3.5 last:border-b-0 hover:bg-sunk"
								>
									{row.getVisibleCells().map((cell) => (
										<div key={cell.id}>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</div>
									))}
								</div>
							))
						) : (
							<div className="px-5 py-10 text-center text-sm text-ink-faint">
								No results.
							</div>
						)}
					</div>
				</div>
			</div>
			<div className="flex flex-col items-center justify-end gap-2 space-x-2 sm:flex-row">
				<div className="flex w-full items-center justify-end">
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
									{pageSizeOptions.map((pageSize) => (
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
							className="hidden h-8 w-8 p-0 lg:flex border-line hover:bg-sunk"
							onClick={() => table.setPageIndex(0)}
							disabled={!table.getCanPreviousPage()}
						>
							<DoubleArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to previous page"
							variant="outline"
							className="h-8 w-8 p-0 border-line hover:bg-sunk"
							onClick={() => table.previousPage()}
							disabled={!table.getCanPreviousPage()}
						>
							<ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to next page"
							variant="outline"
							className="h-8 w-8 p-0 border-line hover:bg-sunk"
							onClick={() => table.nextPage()}
							disabled={!table.getCanNextPage()}
						>
							<ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to last page"
							variant="outline"
							className="hidden h-8 w-8 p-0 lg:flex border-line hover:bg-sunk"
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
