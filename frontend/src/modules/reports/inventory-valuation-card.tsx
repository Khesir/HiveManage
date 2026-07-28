import {useEffect, useState} from 'react';
import {PaginationResponse, request} from '@/api/axios';

interface ProductRecord {
	total_quantity: number | null;
	selling_price: string | number | null;
}

export function InventoryValuationCard() {
	const [valuation, setValuation] = useState<number | null>(null);

	useEffect(() => {
		const fetchProducts = async () => {
			try {
				const res = await request<PaginationResponse<ProductRecord>>(
					'GET',
					'/api/v1/ims/product?no_pagination=true',
				);
				setValuation(
					res.data.reduce(
						(sum, p) =>
							sum + (p.total_quantity ?? 0) * Number(p.selling_price ?? 0),
						0,
					),
				);
			} catch {
				setValuation(null);
			}
		};
		fetchProducts();
	}, []);

	return (
		<div className="flex flex-col gap-1.5 rounded-2xl bg-ink p-[22px]">
			<div className="text-[12.5px] font-bold text-paper/60">
				Inventory Valuation
			</div>
			<div className="text-[26px] font-extrabold text-paper">
				{valuation === null ? '—' : `₱${valuation.toLocaleString()}`}
			</div>
			<div className="mt-1.5 text-[12px] font-semibold text-paper/50">
				Based on current stock × selling price
			</div>
		</div>
	);
}
