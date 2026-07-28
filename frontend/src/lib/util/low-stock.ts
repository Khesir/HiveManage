import {Product} from '@/components/validation/product';

// Per CONTEXT.md: "low stock" is always a live client-side comparison against
// the currently selected Location's quantity, never a stored/derived backend
// flag. `location_stock` is present when the product list was fetched scoped
// to a Location (issue 007 / ADR-0001); otherwise fall back to the legacy
// global `total_quantity` column.
export function getProductQuantity(product: Product): number {
	const stock = product.location_stock ?? product;
	return stock.total_quantity ?? 0;
}

export function isLowStock(product: Product): boolean {
	return getProductQuantity(product) <= (product.re_order_level ?? 0);
}
