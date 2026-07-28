import {SalesInfoCard} from './card/sales-info-card';
import {useEffect, useState} from 'react';
import {ApiRequest, request} from '@/api/axios';
import {useParams} from 'react-router-dom';
import {Sales} from '@/components/validation/sales';
import {toast} from 'sonner';
import {SalesTableList} from './sales-item-table';

export function SalesTab() {
	const [sales, setSales] = useState<Sales | null>(null);
	const {id} = useParams();
	useEffect(() => {
		const fetchProducts = async () => {
			try {
				const response = await request<ApiRequest<Sales>>(
					'GET',
					`/api/v1/sms/sales/${id}`,
				);
				if (!Array.isArray(response.data)) {
					setSales(response.data);
				} else {
					setSales(response.data[0]);
				}
			} catch (error) {
				toast.error(
					`Error fetching sales data: ${error instanceof Error ? error.message : String(error)}`,
				);
			}
		};
		fetchProducts();
	}, [id]);
	return (
		<div className="flex max-w-none w-full flex-col gap-[18px]">
			<div>
				<div className="text-[20px] font-extrabold tracking-tight text-ink">
					Sales Details
				</div>
				<div className="mt-0.5 text-[13px] font-medium text-ink-faint">
					Overall data for sales and sold items
				</div>
			</div>
			<div className="grid flex-1 items-start gap-[18px] lg:grid-cols-3">
				<div className="flex flex-col gap-4">
					{sales ? (
						<SalesInfoCard data={sales} />
					) : (
						<div className="rounded-2xl border border-line bg-paper p-6 text-[13px] font-semibold text-ink-faint">
							Loading…
						</div>
					)}
				</div>
				<div className="grid items-start auto-rows-max gap-[18px] lg:col-span-2">
					<SalesTableList salesItems={sales?.salesItems ?? []} />
				</div>
			</div>
		</div>
	);
}
