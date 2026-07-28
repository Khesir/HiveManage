import {ColumnDef} from '@tanstack/react-table';
import {dateParser} from '@/lib/util/utils';
import {Customer} from '@/components/validation/customer';
import {Badge} from '@/components/ui/badge';

const standingBadgeStyles: Record<string, string> = {
	Active: 'bg-success-soft text-success border-transparent',
	VIP: 'bg-success-soft text-success border-transparent',
	Pending: 'bg-warning-soft text-warning border-transparent',
	Prospect: 'bg-warning-soft text-warning border-transparent',
	Inactive: 'bg-sunk text-ink-soft border-transparent',
	Suspended: 'bg-danger-soft text-danger border-transparent',
	Banned: 'bg-danger-soft text-danger border-transparent',
	Delinquent: 'bg-danger-soft text-danger border-transparent',
};

const avatarTintStyles: string[] = [
	'bg-brand-accent-soft text-brand-accent',
	'bg-success-soft text-success',
	'bg-warning-soft text-warning',
	'bg-danger-soft text-danger',
	'bg-sunk text-ink-soft',
];

function getAvatarTint(seed: string): string {
	const code = seed.charCodeAt(0) || 0;
	return avatarTintStyles[code % avatarTintStyles.length];
}

export const columns: ColumnDef<Customer>[] = [
	{
		// Custom accessor to combine first_name, middle_name, last_name
		id: 'fullname',
		header: 'Name',
		accessorFn: (row) =>
			`${row.firstname} ${row.middlename ? row.middlename + ' ' : ''}${row.lastname}`,
		cell: ({row}) => {
			const fullname = row.getValue<string>('fullname');
			const initial = (row.original.firstname?.[0] ?? '?').toUpperCase();
			return (
				<div className="flex items-center gap-2.5">
					<div
						className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${getAvatarTint(row.original.firstname ?? '')}`}
					>
						{initial}
					</div>
					<span className="text-[13.5px] font-bold text-ink">{fullname}</span>
				</div>
			);
		},
		filterFn: 'includesString',
	},
	{
		accessorKey: 'email',
		header: 'Email',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{row.original.email}
			</span>
		),
	},
	{
		accessorKey: 'standing',
		header: 'Standing',
		cell: ({row}) => (
			<Badge
				className={`text-[11.5px] font-bold ${
					standingBadgeStyles[row.original.standing ?? ''] ??
					'bg-sunk text-ink-soft border-transparent'
				}`}
			>
				{row.original.standing}
			</Badge>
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
