import {useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {Expand, Minus, Plus, ShoppingCart, Trash2} from 'lucide-react';
import {toast} from 'sonner';
import {CreateSales} from '@/api/sales-api';
import {useSalesHook} from '@/components/hooks/use-sales-hook';
import useCustomer from '@/components/hooks/use-sales-customer';
import {Payment} from '@/components/validation/payment';
import {Button} from '@/components/ui/button';
import {getRoleBasePath} from '@/lib/util/utils';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';
import {CreatePaymentForm} from '../../../sales/create/payment-form';
import {CustomerChipSelector} from './customer-chip-selector';
import {
	ReceiptData,
	ReceiptModal,
} from '@/modules/sales/_components/dialogue/receipt-modal';

const SALE_PAYMENT_FORM_ID = 'sale-modal-payment-form';

export function SaleModal() {
	const navigate = useNavigate();
	const location = useLocation();
	const roleBasePath = getRoleBasePath(location.pathname);
	const {user} = useEmployeeRoleDetailsStore();
	const {salesHookData, updateQuantity, removeProduct, resetProducts} =
		useSalesHook();
	const {customer, setCustomer, resetCustomer} = useCustomer();

	const [open, setOpen] = useState<boolean>(false);
	const [loading, setLoading] = useState<boolean>(false);
	const [receiptOpen, setReceiptOpen] = useState<boolean>(false);
	const [receipt, setReceipt] = useState<ReceiptData | null>(null);
	const [pendingSalesId, setPendingSalesId] = useState<number | null>(null);

	const totalValue = salesHookData.reduce(
		(total, item) => total + (item.data.selling_price || 0) * item.quantity,
		0,
	);

	const handleOpenFullPage = () => {
		setOpen(false);
		navigate(`${roleBasePath}/system/sales/create`);
	};

	const processPayment = async (payment: Payment) => {
		if (!user?.employee.employee_id) {
			toast.error('User is null. Cannot proceed with creating sales.');
			return;
		}
		setLoading(true);
		const data = await CreateSales(
			salesHookData,
			customer,
			payment,
			user.employee.employee_id,
		);
		setLoading(false);
		if (!data?.sales_id) return;
		setReceipt({
			title: 'Sale Receipt',
			reference: String(data.sales_id),
			date: new Date().toLocaleString(),
			items: salesHookData.map((item) => ({
				name: item.data.name,
				quantity: item.quantity,
				unit_price: item.data.selling_price ?? 0,
				total_price: (item.data.selling_price ?? 0) * item.quantity,
			})),
			subtotal: totalValue,
			discount_amount: payment.discount_amount ?? 0,
			vat_amount: payment.vat_amount ?? 0,
			total: payment.amount,
			payment_method: payment.payment_method,
			paid_amount: payment.paid_amount,
			change_amount: payment.change_amount ?? 0,
			reference_number: payment.reference_number,
		});
		setPendingSalesId(data.sales_id);
		resetProducts();
		resetCustomer();
		setOpen(false);
		setReceiptOpen(true);
	};

	const handleCancel = () => {
		setOpen(false);
	};

	const handleReceiptOpenChange = (isOpen: boolean) => {
		setReceiptOpen(isOpen);
		if (!isOpen && pendingSalesId) {
			navigate(`${roleBasePath}/system/sales/list/view/${pendingSalesId}`);
			setPendingSalesId(null);
		}
	};

	return (
		<>
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogTrigger asChild>
					<Button
						className="flex flex-auto w-full bg-brand-accent text-paper hover:bg-brand-accent/90"
						disabled={salesHookData.length <= 0}
					>
						<ShoppingCart className="mr-2 h-4 w-4" />
						Quick Sale
					</Button>
				</DialogTrigger>
				<DialogContent className="sm:max-w-[640px] rounded-[18px] border-line bg-paper p-0 gap-0 overflow-hidden">
					<div className="flex items-center justify-between gap-2 px-6 py-5 border-b border-line-soft">
						<DialogTitle className="flex gap-2 items-center text-[17px] font-extrabold text-ink">
							<Button
								type="button"
								size={'xs'}
								variant={'outline'}
								className="border-line text-ink hover:bg-sunk"
								onClick={handleOpenFullPage}
							>
								<Expand className="w-3 h-3" />
							</Button>
							New Sale
						</DialogTitle>
					</div>
					<DialogDescription className="px-6 pt-3 text-xs text-ink-faint">
						Quick sale: review the selected products, set quantity, and complete
						payment.
					</DialogDescription>
					<div className="flex flex-col gap-[18px] px-6 py-[22px] max-h-[70vh] overflow-y-auto">
						<div>
							<p className="mb-2 text-xs font-bold text-ink-soft">Customer</p>
							<CustomerChipSelector
								value={customer}
								onChange={(c) => (c ? setCustomer(c) : resetCustomer())}
								disabled={loading}
							/>
						</div>
						<div>
							<p className="mb-2 text-xs font-bold text-ink-soft">Items</p>
							<div className="rounded-xl border border-line overflow-hidden">
								{salesHookData.length === 0 ? (
									<p className="p-3 text-sm text-ink-faint">
										No products selected
									</p>
								) : (
									salesHookData.map((item, index) => (
										<div
											key={item.data.product_id}
											className="flex items-center gap-3 border-b border-line-soft px-3.5 py-3 last:border-b-0"
										>
											<div className="min-w-0 flex-1">
												<p className="text-[13px] font-bold text-ink">
													{item.data.name}
												</p>
												<p className="text-[11.5px] font-semibold text-ink-faint">
													₱{item.data.selling_price} each
												</p>
											</div>
											{!item.is_serialize ? (
												<div className="flex items-center gap-2.5">
													<button
														type="button"
														disabled={loading || item.quantity <= 1}
														onClick={() =>
															updateQuantity(index, item.quantity - 1)
														}
														className="flex h-6 w-6 items-center justify-center rounded-[7px] border border-line font-extrabold text-ink-soft disabled:opacity-40"
													>
														<Minus className="h-3 w-3" />
													</button>
													<span className="w-4 text-center text-[13px] font-extrabold text-ink">
														{item.quantity}
													</span>
													<button
														type="button"
														disabled={loading}
														onClick={() =>
															updateQuantity(index, item.quantity + 1)
														}
														className="flex h-6 w-6 items-center justify-center rounded-[7px] border border-line font-extrabold text-ink-soft"
													>
														<Plus className="h-3 w-3" />
													</button>
												</div>
											) : (
												<span className="text-[13px] font-bold text-ink">
													x{item.quantity}
												</span>
											)}
											<span className="w-20 text-right text-[13.5px] font-extrabold text-ink">
												₱
												{(
													(item.data.selling_price || 0) * item.quantity
												).toFixed(2)}
											</span>
											<Button
												type="button"
												size="icon"
												variant="ghost"
												disabled={loading}
												onClick={() => removeProduct(item.data.product_id!)}
												className="text-ink-faint hover:text-danger"
											>
												<Trash2 className="w-4 h-4" />
											</Button>
										</div>
									))
								)}
							</div>
						</div>
						<CreatePaymentForm
							loading={loading}
							process={processPayment}
							totalValue={totalValue}
							variant="compact"
							formId={SALE_PAYMENT_FORM_ID}
						/>
					</div>
					<div className="flex justify-end gap-2.5 px-6 py-4 border-t border-line-soft">
						<Button
							type="button"
							variant="outline"
							className="rounded-[10px] border-line text-ink-soft hover:bg-sunk"
							disabled={loading}
							onClick={handleCancel}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							form={SALE_PAYMENT_FORM_ID}
							disabled={loading || salesHookData.length <= 0}
							className="rounded-[10px] bg-ink text-paper hover:bg-ink/90"
						>
							Complete Sale
						</Button>
					</div>
				</DialogContent>
			</Dialog>
			<ReceiptModal
				open={receiptOpen}
				onOpenChange={handleReceiptOpenChange}
				receipt={receipt}
			/>
		</>
	);
}
