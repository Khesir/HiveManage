import {useEffect, useState} from 'react';
import {PaginationResponse, request} from '@/api/axios';

const SALES_RANGE = '7d';
const DAYS_IN_CHART = 7;
const DAY_LABEL_FORMAT: Intl.DateTimeFormatOptions = {weekday: 'short'};

interface SalesRecord {
	created_at: string | null;
	total_price: number | null;
}

interface SalesBar {
	label: string;
	heightPct: number;
}

function toDateKey(date: Date): string {
	return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function buildLastNDays(count: number): {key: string; label: string}[] {
	const days: {key: string; label: string}[] = [];
	for (let offset = count - 1; offset >= 0; offset--) {
		const date = new Date();
		date.setDate(date.getDate() - offset);
		days.push({
			key: toDateKey(date),
			label: date.toLocaleDateString(undefined, DAY_LABEL_FORMAT),
		});
	}
	return days;
}

export function SalesBarChart() {
	const [bars, setBars] = useState<SalesBar[]>([]);

	useEffect(() => {
		const fetchSales = async () => {
			try {
				const res = await request<PaginationResponse<SalesRecord>>(
					'GET',
					`/api/v1/sms/sales?status=Completed&range=${SALES_RANGE}&no_pagination=true`,
				);

				const days = buildLastNDays(DAYS_IN_CHART);
				const totalsByDay = new Map<string, number>(
					days.map((day) => [day.key, 0]),
				);

				res.data.forEach((sale) => {
					if (!sale.created_at) return;
					const key = toDateKey(new Date(sale.created_at));
					if (totalsByDay.has(key)) {
						totalsByDay.set(
							key,
							(totalsByDay.get(key) ?? 0) + (sale.total_price ?? 0),
						);
					}
				});

				const maxTotal = Math.max(...Array.from(totalsByDay.values()), 1);
				setBars(
					days.map((day) => ({
						label: day.label,
						heightPct: Math.round(
							((totalsByDay.get(day.key) ?? 0) / maxTotal) * 100,
						),
					})),
				);
			} catch {
				setBars([]);
			}
		};
		fetchSales();
	}, []);

	return (
		<div className="rounded-2xl border border-line bg-paper p-[22px]">
			<div className="mb-[18px] text-[13.5px] font-extrabold text-ink">
				Sales — Last 7 Days
			</div>
			<div className="flex h-[180px] items-end gap-3.5">
				{bars.map((bar, index) => (
					<div
						key={index}
						className="flex h-full flex-1 flex-col items-center justify-end gap-2"
					>
						<div
							className="w-full max-w-[34px] rounded-t-md bg-brand-accent"
							style={{height: `${bar.heightPct}%`}}
						/>
						<span className="text-[11px] font-bold text-ink-faint">
							{bar.label}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}
