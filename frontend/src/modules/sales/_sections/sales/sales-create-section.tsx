import {Separator} from '@/components/ui/separator';
import {Heading} from '@/components/ui/heading';
import {useSalesHook} from '@/components/hooks/use-sales-hook';
import {useState} from 'react';
import {Payment} from '@/components/validation/payment';
import {useLocation, useNavigate} from 'react-router-dom';
import {CreateSales} from '@/api/sales-api';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';
import {toast} from 'sonner';
import {SalesCustomerProfile} from '../../sales/create/customer-profile-form';
import {CreatePaymentForm} from '../../sales/create/payment-form';
import {SelectedSaleReviewItems} from '../../dashboard/selected-sale-review-items';
import {CustomerChipSelector} from '../../dashboard/_components/dialogue/customer-chip-selector';
import useCustomer from '@/components/hooks/use-sales-customer';
import {getRoleBasePath} from '@/lib/util/utils';

export function CreateSalesSection() {
	const [loading, setLoading] = useState<boolean>(false);
	const {salesHookData, resetProducts} = useSalesHook();
	const {customer, setCustomer, resetCustomer} = useCustomer();
	const navigate = useNavigate();
	const location = useLocation();
	const roleBasePath = getRoleBasePath(location.pathname);
	const {user} = useEmployeeRoleDetailsStore();
	const processData = async (payment: Payment) => {
		setLoading(true);
		if (!user) {
			toast.error('User is null. Cannot proceed with creating sales.');
			setLoading(false);
			return;
		}
		const data = await CreateSales(
			salesHookData,
			customer,
			payment,
			user.employee.employee_id,
		);
		navigate(`${roleBasePath}/system/sales/list/view/${data?.sales_id}`);
		resetCustomer();
		resetProducts();
		setLoading(false);
	};

	return (
		<div className="flex flex-col gap-4">
			<div className="grid flex-1 items-start gap-4 p-4 sm:px-6 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
				<div className="grid items-start auto-rows-max gap-4 gap md:gap-6 lg:col-span-2">
					<div className="flex flex-col gap-4">
						<Heading
							title={`Create Sales`}
							description="Review the items, optionally attach a customer, and take payment."
						/>
					</div>
					<Separator />
					<div className="flex flex-col gap-2">
						<p className="text-xs font-bold text-ink-soft">Customer</p>
						<CustomerChipSelector
							value={customer}
							onChange={(c) => (c ? setCustomer(c) : resetCustomer())}
							disabled={loading}
						/>
					</div>
					{customer && (
						<SalesCustomerProfile data={customer} onClick={resetCustomer} />
					)}
					<CreatePaymentForm
						loading={loading}
						process={processData}
						totalValue={salesHookData.reduce(
							(total, item) =>
								total + (item.data.selling_price || 0) * item.quantity,
							0,
						)}
					/>
				</div>
				<div className="flex flex-col gap-4">
					<div className="flex lg:hidden">
						<Separator />
					</div>
					{/* Cart */}
					<SelectedSaleReviewItems />
				</div>
			</div>
		</div>
	);
}
