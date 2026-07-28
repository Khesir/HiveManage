import {useCallback, useEffect, useState} from 'react';
import {
	ColumnDef,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	Row,
	useReactTable,
} from '@tanstack/react-table';
import {useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {
	ChevronLeftIcon,
	ChevronRightIcon,
	Filter,
	ImageOff,
	MoreVertical,
	Plus,
} from 'lucide-react';
import {DoubleArrowLeftIcon, DoubleArrowRightIcon} from '@radix-ui/react-icons';
import {Product} from '@/components/validation/product';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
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
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import useProducts from '../_components/hooks/use-products';
import useEventTrigger from '../_components/hooks/use-event-trigger';
import {Category} from '../../../components/validation/category';
import {getProductQuantity, isLowStock} from '@/lib/util/low-stock';
import {dateParser} from '@/lib/util/utils';
import {request} from '@/api/axios';
import useHeaderSearch from '@/components/appLayout/hooks/use-header-search';

interface DataTableProps<TData, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	pageSizecategorys?: number[];
	searchKey: string;
	pageCount: number;
	searchParams?: {
		[key: string]: string | string[] | undefined;
	};
	categories: Category[];
}

const PRODUCT_STATUSES = ['Available', 'Unavailable', 'Discontinued'];

const STATUS_STYLES: Record<string, string> = {
	Available: 'bg-success-soft text-success',
	Unavailable: 'bg-danger-soft text-danger',
	Discontinued: 'bg-warning-soft text-warning',
};

// Grid template shared by the header row and every product row so columns
// line up exactly (design: IMG 64px | NAME 2fr | CATEGORY 1.3fr | QUANTITY
// 1fr | STATUS 1fr | CREATED 1fr | kebab 40px).
const ROW_GRID = '64px 2fr 1.3fr 1fr 1fr 1fr 40px';

