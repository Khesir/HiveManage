import {useSalesHook} from '@/components/hooks/use-sales-hook';
import {Trash2} from 'lucide-react';
import {SaleModal} from './_components/dialogue/sale-modal';

const VAT_RATE = 0.12;

export function SelectedSaleItems() {
	const {salesHookData, updateQuantity, removeProduct} = useSalesHook();

	const subtotal = salesHookData.reduce(
		(total, item) => total + (item.data.selling_price || 0) * item.quantity,
		0,
	);
	const vat = subtotal * VAT_RATE;
	const total = subtotal + vat;

	return (
		<div className="bg-paper border border-line rounded-2xl overflow-hidden sticky top-0 min-w-[280px] flex flex-col">
			<div className="px-5 py-4 border-b border-line-soft flex items-center justify-between">
				<span className="text-[14.5px] font-extrabold text-ink">
					Current Cart
				</span>
				<span className="text-[11.5px] font-bold bg-brand-accent-soft text-brand-accent px-2.5 py-0.5 rounded-full">
					{salesHookData.length} items
				</span>
			</div>

			<div className="flex flex-col max-h-[340px] overflow-y-auto">
				{salesHookData.length === 0 ? (
					<p className="text-center text-[13px] text-ink-faint py-10">
						Select an item
					</p>
				) : (
					salesHookData.map((item, index) => {
						const lineTotal = (item.data.selling_price || 0) * item.quantity;
						return (
							<div
								key={item.data.product_id}
								className="flex items-center gap-2.5 px-5 py-3 border-b border-line-soft"
							>
								<div className="flex-1 min-w-0 text-[13px] font-bold text-ink truncate">
									{item.data.name}
								</div>
								{!item.is_serialize ? (
									<>
										<button
											type="button"
											aria-label="Decrease quantity"
											onClick={() => updateQuantity(index, item.quantity - 1)}
											className="w-[22px] h-[22px] rounded-md border border-line flex items-center justify-center font-extrabold text-ink-soft text-xs"
										>
											−
										</button>
										<span className="text-[12.5px] font-extrabold w-3.5 text-center text-ink">
											{item.quantity}
										</span>
										<button
											type="button"
											aria-label="Increase quantity"
											onClick={() => updateQuantity(index, item.quantity + 1)}
											className="w-[22px] h-[22px] rounded-md border border-line flex items-center justify-center font-extrabold text-ink-soft text-xs"
										>
											+
										</button>
									</>
								) : (
									<span className="text-[12.5px] font-extrabold text-ink-soft">
										x{item.quantity}
									</span>
								)}
								<div className="text-[12.5px] font-extrabold w-[70px] text-right text-ink">
									₱{lineTotal.toFixed(2)}
								</div>
								<button
									type="button"
									aria-label="Remove item"
									onClick={() => removeProduct(item.data.product_id!)}
									className="text-ink-faint hover:text-danger"
								>
									<Trash2 className="w-3.5 h-3.5" />
								</button>
							</div>
						);
					})
				)}
			</div>

			<div className="px-5 py-4 flex flex-col gap-2 bg-sunk mt-auto">
				<div className="flex justify-between text-[12.5px] text-ink-soft font-semibold">
					<span>Subtotal</span>
					<span>₱{subtotal.toFixed(2)}</span>
				</div>
				<div className="flex justify-between text-[12.5px] text-ink-soft font-semibold">
					<span>VAT (12%)</span>
					<span>₱{vat.toFixed(2)}</span>
				</div>
				<div className="flex justify-between text-base font-extrabold pt-2 border-t border-line text-ink">
					<span>Total</span>
					<span>₱{total.toFixed(2)}</span>
				</div>
				<div className="mt-2">
					<SaleModal />
				</div>
			</div>
		</div>
	);
}
