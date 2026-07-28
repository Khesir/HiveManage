import {useSearchParams} from 'react-router-dom';
import PaymentList from '../payment/payment-list';

export default function PaymentListSection() {
	const [searchParams] = useSearchParams();

	return (
		<div className="flex flex-col sm:gap-4">
			<div className="flex-1 p-4 sm:px-6">
				<PaymentList searchParams={searchParams} />
			</div>
		</div>
	);
}
