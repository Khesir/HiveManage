import {useEffect, useState} from 'react';
import {Search, UserPlus, X} from 'lucide-react';
import {PaginationResponse, request} from '@/api/axios';
import {cn} from '@/lib/util/utils';
import {Customer} from '@/components/validation/customer';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover';
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from '@/components/ui/command';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import {CreateCustomerForm} from '@/modules/customer/customer/create/create-customer';

interface Props {
	value: Customer | null;
	onChange: (customer: Customer | null) => void;
	disabled?: boolean;
}

const customerName = (customer: Customer) =>
	`${customer.firstname} ${customer.lastname}`;

export function CustomerChipSelector({value, onChange, disabled}: Props) {
	const [customers, setCustomers] = useState<Customer[]>([]);
	const [popoverOpen, setPopoverOpen] = useState<boolean>(false);
	const [newCustomerOpen, setNewCustomerOpen] = useState<boolean>(false);

	useEffect(() => {
		const fetchCustomers = async () => {
			const res = await request<PaginationResponse<Customer>>(
				'GET',
				'/api/v1/cms/customer?no_pagination=true',
			);
			setCustomers(res.data);
		};
		fetchCustomers();
	}, []);

	const handleSelect = (customer: Customer) => {
		onChange(customer);
		setPopoverOpen(false);
	};

	return (
		<div className="flex flex-wrap items-center gap-2">
			<button
				type="button"
				disabled={disabled}
				onClick={() => onChange(null)}
				className={cn(
					'px-3.5 py-[7px] rounded-full text-[12.5px] font-bold cursor-pointer border transition-colors',
					value === null
						? 'bg-ink text-paper border-ink'
						: 'bg-paper text-ink-soft border-line hover:bg-sunk',
				)}
			>
				Walk-in
			</button>
			{value && (
				<span className="flex items-center gap-1.5 pl-3.5 pr-2 py-[7px] rounded-full text-[12.5px] font-bold border bg-ink text-paper border-ink">
					{customerName(value)}
					<button
						type="button"
						disabled={disabled}
						onClick={() => onChange(null)}
						className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-white/20"
					>
						<X className="h-3 w-3" />
					</button>
				</span>
			)}
			<Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
				<PopoverTrigger asChild>
					<button
						type="button"
						disabled={disabled}
						className="flex items-center gap-1 px-3.5 py-[7px] rounded-full text-[12.5px] font-bold cursor-pointer border bg-paper text-ink-soft border-line hover:bg-sunk"
					>
						<Search className="h-3 w-3" />
						{value ? 'Change customer' : 'Select customer'}
					</button>
				</PopoverTrigger>
				<PopoverContent className="w-[280px] p-0" align="start">
					<Command>
						<CommandInput placeholder="Search customer..." />
						<CommandList className="max-h-[240px]">
							<CommandEmpty>No customers found.</CommandEmpty>
							<CommandGroup heading="Customers">
								{customers.map((customer) => (
									<CommandItem
										key={customer.customer_id}
										value={customerName(customer)}
										onSelect={() => handleSelect(customer)}
									>
										<div className="flex flex-col">
											<span className="font-semibold">
												{customerName(customer)}
											</span>
											<span className="text-xs text-ink-faint">
												{customer.email}
											</span>
										</div>
									</CommandItem>
								))}
							</CommandGroup>
						</CommandList>
					</Command>
				</PopoverContent>
			</Popover>
			<button
				type="button"
				disabled={disabled}
				onClick={() => setNewCustomerOpen(true)}
				className="flex items-center gap-1 px-3.5 py-[7px] rounded-full text-[12.5px] font-bold cursor-pointer border bg-paper text-ink-soft border-line hover:bg-sunk"
			>
				<UserPlus className="h-3 w-3" />
				New customer
			</button>
			<Dialog open={newCustomerOpen} onOpenChange={setNewCustomerOpen}>
				<DialogContent className="sm:max-w-[560px] max-h-[85vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>New customer</DialogTitle>
					</DialogHeader>
					<CreateCustomerForm
						processCreate={(customer) => {
							onChange(customer);
							setNewCustomerOpen(false);
						}}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
}
