import {ColumnDef} from '@tanstack/react-table';
import {Product} from '../../../components/validation/product';

// Registers the filterable columns for the products table's headless
// tanstack-table instance (search/sort/pagination state). Row rendering for
// the list itself is done directly in product-table.tsx to match the
// design's custom grid-row layout instead of a generic column-driven table.
export const columns: ColumnDef<Product>[] = [
	{
		accessorKey: 'name',
		header: 'Name',
	},
];
