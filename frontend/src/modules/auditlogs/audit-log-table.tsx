import {
	ColumnDef,
	flexRender,
	getCoreRowModel,
	useReactTable,
} from '@tanstack/react-table';
import {ScrollArea, ScrollBar} from '@/components/ui/scroll-area';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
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

const PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];

interface AuditLogTableProps<TData> {
	columns: ColumnDef<TData, unknown>[];
	data: TData[];
	pageIndex: number;
	pageSize: number;
	pageCount: number;
	loading: boolean;
	onPageIndexChange: (pageIndex: number) => void;
	onPageSizeChange: (pageSize: number) => void;
}

export function AuditLogTable<TData>({
	columns,
	data,
	pageIndex,
	pageSize,
	pageCount,
	loading,
	onPageIndexChange,
	onPageSizeChange,
}: AuditLogTableProps<TData>) {
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
	});

	const canPreviousPage = pageIndex > 0;
	const canNextPage = pageIndex + 1 < pageCount;

	return (
		<>
			<ScrollArea className="h-[calc(81vh-220px)] rounded-2xl border border-line bg-paper">
				<Table className="relative">
					<TableHeader>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow
								key={headerGroup.id}
								className="border-line hover:bg-transparent"
							>
								{headerGroup.headers.map((header) => (
									<TableHead
										key={header.id}
										className="bg-sunk text-[11px] font-extrabold uppercase tracking-wide text-ink-faint"
									>
										{header.isPlaceholder
											? null
											: flexRender(
													header.column.columnDef.header,
													header.getContext(),
												)}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{!loading && table.getRowModel().rows?.length ? (
							table.getRowModel().rows.map((row) => (
								<TableRow
									key={row.id}
									className="border-line-soft hover:bg-sunk"
								>
									{row.getVisibleCells().map((cell) => (
										<TableCell key={cell.id} className="text-ink">
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell
									colSpan={columns.length}
									className="h-24 text-center text-ink-faint"
								>
									{loading ? 'Loading...' : 'No results.'}
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
				<ScrollBar orientation="horizontal" />
			</ScrollArea>
			<div className="flex flex-col items-center justify-end gap-2 space-x-2 py-4 sm:flex-row">
				<div className="flex w-full items-center justify-end gap-4">
					<div className="flex items-center space-x-2">
						<p className="whitespace-nowrap text-sm font-medium text-ink-soft">
							Rows per page
						</p>
						<Select
							value={`${pageSize}`}
							onValueChange={(value) => onPageSizeChange(Number(value))}
						>
							<SelectTrigger className="h-8 w-[70px]">
								<SelectValue placeholder={pageSize} />
							</SelectTrigger>
							<SelectContent side="top">
								{PAGE_SIZE_OPTIONS.map((option) => (
									<SelectItem key={option} value={`${option}`}>
										{option}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="flex w-[100px] items-center justify-center text-sm font-medium text-ink-soft">
						Page {pageCount === 0 ? 0 : pageIndex + 1} of {pageCount}
					</div>
					<div className="flex items-center space-x-2">
						<Button
							aria-label="Go to first page"
							variant="outline"
							className="hidden h-8 w-8 p-0 lg:flex border-line hover:bg-sunk"
							onClick={() => onPageIndexChange(0)}
							disabled={!canPreviousPage}
						>
							<DoubleArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to previous page"
							variant="outline"
							className="h-8 w-8 p-0 border-line hover:bg-sunk"
							onClick={() => onPageIndexChange(pageIndex - 1)}
							disabled={!canPreviousPage}
						>
							<ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to next page"
							variant="outline"
							className="h-8 w-8 p-0 border-line hover:bg-sunk"
							onClick={() => onPageIndexChange(pageIndex + 1)}
							disabled={!canNextPage}
						>
							<ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
						<Button
							aria-label="Go to last page"
							variant="outline"
							className="hidden h-8 w-8 p-0 lg:flex border-line hover:bg-sunk"
							onClick={() => onPageIndexChange(pageCount - 1)}
							disabled={!canNextPage}
						>
							<DoubleArrowRightIcon className="h-4 w-4" aria-hidden="true" />
						</Button>
					</div>
				</div>
			</div>
		</>
	);
}
