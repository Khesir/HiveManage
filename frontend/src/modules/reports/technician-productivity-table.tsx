import {useEffect, useState} from 'react';
import {request} from '@/api/axios';

interface TechnicianProductivity {
	employee_id: number;
	name: string;
	completed: number;
	avg_turnaround_hours: number;
}

interface TechnicianProductivityResponse {
	status: string;
	message: string;
	data: TechnicianProductivity[];
}

function formatAvgTurnaround(hours: number): string {
	return `${hours.toFixed(1)}h`;
}

export function TechnicianProductivityTable() {
	const [rows, setRows] = useState<TechnicianProductivity[]>([]);

	useEffect(() => {
		const fetchProductivity = async () => {
			try {
				const res = await request<TechnicianProductivityResponse>(
					'GET',
					'/api/v1/reports/technician-productivity',
				);
				setRows(res.data);
			} catch {
				setRows([]);
			}
		};
		fetchProductivity();
	}, []);

	return (
		<div className="overflow-hidden rounded-2xl border border-line bg-paper">
			<div className="border-b border-line-soft px-[22px] py-4 text-[13.5px] font-extrabold text-ink">
				Technician Productivity
			</div>
			<div className="grid grid-cols-[2fr_1fr_1fr] gap-3 border-b border-line bg-sunk px-[22px] py-3 text-[11px] font-extrabold tracking-[0.04em] text-ink-faint">
				<div>TECHNICIAN</div>
				<div>JOBS COMPLETED</div>
				<div>AVG. TURNAROUND</div>
			</div>
			{rows.map((row) => (
				<div
					key={row.employee_id}
					className="grid grid-cols-[2fr_1fr_1fr] items-center gap-3 border-b border-line-soft px-[22px] py-3.5"
				>
					<div className="text-[13.5px] font-bold text-ink">{row.name}</div>
					<div className="text-[13px] font-bold text-ink">{row.completed}</div>
					<div className="text-[13px] font-semibold text-ink-soft">
						{formatAvgTurnaround(row.avg_turnaround_hours)}
					</div>
				</div>
			))}
		</div>
	);
}
