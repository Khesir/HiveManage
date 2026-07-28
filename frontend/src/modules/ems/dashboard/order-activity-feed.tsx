import {useEffect, useState} from 'react';
import {PaginationResponse, request} from '@/api/axios';
import {OrderLogs} from '@/components/interface/logs';
import {dateParser} from '@/lib/util/utils';
import {ActivityFeedCard} from './activity-feed-card';

const RECENT_ENTRIES_LIMIT = 4;

// Sourced from the existing order audit trail (/ims/orderlogs, OTL.service.ts),
// consumed read-only. Admin-only per backend RBAC (ims/inventory.route.ts).
export function OrderActivityFeed() {
	const [logs, setLogs] = useState<OrderLogs[]>([]);

	useEffect(() => {
		const fetchLogs = async () => {
			try {
				const res = await request<PaginationResponse<OrderLogs>>(
					'GET',
					`/api/v1/ims/orderlogs?limit=${RECENT_ENTRIES_LIMIT}&offset=0`,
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
			title="Order Activity"
			emptyLabel="No recent order activity."
			items={logs.map((log) => ({
				key: log.order_log_id,
				title: `${log.action_type ?? 'Updated'} — Order #${log.order_id}`,
				detail: log.performed_by
					? `${log.performed_by.firstname} ${log.performed_by.lastname}`
					: 'Unknown',
				time: dateParser(log.created_at, true),
			}))}
		/>
	);
}
