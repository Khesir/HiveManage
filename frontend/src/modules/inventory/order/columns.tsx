import {ColumnDef} from '@tanstack/react-table';
import {Order} from '../../../components/validation/order';
import {dateParser} from '@/lib/util/utils';

const orderStatusStyles: Record<string, string> = {
	Draft: 'bg-sunk text-ink-soft',
	Pending: 'bg-warning-soft text-warning',
	Approved: 'bg-brand-accent-soft text-brand-accent',
	'Partially Delivered': 'bg-warning-soft text-warning',
	Delivered: 'bg-success-soft text-success',
	Stocked: 'bg-success-soft text-success',
	Cancelled: 'bg-danger-soft text-danger',
};

// Cycled by name so each supplier gets a stable, distinct avatar tint.
const avatarTints = [
	'bg-brand-accent-soft text-brand-accent',
	'bg-success-soft text-success',
	'bg-warning-soft text-warning',
	'bg-danger-soft text-danger',
];

function initials(name: string): string {
	return name
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join('');
}

function avatarTint(name: string): string {
	const hash = name
		.split('')
		.reduce((sum, char) => sum + char.charCodeAt(0), 0);
	return avatarTints[hash % avatarTints.length];
}

export const columns: ColumnDef<Order>[] = [
	{
		id: 'supplier',
		header: 'Supplier',
		cell: ({row}) => {
			const name = row.original.supplier?.name ?? '';
			return (
				<div className="flex items-center gap-2.5">
					<div
						className={`flex h-[30px] w-[30px] flex-shrink-0 items-center justify-center rounded-[9px] text-[11px] font-extrabold ${avatarTint(name)}`}
					>
						{initials(name)}
					</div>
					<span className="text-[13.5px] font-bold text-ink">{name}</span>
				</div>
			);
		},
	},
	{
		id: 'order_status',
		header: 'Status',
		cell: ({row}) => {
			const status = row.original.order_status ?? 'N/A';
			return (
				<span
					className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
						orderStatusStyles[status] ?? 'bg-sunk text-ink-soft'
					}`}
				>
					<span className="h-1.5 w-1.5 rounded-full bg-current" />
					{status}
				</span>
			);
		},
	},
	{
		id: 'quantity',
		header: 'Products',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{row.original.order_products?.length ?? 0} products
			</span>
		),
	},
	{
		id: 'qty',
		header: 'Qty',
		cell: ({row}) => {
			return (
				<span className="text-[13.5px] font-bold text-ink">
					{row.original.order_products?.length === 0
						? 'No item'
						: `${row.original.order_products?.reduce((sum, product) => sum + (product.total_quantity || 0), 0)}`}
				</span>
			);
		},
	},
	{
		accessorKey: 'expected_arrival',
		header: 'Expected Arrival',
		cell: ({row}) => (
			<span className="text-[12.5px] font-semibold text-ink-soft">
				{dateParser(row?.original?.expected_arrival ?? '')}
			</span>
		),
	},
	{
		accessorKey: 'created_at',
		header: 'Created',
		cell: ({row}) => (
			<span className="text-[12.5px] font-semibold text-ink-faint">
				{dateParser(row?.original?.created_at ?? '', true)}
			</span>
		),
	},
];
