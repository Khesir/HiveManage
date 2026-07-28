import {useEffect, useState} from 'react';
import {PaginationResponse, request} from '@/api/axios';
import {ProductLogs} from '@/components/interface/logs';
import {dateParser} from '@/lib/util/utils';
import {ActivityFeedCard} from './activity-feed-card';

const RECENT_ENTRIES_LIMIT = 4;

// Sourced from the existing product audit trail (/logs/productlogs, PTL.service.ts),
// consumed read-only. Admin-only per backend RBAC (records/logs.route.ts).
export function ProductActivityFeed() {
	const [logs, setLogs] = useState<ProductLogs[]>([]);

	useEffect(() => {
		const fetchLogs = async () => {
			try {
				const res = await request<PaginationResponse<ProductLogs>>(
					'GET',
					`/api/v1/logs/productlogs?limit=${RECENT_ENTRIES_LIMIT}&offset=0`,
				);
				setLogs(res.data);
			} catch {
				setLogs([]);
			}
		};
		fetchLogs();
	}, []);

	return (
		<ActivityFeedCard
			title="Product Activity"
			emptyLabel="No recent product activity."
			items={logs.map((log) => ({
				key: log.product_log_id,
				title: `${log.action ?? 'Updated'} — Product #${log.product_id}${log.quantity ? ` (${log.quantity})` : ''}`,
				detail: log.performed_by
					? `${log.performed_by.firstname} ${log.performed_by.lastname}`
					: 'Unknown',
				time: dateParser(log.created_at, true),
			}))}
		/>
	);
}