export function ProductWithDetailsTable<TData extends Product, TValue>({
	categories,
	data,
	pageCount,
	searchKey,
	pageSizecategorys = [10, 20, 30, 40, 50],
}: DataTableProps<TData, TValue>) {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchParams] = useSearchParams();
	const {toggleTrigger} = useEventTrigger();

	// Search Params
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

	// State for table pagination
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

	// Column def is kept minimal (just registers `name` as the filterable
	// column); row rendering below is custom to match the design.
	const filterColumns: ColumnDef<TData, unknown>[] = [
		{accessorKey: searchKey, header: searchKey},
	];

	const table = useReactTable({
		data,
		columns: filterColumns,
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
	const searchValue = table.getColumn(searchKey)?.getFilterValue() as string;

	// Delegate the header search box to this table's own product-name filter.
	useEffect(() => {
		useHeaderSearch
			.getState()
			.registerSearch(
				(query) => table.getColumn(searchKey)?.setFilterValue(query),
				searchValue ?? '',
				'Find product...',
			);
		return () => useHeaderSearch.getState().registerSearch(null);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [searchKey, searchValue]);

	// Set the first product data to Zustand on initial render
	useEffect(() => {
		if (data.length > 0) {
			const rdata: Product = data[0];
			useProducts.getState().setProduct(rdata);
		}
	}, [data]);

	const handleRowClick = (row: Row<TData>) => {
		const rowData: Product = row.original;
		useProducts.getState().setProduct(rowData);
	};

	// Search
	const [debouncedSearchValue, setDebouncedSearchValue] = useState(searchValue);
	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearchValue(searchValue);
		}, 500);
		return () => clearTimeout(handler);
	}, [searchValue]);

	useEffect(() => {
		navigate(
			`${location.pathname}?${createQueryString({
				page: pageIndex + 1,
				limit: pageSize,
				product_name: debouncedSearchValue || null,
			})}`,
			{replace: true},
		);

		if (debouncedSearchValue) {
			setPagination((prev) => ({...prev, pageIndex: 0}));
		}
	}, [
		debouncedSearchValue,
		pageSize,
		pageIndex,
		navigate,
		location.pathname,
		createQueryString,
	]);

	// Sort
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
				status: statusFilter,
				sort: order,
			})}`,
			{replace: true},
		);
	};

	// Category Filter
	const [categoryFilter, setCategoryFilter] = useState<number | null>(
		Number(searchParams.get('category_id')) || null,
	);
	const handleCategoryFilterChange = (category_id: number | null) => {
		if (category_id === categoryFilter) return;

		setCategoryFilter(category_id);

		navigate(
			`${location.pathname}?${createQueryString({
				page: 1,
				limit: pageSize,
				sort: sortOrder,
				category_id,
			})}`,
			{replace: true},
		);

		setPagination((prev) => ({...prev, pageIndex: 0}));
	};

	// Status Filter
	const [statusFilter, setStatusFilter] = useState<string | null>(
		searchParams.get('status'),
	);
	const handleStatusFilterChange = (status: string | null) => {
		if (status === statusFilter) return;

		setStatusFilter(status);

		navigate(
			`${location.pathname}?${createQueryString({
				page: 1,
				limit: pageSize,
				sort: sortOrder,
				status,
			})}`,
			{replace: true},
		);

		setPagination((prev) => ({...prev, pageIndex: 0}));
	};

	const handleEdit = (product: Product) => {
		navigate(`view/${product.product_id}`);
	};

	const handleDelete = async (product: Product) => {
		if (!product.product_id) return;
		if (!window.confirm(`Delete "${product.name}"?`)) return;

		await request('DELETE', `/api/v1/ims/product/${product.product_id}`);
		toggleTrigger();
	};

	const rows = table.getRowModel().rows;

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center justify-between">
				<div>
					<div className="text-[20px] font-extrabold tracking-tight text-ink">
						Products
					</div>
					<div className="mt-0.5 text-[13px] font-medium text-ink-faint">
						Manage catalog, stock levels and supplier links
					</div>
				</div>
				<div className="flex items-center gap-2.5">
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<button className="flex items-center gap-1.5 rounded-[10px] border border-line px-3.5 py-2 text-[13px] font-semibold text-ink-soft hover:bg-sunk">
								<Filter className="h-3.5 w-3.5" />
								Filter
							</button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align="end"
							className="flex w-72 flex-col gap-3 border-line bg-paper p-3"
						>
							<div className="flex flex-col gap-1.5">
								<span className="text-xs font-semibold text-ink-faint">
									Search
								</span>
								<Input
									placeholder="Find product..."
									value={searchValue ?? ''}
									onChange={(event) =>
										table
											.getColumn(searchKey)
											?.setFilterValue(event.target.value)
									}
									className="border-line bg-paper text-ink"
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<span className="text-xs font-semibold text-ink-faint">
									Sort
								</span>
								<div className="flex gap-2">
									<Button
										size="sm"
										variant={sortOrder === 'asc' ? 'default' : 'outline'}
										className={
											sortOrder === 'asc'
												? 'flex-1 bg-brand-accent text-paper hover:bg-brand-accent/90'
												: 'flex-1 border-line text-ink-soft hover:bg-sunk'
										}
										onClick={() => handleSortOrderChange('asc')}
									>
										Ascending
									</Button>
									<Button
										size="sm"
										variant={sortOrder === 'desc' ? 'default' : 'outline'}
										className={
											sortOrder === 'desc'
												? 'flex-1 bg-brand-accent text-paper hover:bg-brand-accent/90'
												: 'flex-1 border-line text-ink-soft hover:bg-sunk'
										}
										onClick={() => handleSortOrderChange('desc')}
									>
										Descending
									</Button>
								</div>
							</div>
							<div className="flex flex-col gap-1.5">
								<span className="text-xs font-semibold text-ink-faint">
									Category
								</span>
								<Select
									value={categoryFilter ? String(categoryFilter) : 'all'}
									onValueChange={(value) =>
										handleCategoryFilterChange(
											value === 'all' ? null : Number(value),
										)
									}
								>
									<SelectTrigger className="border-line bg-paper text-ink">
										<SelectValue placeholder="All categories" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All categories</SelectItem>
										{categories.map((category) => (
											<SelectItem
												key={category.category_id}
												value={String(category.category_id)}
											>
												{category.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="flex flex-col gap-1.5">
								<span className="text-xs font-semibold text-ink-faint">
									Status
								</span>
								<Select
									value={statusFilter ?? 'all'}
									onValueChange={(value) =>
										handleStatusFilterChange(value === 'all' ? null : value)
									}
								>
									<SelectTrigger className="border-line bg-paper text-ink">
										<SelectValue placeholder="All statuses" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All statuses</SelectItem>
										{PRODUCT_STATUSES.map((status) => (
											<SelectItem key={status} value={status}>
												{status}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</DropdownMenuContent>
					</DropdownMenu>
					<button
						onClick={() => navigate('create')}
						className="flex items-center gap-1.5 rounded-[10px] bg-ink px-4 py-2 text-[13px] font-bold text-paper hover:opacity-90"
					>
						<Plus className="h-3.5 w-3.5" />
						Add Product
					</button>
				</div>
			</div>

			<div className="overflow-hidden rounded-2xl border border-line bg-paper">
				<div
					className="grid gap-3 border-b border-line bg-sunk px-[18px] py-3 text-[11px] font-extrabold tracking-wide text-ink-faint"
					style={{gridTemplateColumns: ROW_GRID}}
				>
					<div>IMG</div>
					<div>NAME</div>
					<div>CATEGORY</div>
					<div>QUANTITY</div>
					<div>STATUS</div>
					<div>CREATED</div>
					<div></div>
				</div>

				{rows.map((row) => {
					const product = row.original as Product;
					const quantity = getProductQuantity(product);
					const low = isLowStock(product);
					const categoryList = product.product_categories ?? [];
					const firstCategory = categoryList[0]?.category?.name;
					const extraCategoryCount = categoryList.length - 1;
					const statusStyle =
						STATUS_STYLES[product.status as string] ?? 'bg-sunk text-ink-soft';

					return (
						<div
							key={row.id}
							onClick={() => handleRowClick(row)}
							className="grid cursor-pointer items-center gap-3 border-b border-line-soft px-[18px] py-3 last:border-b-0 hover:bg-sunk"
							style={{gridTemplateColumns: ROW_GRID}}
						>
							<div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[10px] bg-sunk">
								{product.img_url ? (
									<img
										src={
											typeof product.img_url === 'string'
												? product.img_url
												: URL.createObjectURL(product.img_url)
										}
										alt={product.name}
										className="h-full w-full object-cover"
									/>
								) : (
									<ImageOff className="h-4 w-4 text-ink-faint" />
								)}
							</div>
							<div className="min-w-0">
								<div className="truncate text-[13.5px] font-bold text-ink">
									{product.name}
								</div>
								<div className="truncate text-[11.5px] font-medium text-ink-faint">
									#{product.product_id} · {product.sku || '—'}
								</div>
							</div>
							<div>
								{firstCategory ? (
									<span className="rounded-full bg-brand-accent-soft px-2.5 py-1 text-[11.5px] font-bold text-brand-accent">
										{firstCategory}
										{extraCategoryCount > 0 ? ` +${extraCategoryCount}` : ''}
									</span>
								) : (
									<span className="text-[12.5px] text-ink-faint">—</span>
								)}
							</div>
							<div className="flex items-center text-[13px] font-bold text-ink">
								{quantity}
								{low && (
									<span className="ml-2 rounded-full bg-danger-soft px-2 py-0.5 text-[10.5px] font-extrabold text-danger">
										LOW
									</span>
								)}
							</div>
							<div>
								<span
									className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${statusStyle}`}
								>
									<span className="h-1.5 w-1.5 rounded-full bg-current" />
									{product.status}
								</span>
							</div>
							<div className="text-[12.5px] font-semibold text-ink-faint">
								{dateParser(product.created_at ?? '', true)}
							</div>
							<div
								className="flex justify-end"
								onClick={(event) => event.stopPropagation()}
							>
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<button className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-faint hover:bg-sunk">
											<MoreVertical className="h-3.5 w-3.5" />
										</button>
									</DropdownMenuTrigger>
									<DropdownMenuContent
										align="end"
										className="w-[130px] border-line bg-paper p-1"
									>
										<DropdownMenuItem
											className="cursor-pointer text-ink-soft"
											onClick={() => handleEdit(product)}
										>
											Edit
										</DropdownMenuItem>
										<DropdownMenuItem
											className="cursor-pointer text-danger focus:text-danger"
											onClick={() => handleDelete(product)}
										>
											Delete
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</div>
						</div>
					);
				})}

				{rows.length === 0 && (
					<div className="px-5 py-10 text-center text-[13px] font-semibold text-ink-faint">
						No products match your search.
					</div>
				)}
			</div>

			<div className="flex flex-col items-center justify-end gap-2 space-x-2 sm:flex-row">
				<div className="flex w-full items-center justify-between">
					<div className="flex-1 text-sm text-ink-faint">
						{table.getFilteredSelectedRowModel().rows.length} of{' '}
						{table.getFilteredRowModel().rows.length} row(s) selected.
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
