import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {Separator} from '@/components/ui/separator';
import {Badge} from '@/components/ui/badge';
import {useNavigate} from 'react-router-dom';
import {Button} from '@/components/ui/button';
import {File} from 'lucide-react';
import {ProductCategory} from '../../../components/validation/category';
import useSupplier from './_components/use-supplier';

export function SupplierProfile() {
	const navigate = useNavigate();
	const {data} = useSupplier();
	return (
		<Card
			className="overflow-hidden border-line bg-paper"
			x-chunk="dashboard-05-chunk-4"
		>
			<CardHeader className="relative flex flex-row items-center bg-sunk">
				<div
					className="absolute inset-0 z-0 rounded-lg bg-cover bg-center"
					style={{
						backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.8)), url(${
							data?.profile_link ? data?.profile_link : '/img/placeholder.jpg'
						})`,
					}}
				></div>
				<div className="relative z-10 flex gap-4">
					<img
						src={
							typeof data?.profile_link === 'string'
								? data?.profile_link
								: '/img/placeholder.jpg'
						}
						alt={`Supplier ID ${data?.supplier_id} - ${data?.name}`}
						className="rounded-lg w-20 h-20 object-cover"
					/>
					<div className="grid gap-0.5 text-white">
						<CardTitle className="group flex items-center gap-2 text-lg">
							{`#${data?.supplier_id} ${data?.name}`}
						</CardTitle>
						<CardDescription className="text-gray-400">
							{data?.remarks}
						</CardDescription>
					</div>
				</div>
				<div className="relative z-10 ml-auto flex items-center gap-1">
					<Button
						size="sm"
						variant="outline"
						className="h-8 gap-1 border-line text-ink hover:bg-sunk"
						onClick={() => {
							navigate(`view/${data?.supplier_id}`);
						}}
					>
						<File className="h-3.5 w-3.5" />
						<span className="lg:sr-only xl:not-sr-only xl:whitespace-nowrap">
							View More
						</span>
					</Button>
				</div>
			</CardHeader>
			<CardContent className="p-6 text-sm">
				<div className="grid gap-3">
					<div className="font-semibold text-ink">Information</div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Name</span>
							<span className="text-ink">{data?.name}</span>
						</li>{' '}
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Contact</span>
							<span className="text-ink">{data?.contact_number}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Categories</span>
							{data?.categories?.length ? (
								<>
									{data.categories
										.slice(0, 3)
										.map((category: ProductCategory) => (
											<Badge
												key={category.category_id}
												className="rounded-sm px-1 font-normal bg-sunk text-ink-soft border-transparent"
											>
												{category.category?.name}
											</Badge>
										))}
									{data.categories.length > 3 && (
										<Badge className="rounded-sm px-1 font-normal bg-sunk text-ink-soft border-transparent">
											+{data.categories.length - 3}
										</Badge>
									)}
								</>
							) : null}
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Relationship</span>
							<span className="text-ink">{data?.relationship}</span>
						</li>
						<li className="flex flex-col gap-3">
							<span className="text-ink-faint">Remarks</span>
							<span className="pl-3 text-ink">{data?.remarks}</span>
						</li>
					</ul>
				</div>
				<Separator className="my-4 bg-line-soft" />

				<div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Active Orders</span>
							<span className="text-ink">10</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-faint">Total Orders</span>
							<span className="text-ink">1000</span>
						</li>
					</ul>
				</div>
			</CardContent>
		</Card>
	);
}
