import {ColumnDef} from '@tanstack/react-table';
import {dateParser} from '@/lib/util/utils';
import {UnifiedAuditLog} from '@/components/interface/logs';
import {ActorCell} from './actor-cell';
import {ActionCell, EntityCell, TimestampCell} from './shared-cells';

export const unifiedLogColumns: ColumnDef<UnifiedAuditLog, unknown>[] = [
	{
		header: 'Actor',
		cell: ({row}) => <ActorCell performedBy={row.original.performed_by} />,
	},
	{
		accessorKey: 'action',
		header: 'Action',
		cell: ({row}) => <ActionCell action={row.original.action} />,
	},
	{
		accessorKey: 'entity_label',
		header: 'Entity',
		cell: ({row}) => <EntityCell label={row.original.entity_label} />,
	},
	{
		accessorKey: 'created_at',
		header: 'Timestamp',
		cell: ({row}) => (
			<TimestampCell value={dateParser(row.original.created_at ?? '', true)} />
		),
	},
];
