import {Link, useSearchParams} from 'react-router-dom';
import {Plus} from 'lucide-react';
import {cn} from '@/lib/util/utils';
import {buttonVariants} from '@/components/ui/button';
import CustomerList from '../customer/customer-list';

export default function CustomerListView() {
	const [searchParams] = useSearchParams();

	return (
		<div className="flex w-full flex-col gap-[18px] p-4 sm:px-6">
			<div className="flex items-center justify-between">
				<div>
					<div className="text-xl font-extrabold tracking-tight text-ink">
						Customers
					</div>
					<div className="mt-0.5 text-[13px] font-medium text-ink-faint">
						Manage customer records and account standing
					</div>
				</div>
				<Link
					to="create"
					className={cn(
						buttonVariants({variant: 'default'}),
						'gap-1.5 rounded-[10px] bg-ink px-4 py-2 text-[13px] font-bold text-paper hover:bg-ink/90',
					)}
				>
					<Plus className="h-[15px] w-[15px]" />
					Add Customer
				</Link>
			</div>
			<CustomerList searchParams={searchParams} />
		</div>
	);
}
