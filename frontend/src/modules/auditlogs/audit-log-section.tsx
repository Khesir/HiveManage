import {useLogFetch} from './hooks/use-log-fetch';
import {AuditLogTable} from './audit-log-table';
import {unifiedLogColumns} from './columns/unified-log-columns';
import {UnifiedAuditLog} from '@/components/interface/logs';

const UNIFIED_LOGS_ENDPOINT = '/api/v1/logs';

export function AuditLogSection() {
	const {
		data,
		pageIndex,
		setPageIndex,
		pageSize,
		setPageSize,
		pageCount,
		loading,
	} = useLogFetch<UnifiedAuditLog>(UNIFIED_LOGS_ENDPOINT);

	return (
		<div className="flex flex-col gap-[18px]">
			<div>
				<div className="text-xl font-extrabold tracking-tight text-ink">
					Audit Logs
				</div>
				<div className="text-[13px] text-ink-faint font-medium mt-0.5">
					Every account action, in order
				</div>
			</div>
			<AuditLogTable
				columns={unifiedLogColumns}
				data={data}
				pageIndex={pageIndex}
				pageSize={pageSize}
				pageCount={pageCount}
				loading={loading}
				onPageIndexChange={setPageIndex}
				onPageSizeChange={setPageSize}
			/>
		</div>
	);
}
