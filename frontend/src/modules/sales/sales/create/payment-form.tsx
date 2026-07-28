import {zodResolver} from '@hookform/resolvers/zod';
import {useForm} from 'react-hook-form';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import {Card} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {Payment, paymentSchema} from '@/components/validation/payment';
import {cn} from '@/lib/util/utils';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';

interface Props {
	process: (data: Payment) => void;
	loading: boolean;
	totalValue: number;
	variant?: 'default' | 'compact';
	formId?: string;
}

const PAYMENT_METHODS = ['Cash', 'Card', 'Online Payment'] as const;
const DEFAULT_FORM_ID = 'payment-form';

export function CreatePaymentForm({
	process,
	loading,
	totalValue,
	variant = 'default',
	formId,
}: Props) {
	const form = useForm<Payment>({
		resolver: zodResolver(paymentSchema),
		defaultValues: {
			amount: totalValue,
			payment_type: 'Service',
			payment_date: Date.now().toString(),
			vat_amount: 0,
			discount_amount: 0,
		},
		mode: 'onChange',
	});
	const processForm = (data: Payment) => {
		if ((data.change_amount ?? 0) > 0) {
			form.setError('change_amount', {
				type: 'manual',
				message: 'Change amount cannot be more than 0',
			});
			return;
		}
		process(data);
	};
	const paymentMethod = PAYMENT_METHODS;

	if (variant === 'compact') {
		const readOnlyInputClassName =
			'w-24 h-auto border-none bg-transparent shadow-none p-0 text-right text-[13.5px] font-extrabold text-ink focus-visible:ring-0';

		return (
			<Form {...form}>
				<form
					id={formId ?? DEFAULT_FORM_ID}
					onSubmit={form.handleSubmit(processForm)}
					className="flex flex-col gap-[18px]"
				>
					<div>
						<p className="mb-2 text-xs font-bold text-ink-soft">
							Payment method
						</p>
						<FormField
							control={form.control}
							name="payment_method"
							render={({field}) => (
								<FormItem>
									<FormControl>
										<div className="flex flex-wrap gap-2">
											{paymentMethod.map((method) => (
												<button
													key={method}
													type="button"
													disabled={loading}
													onClick={() => field.onChange(method)}
													className={cn(
														'px-4 py-[7px] rounded-full text-[12.5px] font-bold cursor-pointer border transition-colors',
														field.value === method
															? 'bg-ink text-paper border-ink'
															: 'bg-paper text-ink-soft border-line hover:bg-sunk',
													)}
												>
													{method}
												</button>
											))}
										</div>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<div className="grid grid-cols-2 gap-3">
						<FormField
							control={form.control}
							name="discount_amount"
							render={({field}) => (
								<FormItem>
									<FormLabel className="text-xs font-bold text-ink-soft">
										Discount Amount
									</FormLabel>
									<FormControl>
										<Input
											type="number"
											{...field}
											disabled={loading}
											placeholder="0.00"
											className="border-line bg-sunk text-ink"
											onChange={(e) => {
												const value = parseFloat(e.target.value);
												field.onChange(value);
												if (value) {
													const newVal = totalValue - value;
													form.setValue('amount', newVal);
												}
											}}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="reference_number"
							render={({field}) => (
								<FormItem>
									<FormLabel className="text-xs font-bold text-ink-soft">
										Reference #
									</FormLabel>
									<FormControl>
										<Input
											type="number"
											{...field}
											disabled={loading}
											placeholder="ID1234-5678"
											className="border-line bg-sunk text-ink"
											onChange={(e) => {
												field.onChange(e.target.value);
											}}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<FormField
						control={form.control}
						name="paid_amount"
						render={({field}) => (
							<FormItem>
								<FormLabel className="text-xs font-bold text-ink-soft">
									Paid Amount
								</FormLabel>
								<FormControl>
									<Input
										type="number"
										{...field}
										disabled={loading}
										placeholder="Enter Paid Amount"
										className="border-line bg-sunk text-ink"
										onChange={(e) => {
											const value = parseFloat(e.target.value);
											field.onChange(value);
											const totalVal = form.getValues();
											if (value) {
												const newVal = totalVal.amount - value;
												form.setValue('change_amount', newVal);
											}
										}}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<div className="bg-sunk rounded-[12px] px-4 py-3.5 flex flex-col gap-2">
						<div className="flex justify-between items-center text-[12.5px] font-semibold text-ink-soft">
							<span>Subtotal</span>
							<span>₱{totalValue.toFixed(2)}</span>
						</div>
						<FormField
							control={form.control}
							name="vat_amount"
							render={({field}) => (
								<FormItem className="flex flex-row items-center justify-between gap-2 space-y-0 m-0">
									<FormLabel className="text-[12.5px] font-semibold text-ink-soft">
										VAT
									</FormLabel>
									<FormControl>
										<Input
											type="number"
											{...field}
											disabled={true}
											className={readOnlyInputClassName}
											onChange={(e) => {
												const value = e.target.value;
												field.onChange(value ? parseFloat(value) : 0);
											}}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="change_amount"
							render={({field}) => (
								<FormItem className="flex flex-row items-center justify-between gap-2 space-y-0 m-0">
									<FormLabel className="text-[12.5px] font-semibold text-ink-soft">
										Change
									</FormLabel>
									<FormControl>
										<Input
											type="number"
											{...field}
											disabled={true}
											className={readOnlyInputClassName}
											onChange={(e) => {
												const value = e.target.value;
												field.onChange(value ? parseFloat(value) : 0);
											}}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="amount"
							render={({field}) => (
								<FormItem className="flex flex-row items-center justify-between gap-2 space-y-0 m-0 pt-2 border-t border-line">
									<FormLabel className="text-[15px] font-extrabold text-ink">
										Total
									</FormLabel>
									<FormControl>
										<Input
											type="number"
											{...field}
											disabled={true}
											className={cn(readOnlyInputClassName, 'text-[15px]')}
											onChange={(e) => {
												const value = e.target.value;
												field.onChange(value ? parseFloat(value) : 0);
											}}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
					</div>
				</form>
			</Form>
		);
	}

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(processForm)}
				className=" space-y-3 h-full"
			>
				<div className="flex flex-col md:flex-row gap-5 items-center">
					<Card className="flex flex-col gap-5 p-5 md:flex-[1_1_70%] min-w-[300px]">
						<p className="text-lg font-semibold">Payment Form</p>
						<div className="flex flex-col gap-5">
							<div className="flex-1 gap-3 flex flex-col h-full">
								<FormField
									control={form.control}
									name="payment_method"
									render={({field}) => (
										<FormItem>
											<FormLabel>Method</FormLabel>
											<Select
												disabled={loading}
												onValueChange={field.onChange}
												value={field.value || ''}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue placeholder="Select a method" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													{paymentMethod.map((data, index) => (
														<SelectItem key={index} value={data}>
															{data}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
											<FormMessage />
										</FormItem>
									)}
								/>
								<div className="grid grid-cols-2 gap-5">
									<FormField
										control={form.control}
										name="vat_amount"
										render={({field}) => (
											<FormItem>
												<FormLabel>VAT Amount</FormLabel>
												<FormControl>
													<Input
														type="number"
														{...field}
														disabled={true}
														placeholder="123123"
														onChange={(e) => {
															const value = e.target.value;
															// Ensure the value is converted to a number
															field.onChange(value ? parseFloat(value) : 0);
														}}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={form.control}
										name="discount_amount"
										render={({field}) => (
											<FormItem>
												<FormLabel>Discount Amount</FormLabel>
												<FormControl>
													<Input
														type="number"
														{...field}
														disabled={loading}
														placeholder="123123"
														onChange={(e) => {
															const value = parseFloat(e.target.value);
															field.onChange(value);
															if (value) {
																const newVal = totalValue - value;
																form.setValue('amount', newVal);
															}
														}}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
								<FormField
									control={form.control}
									name="paid_amount"
									render={({field}) => (
										<FormItem>
											<FormLabel>Paid Amount</FormLabel>
											<FormControl>
												<Input
													type="number"
													{...field}
													disabled={loading}
													placeholder="Enter Paid Amount"
													onChange={(e) => {
														const value = parseFloat(e.target.value);
														field.onChange(value);
														const totalVal = form.getValues();
														if (value) {
															const newVal = totalVal.amount - value;
															form.setValue('change_amount', newVal);
														}
													}}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<FormField
									control={form.control}
									name="reference_number"
									render={({field}) => (
										<FormItem>
											<FormLabel>Ref #</FormLabel>
											<FormControl>
												<Input
													type="number"
													{...field}
													disabled={loading}
													placeholder="ID1234-5678"
													onChange={(e) => {
														field.onChange(e.target.value);
													}}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<div className="grid grid-cols-2 gap-5">
									<FormField
										control={form.control}
										name="amount"
										render={({field}) => (
											<FormItem>
												<FormLabel>Total Price</FormLabel>
												<FormControl>
													<Input
														type="number"
														{...field}
														disabled={true}
														placeholder="Total Amount"
														onChange={(e) => {
															const value = e.target.value;
															// Ensure the value is converted to a number
															field.onChange(value ? parseFloat(value) : 0);
														}}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
									<FormField
										control={form.control}
										name="change_amount"
										render={({field}) => (
											<FormItem>
												<FormLabel>Change</FormLabel>
												<FormControl>
													<Input
														type="number"
														{...field}
														disabled={true}
														placeholder="Total Change"
														onChange={(e) => {
															const value = e.target.value;
															// Ensure the value is converted to a number
															field.onChange(value ? parseFloat(value) : 0);
														}}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
							</div>
							<Button
								disabled={loading}
								type="submit"
								className="bg-green-400 hover:bg-green-400"
							>
								Submit
							</Button>
						</div>
					</Card>
				</div>
			</form>
			{/* <pre>{JSON.stringify(form.formState.errors, null, 2)}</pre> */}
		</Form>
	);
}
