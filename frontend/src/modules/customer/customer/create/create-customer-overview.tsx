import useCustomerFormStore from '@/modules/customer/_components/hooks/use-customer-form';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';

export function CreateCustomerOverview() {
	const {data} = useCustomerFormStore();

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
						{`${data.lastname}, ${data.firstname} ${data.middlename}`}
					</CardTitle>
				</div>
			</CardHeader>
			<CardContent className="p-6 text-sm">
				<div className="grid gap-3">
					<div className="font-semibold text-ink">Information</div>
					<ul className="grid gap-3">
						<li className="flex items-center justify-between">
							<span className="text-ink-soft">Standing</span>
							<span className="text-ink">{data.standing}</span>
						</li>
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
			</CardContent>
		</Card>
	);
}
