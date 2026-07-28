import {ColumnDef} from '@tanstack/react-table';
import {Supplier} from '../../../components/validation/supplier';
import {dateParser} from '@/lib/util/utils';

const AVATAR_TINTS = [
	'bg-brand-accent-soft text-brand-accent',
	'bg-success-soft text-success',
	'bg-warning-soft text-warning',
	'bg-danger-soft text-danger',
];

const getAvatarTint = (id?: number) =>
	AVATAR_TINTS[(id ?? 0) % AVATAR_TINTS.length];

const titleCase = (text: string) =>
	text
		.toLowerCase()
		.split(' ')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');

export const columns: ColumnDef<Supplier>[] = [
	{
		accessorKey: 'name',
		header: 'Name',
		cell: ({row}) => (
			<div className="flex items-center gap-2.5">
				<div
					className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] text-[11px] font-extrabold ${getAvatarTint(row.original.supplier_id)}`}
				>
					{row.original.name?.charAt(0).toUpperCase()}
				</div>
				<span className="text-[13.5px] font-bold text-ink">
					{row.original.name}
				</span>
			</div>
		),
	},
	{
		accessorKey: 'relationship',
		header: 'Relationship',
		cell: ({row}) => (
			<span className="inline-flex items-center rounded-full bg-brand-accent-soft px-2.5 py-1 text-[11.5px] font-bold text-brand-accent">
				{titleCase(row.original.relationship)}
			</span>
		),
	},
	{
		accessorKey: 'remarks',
		header: 'Remarks',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{row.original.remarks}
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
