import {ColumnDef} from '@tanstack/react-table';
import {dateParser} from '@/lib/util/utils';
import {Payment} from '@/components/validation/payment';

const paymentMethodStyles: Record<string, string> = {
	Cash: 'bg-success-soft text-success',
	Card: 'bg-brand-accent-soft text-brand-accent',
	'Online Payment': 'bg-warning-soft text-warning',
};

export const columns: ColumnDef<Payment>[] = [
	{
		accessorKey: 'amount',
		header: 'Amount',
		cell: ({row}) => (
			<span className="text-[13.5px] font-extrabold text-ink">
				{row.original.amount}
			</span>
		),
	},
	{
		accessorKey: 'discount_amount',
		header: 'Discount',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{row.original.discount_amount ?? 0}
			</span>
		),
	},
	{
		accessorKey: 'vat_amount',
		header: 'VAT',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{row.original.vat_amount ?? 0}
			</span>
		),
	},
	{
		accessorKey: 'payment_method',
		header: 'Method',
		cell: ({row}) => {
			const method = row.original.payment_method;
			return (
				<span
					className={`inline-block rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
						paymentMethodStyles[method] ??
						'bg-brand-accent-soft text-brand-accent'
					}`}
				>
					{method}
				</span>
			);
		},
	},
	{
		accessorKey: 'payment_type',
		header: 'Type',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{row.original.payment_type}
			</span>
		),
	},
	{
		accessorKey: 'created_at',
		header: 'Created',
		cell: ({row}) => (
			<span className="text-[12.5px] font-semibold text-ink-faint">
				{dateParser(row?.original?.created_at ?? '')}
			</span>
		),
	},
];
