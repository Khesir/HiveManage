import {ColumnDef} from '@tanstack/react-table';
import {dateParser} from '@/lib/util/utils';
import {EmployeeRolesWithDetails} from '../_components/validation/employeeRoles';
import {EmployeeEditDialog} from './view/dialouge/employee-edit-dialog';

const statusDotStyles: Record<string, string> = {
	Online: 'bg-success-soft text-success',
	Offline: 'bg-sunk text-ink-soft',
};

// Cycled by name so each employee gets a stable, distinct avatar tint.
const avatarTints = [
	'bg-brand-accent-soft text-brand-accent',
	'bg-success-soft text-success',
	'bg-warning-soft text-warning',
	'bg-danger-soft text-danger',
];

function fullName(row: EmployeeRolesWithDetails): string {
	const {firstname, middlename, lastname} = row.employee;
	return `${firstname} ${middlename ? middlename + ' ' : ''}${lastname}`;
}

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

// Columns are built via a factory (instead of a static array) so the Action
// column's Edit button can call back into the caller's list state after a
// save, without the table needing to know about the employeeRoles API.
export function getColumns(
	onEmployeeUpdated: (updated: EmployeeRolesWithDetails) => void,
): ColumnDef<EmployeeRolesWithDetails>[] {
	return [
		...columns,
		{
			id: 'actions',
			header: '',
			cell: ({row}) => (
				<div onClick={(event) => event.stopPropagation()}>
					<EmployeeEditDialog
						employeeRole={row.original}
						onUpdated={onEmployeeUpdated}
					/>
				</div>
			),
		},
	];
}

export const columns: ColumnDef<EmployeeRolesWithDetails>[] = [
	{
		// Custom accessor to combine first_name, middle_name, last_name
		id: 'fullname',
		header: 'Name',
		accessorFn: (row) => fullName(row),
		cell: ({row}) => {
			const name = fullName(row.original);
			return (
				<div className="flex items-center gap-2.5">
					<div
						className={`flex h-[30px] w-[30px] flex-shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${avatarTint(name)}`}
					>
						{initials(name)}
					</div>
					<span className="text-[13.5px] font-bold text-ink">{name}</span>
				</div>
			);
		},
		filterFn: 'includesString',
	},
	{
		accessorKey: 'status',
		header: 'Status',
		cell: ({row}) => {
			const status = row.original.status;
			return (
				<span
					className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
						statusDotStyles[status] ?? 'bg-sunk text-ink-soft'
					}`}
				>
					<span className="h-1.5 w-1.5 rounded-full bg-current" />
					{status}
				</span>
			);
		},
	},
	{
		accessorKey: 'employee.position.name',
		header: 'Position',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{row.original.employee.position?.name}
			</span>
		),
	},
	{
		accessorKey: 'role.name',
		header: 'Role',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{row.original.role?.name}
			</span>
		),
	},
	{
		accessorKey: 'created_at',
		header: 'Joined',
		cell: ({row}) => (
			<span className="text-[12.5px] font-semibold text-ink-faint">
				{dateParser(row?.original?.created_at ?? '')}
			</span>
		),
	},
];
