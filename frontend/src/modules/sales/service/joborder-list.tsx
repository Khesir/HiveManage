import {useState, useEffect} from 'react';
import {PaginationResponse, request} from '@/api/axios';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {ColumnDef, Row} from '@tanstack/react-table';
import {Joborder} from '@/components/validation/joborder';
import {dateParser} from '@/lib/util/utils';
import {JoborderTable} from './joborder-table';
import {ArrowUpRight} from 'lucide-react';
import useEventTrigger from './_components/use-event-hook';

const ActionCell = (data: Joborder) => {
	const navigate = useNavigate();
	return (
		<button
			type="button"
			onClick={(e) => {
				e.stopPropagation();
				navigate(`${data.joborder_id}`);
			}}
			aria-label="View Joborder"
			className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-line text-ink-soft transition-colors hover:bg-sunk"
		>
			<ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
		</button>
	);
};

const joborderStatusStyles: Record<
	string,
	{tint: string; text: string; dot: string}
> = {
	'In Progress': {
		tint: 'bg-brand-accent-soft',
		text: 'text-brand-accent',
		dot: 'bg-brand-accent',
	},
	Pending: {tint: 'bg-warning-soft', text: 'text-warning', dot: 'bg-warning'},
	Completed: {tint: 'bg-success-soft', text: 'text-success', dot: 'bg-success'},
	'Turned Over': {tint: 'bg-sunk', text: 'text-ink-soft', dot: 'bg-ink-soft'},
	Cancelled: {tint: 'bg-danger-soft', text: 'text-danger', dot: 'bg-danger'},
};
const fallbackStatusStyle = {
	tint: 'bg-sunk',
	text: 'text-ink-soft',
	dot: 'bg-ink-soft',
};

const avatarPalette = [
	{tint: 'bg-brand-accent-soft', color: 'text-brand-accent'},
	{tint: 'bg-success-soft', color: 'text-success'},
	{tint: 'bg-warning-soft', color: 'text-warning'},
	{tint: 'bg-danger-soft', color: 'text-danger'},
];

const getJoborderType = (joborder: Joborder) => {
	const count = joborder.services?.length ?? 0;
	if (count === 0) return 'No Services';
	return count === 1 ? '1 Service' : `${count} Services`;
};

const getTotalCost = (joborder: Joborder) =>
	(joborder.services ?? []).reduce(
		(total, service) => total + (service.total_cost_price ?? 0),
		0,
	);

export const columns: ColumnDef<Joborder>[] = [
	{
		accessorKey: 'joborder_id',
		header: 'ID',
		cell: ({row}) => (
			<span className="text-[12.5px] font-bold text-ink-faint">
				#{row.original.joborder_uuid ?? row.original.joborder_id}
			</span>
		),
	},
	{
		header: 'Status',
		cell: ({row}) => {
			const status = row.original?.status ?? 'N/A';
			const style = joborderStatusStyles[status] ?? fallbackStatusStyle;
			return (
				<span
					className={`inline-flex items-center gap-[5px] rounded-full px-2.5 py-1 text-[11.5px] font-bold ${style.tint} ${style.text}`}
				>
					<span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
					{status}
				</span>
			);
		},
	},
	{
		header: 'Type',
		cell: ({row}) => (
			<span className="text-[13px] font-medium text-ink-soft">
				{getJoborderType(row.original)}
			</span>
		),
	},
	{
		header: 'Assigned',
		cell: ({row}) => {
			const assignedEmployees = row.original.assignedEmployees ?? [];
			if (assignedEmployees.length === 0) {
				return (
					<span className="text-[12.5px] font-semibold text-ink-faint">
						Unassigned
					</span>
				);
			}
			const first = assignedEmployees[0].employee;
			const name = `${first.firstname ?? ''} ${first.lastname ?? ''}`.trim();
			const initial = name ? name.charAt(0).toUpperCase() : '?';
			const palette =
				avatarPalette[name.length % avatarPalette.length] ?? avatarPalette[0];
			const extraCount = assignedEmployees.length - 1;
			return (
				<div className="flex items-center gap-2">
					<div
						className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${palette.tint} ${palette.color}`}
					>
						{initial}
					</div>
					<span className="text-[12.5px] font-semibold text-ink-soft">
						{name || 'Unnamed'}
						{extraCount > 0 ? ` +${extraCount}` : ''}
					</span>
				</div>
			);
		},
	},
	{
		header: 'Total Cost',
		cell: ({row}) => (
			<span className="text-[13.5px] font-extrabold text-ink">
				{getTotalCost(row.original).toLocaleString(undefined, {
					style: 'currency',
					currency: 'PHP',
				})}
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
	{
		header: '',
		cell: ({row}: {row: Row<Joborder>}) => <ActionCell {...row.original} />,
	},
];

export default function JoborderList() {
	const [searchParams] = useSearchParams();
	const [joborder, setjoborder] = useState<Joborder[]>([]);
	const [pageCount, setPageCount] = useState<number>(0);
	const {isTriggered} = useEventTrigger();

	const page = Number(searchParams.get('page')) || 1;
	const pageLimit = Number(searchParams.get('limit')) || 10;
	const joborderType = searchParams.get('joborderType') || null;
	const sort = searchParams.get('sort') || null;
	const offset = (page - 1) * pageLimit;

	useEffect(() => {
		const fetchJoborders = async () => {
			const res = await request<PaginationResponse<Joborder>>(
				'GET',
				`/api/v1/sms/joborder?limit=${pageLimit}&offset=${offset}` +
					(joborderType ? `&joborderType=${joborderType}` : '') +
					(sort ? `&sort=${sort}` : ''),
			);
			setjoborder(res.data);
			setPageCount(Math.ceil(res.total_data / pageLimit));
		};

		fetchJoborders();
	}, [offset, pageLimit, sort, joborderType, isTriggered]);
	return (
		<JoborderTable columns={columns} data={joborder} pageCount={pageCount} />
	);
}
