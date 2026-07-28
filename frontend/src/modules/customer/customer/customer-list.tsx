import {useState, useEffect} from 'react';
import {columns} from './columns';
import {PaginationResponse, request} from '@/api/axios';
import {CustomerTable} from './customer-table';
import {Customer} from '@/components/validation/customer';

export type paramsProps = {
	searchParams: URLSearchParams;
};

export default function CustomerList({searchParams}: paramsProps) {
	const [customer, setCustomer] = useState<Customer[]>([]);
	const [pageCount, setPageCount] = useState<number>(0);

	const page = Number(searchParams.get('page')) || 1;
	const pageLimit = Number(searchParams.get('limit')) || 10;
	const status = searchParams.get('status') || null;
	const sort = searchParams.get('sort') || null;
	const fullname = searchParams.get('fullname') || undefined;
	const offset = (page - 1) * pageLimit;

	useEffect(() => {
		const fetchEmployees = async () => {
			const res = await request<PaginationResponse<Customer>>(
				'GET',
				`/api/v1/cms/customer?limit=${pageLimit}&offset=${offset}` +
					(status ? `&status=${status}` : '') +
					(sort ? `&sort=${sort}` : '') +
					(fullname ? `&fullname=${fullname}` : ''),
			);
			setCustomer(res.data);
			setPageCount(Math.ceil(res.total_data / pageLimit));
		};

		fetchEmployees();
	}, [offset, pageLimit, sort, status, fullname]);

	return (
		<CustomerTable
			searchKey="fullname"
			columns={columns} // Define your `columns` somewhere in the component or import them
			data={customer}
			pageCount={pageCount}
		/>
	);
}
