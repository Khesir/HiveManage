import {Button} from '@/components/ui/button';
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import {useState} from 'react';
import {request} from '@/api/axios';
import {Card} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Skeleton} from '@/components/ui/skeleton';
import {zodResolver} from '@hookform/resolvers/zod';
import axios from 'axios';
import {useForm} from 'react-hook-form';
import {toast} from 'sonner';
import {useNavigate} from 'react-router-dom';
import {Location, locationSchema} from '@/components/validation/location';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';

const LOCATION_STATUS_OPTIONS = ['Active', 'Inactive'] as const;

interface LocationFormProps {
	initialData?: Location | null;
}

export function LocationForm({initialData}: LocationFormProps) {
	const [loading, setLoading] = useState(false);
	const navigate = useNavigate();
	const isEdit = Boolean(initialData?.location_id);

	const form = useForm<Location>({
		resolver: zodResolver(locationSchema),
		mode: 'onChange',
		defaultValues: {
			name: initialData?.name ?? '',
			address: initialData?.address ?? '',
			status: initialData?.status ?? 'Active',
		},
	});

	const processForm = async (data: Location) => {
		try {
			setLoading(true);
			if (isEdit) {
				await request(
					'PUT',
					`/api/v1/ims/location/${initialData?.location_id}`,
					{name: data.name, address: data.address, status: data.status},
				);
				toast.success('Location Updated');
			} else {
				await request('POST', `/api/v1/ims/location`, {
					name: data.name,
					address: data.address,
					status: data.status,
				});
				toast.success('Location Added');
			}
			navigate(-1);
		} catch (error) {
			let errorMessage = 'An unexpected error occurred';
			if (axios.isAxiosError(error)) {
				errorMessage =
					error.response?.data?.message ||
					error.response?.data?.errors?.[0]?.message ||
					'Failed to process request';
			}

			toast.error(errorMessage);
		} finally {
			setLoading(false);
		}
	};

	if (loading) {
		return <Skeleton className="flex h-[300px]" />;
	}

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(processForm)}
				className="w-full space-y-3 px-5"
			>
				<Card className="flex flex-col gap-5 rounded-2xl border-line bg-paper p-5 md:max-w-[500px]">
					<p className="text-lg font-extrabold text-ink">
						{isEdit ? 'Edit Location' : 'Create Location'}
					</p>
					<div className="flex flex-col gap-5">
						<FormField
							control={form.control}
							name="name"
							render={({field}) => (
								<FormItem>
									<FormLabel className="text-ink-soft">Location name</FormLabel>
									<FormControl>
										<Input
											disabled={loading}
											placeholder="Main Branch"
											className="border-line bg-paper text-ink placeholder:text-ink-faint"
											{...field}
										/>
									</FormControl>
									<FormDescription className="text-ink-faint">
										The name used to identify this stock location.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="address"
							render={({field}) => (
								<FormItem>
									<FormLabel className="text-ink-soft">Address</FormLabel>
									<FormControl>
										<Input
											disabled={loading}
											placeholder="123 Main St."
											className="border-line bg-paper text-ink placeholder:text-ink-faint"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="status"
							render={({field}) => (
								<FormItem>
									<FormLabel className="text-ink-soft">Status</FormLabel>
									<Select
										disabled={loading}
										onValueChange={field.onChange}
										value={field.value}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select a status" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{LOCATION_STATUS_OPTIONS.map((option) => (
												<SelectItem key={option} value={option}>
													{option}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>
						<Button
							disabled={loading}
							type="submit"
							className="rounded-[10px] bg-ink text-paper hover:bg-ink/90"
						>
							Submit
						</Button>
					</div>
				</Card>
			</form>
		</Form>
	);
}
