import useCustomerFormStore from '@/modules/customer/_components/hooks/use-customer-form';
import {Button} from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import {Separator} from '@/components/ui/separator';
import {dateParser} from '@/lib/util/utils';
import {File} from 'lucide-react';
import {useNavigate} from 'react-router-dom';
import {useEffect, useState} from 'react';
import {ApiRequest, request} from '@/api/axios';

type CustomerSummary = {
	processed_transactions: number;
	active_payments: number;
	has_service: boolean;
	has_borrowed_item: boolean;
};

export function CustomerProfile() {
	const navigate = useNavigate();
	const {data} = useCustomerFormStore();
	const [summary, setSummary] = useState<CustomerSummary | null>(null);

	useEffect(() => {
		if (!data?.customer_id) {
			setSummary(null);
			return;
		}
		let cancelled = false;
		request<ApiRequest<CustomerSummary>>(
			'GET',
			`/api/v1/cms/customer/${data.customer_id}/summary`,
		).then((res) => {
			if (!cancelled) {
				setSummary(res.data as CustomerSummary);
			}
		});
		return () => {
			cancelled = true;
		};
	}, [data?.customer_id]);

	if (!data) {
		return (
			<Card
				className="overflow-hidden border-line"
				x-chunk="dashboard-05-chunk-4"
			>
				<CardHeader className="flex flex-row items-start bg-sunk text-ink">
					Not Found
				</CardHeader>
			</Card>
		);
	}
	return (
		<Card
			className="overflow-hidden border-line"
			x-chunk="dashboard-05-chunk-4"
		>
			<CardHeader className="flex flex-row items-start bg-sunk">
				<div className="grid gap-0.5">
					<CardTitle className="group flex items-center gap-2 text-lg text-ink">
						{`#${data.customer_id} ${data.lastname}, ${data.firstname}`}
					</CardTitle>
					{data && (
						<CardDescription className="text-ink-soft">
							Joined date: {dateParser(data.created_at ?? '')}
						</CardDescription>
					)}
				</div>
				<div className="ml-auto flex items-center gap-1">
					<Button
						size="sm"
						variant="outline"
						className="h-8 gap-1 border-line text-ink hover:bg-sunk"
						onClick={() => {
							navigate(`view/${data.customer_id}`);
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
							<span className="text-ink-soft">Standing</span>
							<span className="text-ink">{data.standing}</span>
						</li>{' '}
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Email</span>
							<span className="text-ink">{data.email}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Address line</span>
							<span className="text-ink">{data.addressline}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Address line 2</span>
							<span className="text-ink">{data.barangay}</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Socials</span>
							<span className="text-ink">
								{data.socials && data.socials.length > 0
									? data.socials
											.map((social) => `${social.type}: ${social.link}`)
											.join(', ')
									: '—'}
							</span>
						</li>
					</ul>
				</div>
				<Separator className="my-4 bg-line" />
				<div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Processed Transactions</span>
							<span className="text-ink">
								{summary?.processed_transactions ?? '—'}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Has Service</span>
							<span className="text-ink">
								{summary ? (summary.has_service ? 'Yes' : 'No') : '—'}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Borrowed Item</span>
							<span className="text-ink">
								{summary ? (summary.has_borrowed_item ? 'Yes' : 'No') : '—'}
							</span>
						</li>
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Active Payments</span>
							<span className="text-ink">
								{summary?.active_payments ?? '—'}
							</span>
						</li>
					</ul>
				</div>
			</CardContent>
		</Card>
	);
}
