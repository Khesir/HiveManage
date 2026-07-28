import {PaginationResponse, request} from '@/api/axios';
import {useEffect, useState} from 'react';
import {ProductWithDetailsTable} from './product-table';
import {columns} from './columns';
import {Category} from '../../../components/validation/category';
import {Product} from '../../../components/validation/product';
import {isLowStock} from '@/lib/util/low-stock';
import useSelectedLocationStore from '../locations/_components/use-selected-location';
import useEventTrigger from '../_components/hooks/use-event-trigger';

interface ProductWithDetails {
	searchParams: URLSearchParams;
}

export default function ProductWithDetailsList({
	searchParams,
}: ProductWithDetails) {
	const [pageCount, setPageCount] = useState<number>(0);
	const [products, setProducts] = useState<Product[]>([]);
	const [categories, setCategories] = useState<Category[]>([]);

	const page = Number(searchParams.get('page')) || 1;
	const pageLimit = Number(searchParams.get('limit')) || 10;
	const sort = searchParams.get('sort') || null;
	const offset = (page - 1) * pageLimit;

	const category_id = Number(searchParams.get('category_id')) || undefined;
	const product_name = searchParams.get('product_name') || undefined;
	const status = searchParams.get('status') || undefined;
	// Set by the low-stock banner's "View" link. Low stock is always a live
	// client-side comparison (per CONTEXT.md), so this pulls the full,
	// unpaginated result and filters/paginates on the client instead of
	// asking the backend for an "is low" flag it doesn't store.
	const lowStockOnly = searchParams.get('low_stock') === 'true';

	const selectedLocationId = useSelectedLocationStore(
		(state) => state.location?.location_id,
	);
	const {isTriggered} = useEventTrigger();

	useEffect(() => {
		const fetchProducts = async () => {
			const filterQuery =
				(sort ? `&sort=${sort}` : '') +
				(category_id ? `&category_id=${category_id}` : '') +
				(product_name ? `&product_name=${product_name}` : '') +
				(status ? `&status=${status}` : '') +
				(selectedLocationId ? `&location_id=${selectedLocationId}` : '');

			const [categoryResponse, productResponse] = await Promise.all([
				request<PaginationResponse<Category>>(
					'GET',
					`/api/v1/ims/category?no_pagination=true`,
				),
				request<PaginationResponse<Product>>(
					'GET',
					lowStockOnly
						? `/api/v1/ims/product?no_pagination=true${filterQuery}`
						: `/api/v1/ims/product?limit=${pageLimit}&offset=${offset}${filterQuery}`,
				),
			]);
			setCategories(categoryResponse.data);

			if (lowStockOnly) {
				const lowStockProducts = productResponse.data.filter(isLowStock);
				setProducts(lowStockProducts.slice(offset, offset + pageLimit));
				setPageCount(Math.ceil(lowStockProducts.length / pageLimit));
			} else {
				setProducts(productResponse.data);
				setPageCount(Math.ceil(productResponse.total_data / pageLimit));
			}
		};
		fetchProducts();
	}, [
		offset,
		pageLimit,
		sort,
		category_id,
		product_name,
		status,
		lowStockOnly,
		selectedLocationId,
		isTriggered,
	]);

	return (
		<ProductWithDetailsTable
			columns={columns}
			categories={categories}
			data={products}
			searchKey={'name'}
			pageCount={pageCount}
		/>
	);
}
