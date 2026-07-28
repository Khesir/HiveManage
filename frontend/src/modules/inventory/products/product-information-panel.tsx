import {useNavigate} from 'react-router-dom';
import {useEffect, useState} from 'react';
import {ImageOff} from 'lucide-react';
import clsx from 'clsx';
import useProducts from '../_components/hooks/use-products';
import useEventTrigger from '../_components/hooks/use-event-trigger';
import {AvatarCircles} from '@/components/ui/avatarcircles';
import {dateParser} from '@/lib/util/utils';
import {PaginationResponse, request} from '@/api/axios';
import {Order} from '@/components/validation/order';
import {OrderProduct} from '@/components/validation/order-product';
import {CreatePODialogue} from './_components/dialogue/create-po-dialogue';

const STATUS_STYLES: Record<string, string> = {
	Available: 'bg-success-soft text-success',
	Unavailable: 'bg-danger-soft text-danger',
	Discontinued: 'bg-warning-soft text-warning',
};

// Design's "Stock records" buckets (Sale/Sold/Ordered/Service/Rent, design
// ref: docs/design/HiveManage-Redesign.dc.html lines 540-547) are reconciled here
// against the real `product` row (drizzle/schema/ims/schema/product/product.schema.ts):
// Sale/Sold/Service/Rent map 1:1 to sale_quantity/sold_quantity/service_quantity/
// rent_quantity. There is no per-product "ordered" column, and the design has
// no "Damage" bucket either, so Damage is intentionally left out (matches the
// design) and "Ordered quantity" is derived the same way the pre-existing
// list-page companion card (former product-profile.tsx) already did: the sum
// of `total_quantity` across this product's order-products currently
// "Awaiting Arrival" (i.e. ordered but not yet received into stock).
export function ProductInformationPanel() {
	const navigate = useNavigate();
	const {data} = useProducts();
	const [draftOrders, setDraftOrders] = useState<Order[]>([]);
	const [awaitingArrival, setAwaitingArrival] = useState<OrderProduct[]>([]);
	const {isTriggered} = useEventTrigger();

	useEffect(() => {
		if (!data?.product_id) return;

		const fetchPanelData = async () => {
			const [orderData, orderProductData] = await Promise.all([
				request<PaginationResponse<Order>>(
					'GET',
					`/api/v1/ims/order/product?product_id=${data.product_id}&status=Draft&no_pagination=true`,
				),
				request<PaginationResponse<OrderProduct>>(
					'GET',
					`/api/v1/ims/order-product?product=${data.product_id}&status=Awaiting Arrival`,
				),
			]);
			setDraftOrders(orderData.data ?? []);
			setAwaitingArrival(
				(orderProductData.data ?? []).filter(
					(row) => row.product_id === Number(data.product_id),
				),
			);
		};
		fetchPanelData();
	}, [data?.product_id, isTriggered]);

	if (!data) {
		return (
			<div className="flex h-full items-center justify-center rounded-2xl border border-line bg-paper p-8 text-[13px] font-semibold text-ink-faint">
				Select a product to see its information.
			</div>
		);
	}

	const suppliers = (data.product_suppliers ?? []).map((row) => ({
		name: row.supplier?.name ?? '',
		link:
			typeof row.supplier?.profile_link === 'string'
				? row.supplier.profile_link
				: '',
	}));
	const extraSupplierCount = suppliers.length > 5 ? suppliers.length - 5 : 0;

	const categoryList = data.product_categories ?? [];
	const firstCategory = categoryList[0]?.category?.name;
	const extraCategoryCount = categoryList.length - 1;

	const orderedQuantity = awaitingArrival.reduce(
		(sum, row) => sum + (row.total_quantity || 0),
		0,
	);

	const statusStyle =
		STATUS_STYLES[data.status as string] ?? 'bg-sunk text-ink-soft';

	return (
		<div className="sticky top-0 overflow-hidden rounded-2xl border border-line bg-paper">
			<div className="relative h-[150px]">
				{data.img_url ? (
					<img
						src={
							typeof data.img_url === 'string'
								? data.img_url
								: URL.createObjectURL(data.img_url)
						}
						alt={data.name}
						className="h-full w-full object-cover"
					/>
				) : (
					<div className="flex h-full w-full items-center justify-center bg-sunk">
						<ImageOff className="h-6 w-6 text-ink-faint" />
					</div>
				)}
				<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 to-black/5" />
				<div className="pointer-events-none absolute bottom-3.5 left-4 text-white">
					<div className="text-[15px] font-extrabold">
						#{data.product_id} {data.name}
					</div>
					<div className="mt-0.5 text-[11.5px] font-semibold text-white/75">
						Last updated {dateParser(data.last_updated ?? '')}
					</div>
				</div>
				<button
					onClick={() => navigate(`view/${data.product_id}`)}
					className="absolute right-3.5 top-3.5 flex items-center gap-1.5 rounded-[9px] bg-white/15 px-3 py-1.5 text-[11.5px] font-bold text-white backdrop-blur"
				>
					<svg
						width="13"
						height="13"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
					>
						<path d="M14 3h7v7M21 3l-9 9M9 21H2v-7" />
					</svg>
					View More
				</button>
			</div>

			<div className="flex flex-col gap-4 p-5">
				<div className="flex items-center justify-between">
					<span className="text-[13.5px] font-extrabold text-ink">
						Information
					</span>
					<span
						className={clsx(
							'rounded-full px-2.5 py-1 text-[11.5px] font-bold',
							statusStyle,
						)}
					>
						{data.status}
					</span>
				</div>

				<div className="flex flex-col gap-2.5">
					<div className="flex items-center justify-between">
						<span className="text-[12.5px] font-semibold text-ink-faint">
							Selling price
						</span>
						<span className="text-[13px] font-bold text-ink">
							{data.selling_price ?? '—'}
						</span>
					</div>
					<div className="flex items-center justify-between">
						<span className="text-[12.5px] font-semibold text-ink-faint">
							Category
						</span>
						{firstCategory ? (
							<span className="rounded-full bg-brand-accent-soft px-2.5 py-1 text-[11.5px] font-bold text-brand-accent">
								{firstCategory}
								{extraCategoryCount > 0 ? ` +${extraCategoryCount}` : ''}
							</span>
						) : (
							<span className="text-[12.5px] text-ink-faint">—</span>
						)}
					</div>
					<div className="flex items-center justify-between">
						<span className="text-[12.5px] font-semibold text-ink-faint">
							Suppliers
						</span>
						{suppliers.length === 0 ? (
							<span className="text-[12.5px] text-ink-faint">No suppliers</span>
						) : (
							<AvatarCircles avatar={suppliers} numPeople={extraSupplierCount} />
						)}
					</div>
					<div className="flex items-center justify-between">
						<span className="text-[12.5px] font-semibold text-ink-faint">
							Re-order level
						</span>
						<span className="text-[13px] font-bold text-ink">
							{data.re_order_level ?? 0}
						</span>
					</div>
				</div>

				<div className="rounded-[9px] bg-sunk px-3 py-2.5 text-[11.5px] font-semibold text-ink-faint">
					{draftOrders.length} active purchase order
					{draftOrders.length === 1 ? '' : 's'} in draft
				</div>

				<CreatePODialogue
					id={data.product_id!}
					serialize={data.is_serialize!}
				/>

				<div className="h-px bg-line-soft" />

				<div>
					<div className="mb-2.5 flex items-center justify-between">
						<span className="text-[13.5px] font-extrabold text-ink">
							Stock records
						</span>
						<span className="text-[12.5px] font-bold text-ink">
							Total {data.total_quantity ?? 0}
						</span>
					</div>
					<div className="flex flex-col gap-2.5">
						<div className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Sale quantity
							</span>
							<span className="text-[13px] font-bold text-ink">
								{data.sale_quantity ?? 0}
							</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Sold quantity
							</span>
							<span className="text-[13px] font-bold text-ink">
								{data.sold_quantity ?? 0}
							</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Ordered quantity
							</span>
							<span className="text-[13px] font-bold text-ink">
								{orderedQuantity}
							</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Service quantity
							</span>
							<span className="text-[13px] font-bold text-ink">
								{data.service_quantity ?? 0}
							</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-[12.5px] font-semibold text-ink-faint">
								Rent quantity
							</span>
							<span className="text-[13px] font-bold text-ink">
								{data.rent_quantity ?? 0}
							</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
