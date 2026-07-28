import {OrderList} from '../../order/order-list';
import {useEffect} from 'react';
import {useSearchParams} from 'react-router-dom';
import useOrderStore from '@/api/order-state';

export default function OrderSection() {
	const {fetchOrders} = useOrderStore();
	const [searchParams] = useSearchParams();
	useEffect(() => {
		fetchOrders(searchParams);
	}, []);
	return (
		<div className="flex flex-col p-4 sm:gap-4 sm:px-6">
			<OrderList searchParams={searchParams} product_id={undefined} />
		</div>
	);
}
