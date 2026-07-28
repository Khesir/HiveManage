import {useEffect, useState} from 'react';
import {Card, CardContent, CardHeader} from '@/components/ui/card';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import {ApiRequest, PaginationResponse, request} from '@/api/axios';
import {Location} from '@/components/validation/location';

interface ProductLocationStock {
	product_location_stock_id: number;
	product_id: number;
	location_id: number;
	total_quantity: number;
	sale_quantity: number;
	service_quantity: number;
	rent_quantity: number;
	damage_quantity: number;
	sold_quantity: number;
}

interface Props {
	product_id: string;
}

// Per issue 007 / ADR-0001: stock is authoritative per-Location, so the
// product detail view lists every Location's quantity buckets rather than a
// single global number.
export function StockByLocation({product_id}: Props) {
	const [locations, setLocations] = useState<Location[]>([]);
	const [stockRows, setStockRows] = useState<ProductLocationStock[]>([]);

	useEffect(() => {
		const fetchData = async () => {
			const [locationResponse, stockResponse] = await Promise.all([
				request<ApiRequest<Location>>(
					'GET',
					`/api/v1/ims/location?no_pagination=true`,
				),
				request<PaginationResponse<ProductLocationStock>>(
					'GET',
					`/api/v1/ims/product/${product_id}/productLocationStock`,
				),
			]);
			setLocations(
				Array.isArray(locationResponse.data)
					? locationResponse.data
					: [locationResponse.data],
			);
			setStockRows(stockResponse.data ?? []);
		};
		fetchData();
	}, [product_id]);

	const stockByLocation = new Map(
		stockRows.map((row) => [row.location_id, row]),
	);

	return (
		<Card>
			<CardHeader className="p-5 pb-1">
				<span className="font-semibold">Stock by Location</span>
			</CardHeader>
			<CardContent>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Location</TableHead>
							<TableHead>Total</TableHead>
							<TableHead>Sale</TableHead>
							<TableHead>Service</TableHead>
							<TableHead>Rent</TableHead>
							<TableHead>Damage</TableHead>
							<TableHead>Sold</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{locations.length === 0 ? (
							<TableRow>
								<TableCell colSpan={7} className="text-center">
									No Locations found.
								</TableCell>
							</TableRow>
						) : (
							locations.map((location) => {
								const stock = stockByLocation.get(location.location_id!);
								return (
									<TableRow key={location.location_id}>
										<TableCell>{location.name}</TableCell>
										<TableCell>{stock?.total_quantity ?? 0}</TableCell>
										<TableCell>{stock?.sale_quantity ?? 0}</TableCell>
										<TableCell>{stock?.service_quantity ?? 0}</TableCell>
										<TableCell>{stock?.rent_quantity ?? 0}</TableCell>
										<TableCell>{stock?.damage_quantity ?? 0}</TableCell>
										<TableCell>{stock?.sold_quantity ?? 0}</TableCell>
									</TableRow>
								);
							})
						)}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}
