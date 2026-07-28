import {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {AxiosError} from 'axios';
import {toast} from 'sonner';
import {Expand, Plus, Trash2} from 'lucide-react';
import {ApiRequest, request} from '@/api/axios';
import {Button} from '@/components/ui/button';
import {Card} from '@/components/ui/card';
import {Textarea} from '@/components/ui/textarea';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {AvatarCircles} from '@/components/ui/avatarcircles';
import {ServiceType} from '@/components/validation/service-type';
import {Service} from '@/components/validation/service';
import {cn, generateCustomUUID} from '@/lib/util/utils';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';
import useEmployeeStore from '../use-employee-list-hook';
import useEventTrigger from '../use-event-hook';
import {AddEmployeeSelection} from './employee-selection';

const DEVICE_TYPES = ['Laptop', 'Desktop', 'Phone', 'Other'] as const;
const DEFAULT_LINE_QUANTITY = 1;

interface JoborderLine {
	line_id: string;
	service_type_id: string;
	quantity: number;
}

const createEmptyLine = (): JoborderLine => ({
	line_id: generateCustomUUID(),
	service_type_id: '',
	quantity: DEFAULT_LINE_QUANTITY,
});

export function JoborderModal() {
	const navigate = useNavigate();
	const {joborder_id} = useParams();
	const {user} = useEmployeeRoleDetailsStore();
	const {selectedEmployees, removeEmployeeById, resetEmployees} =
		useEmployeeStore();
	const {toggleTrigger} = useEventTrigger();

	const [open, setOpen] = useState<boolean>(false);
	const [loading, setLoading] = useState<boolean>(false);
	const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
	const [deviceType, setDeviceType] = useState<string>('');
	const [issueDescription, setIssueDescription] = useState<string>('');
	const [lines, setLines] = useState<JoborderLine[]>([createEmptyLine()]);

	useEffect(() => {
		if (!open) return;
		const fetchServiceTypes = async () => {
			const res = await request<ApiRequest<ServiceType[]>>(
				'GET',
				'/api/v1/sms/service-type',
			);
			const data =
				Array.isArray(res.data) && Array.isArray(res.data[0])
					? (res.data as ServiceType[][]).flat()
					: (res.data as ServiceType[]);
			setServiceTypes(data);
		};
		fetchServiceTypes();
	}, [open]);

	const findServiceType = (serviceTypeId: string) =>
		serviceTypes.find(
			(type) => type.service_type_id === Number(serviceTypeId),
		);

	const lineTotal = (line: JoborderLine) => {
		const serviceType = findServiceType(line.service_type_id);
		return (serviceType?.customizable_fee ?? 0) * line.quantity;
	};

	const estimatedTotal = lines.reduce((sum, line) => sum + lineTotal(line), 0);

	const avatar = (selectedEmployees ?? []).map((row) => ({
		name: `${row.employee.firstname} ${row.employee.lastname}`,
		link:
			typeof row.employee?.profile_link === 'string'
				? row.employee.profile_link
				: '',
		id: row.employee.employee_id,
	}));

	const resetForm = () => {
		setDeviceType('');
		setIssueDescription('');
		setLines([createEmptyLine()]);
		resetEmployees([]);
	};

	const handleOpenFullPage = () => {
		setOpen(false);
		navigate('create');
	};

	const handleAddLine = () => {
		setLines((prev) => [...prev, createEmptyLine()]);
	};

	const handleRemoveLine = (line_id: string) => {
		setLines((prev) => prev.filter((line) => line.line_id !== line_id));
	};

	const handleLineServiceTypeChange = (line_id: string, value: string) => {
		setLines((prev) =>
			prev.map((line) =>
				line.line_id === line_id ? {...line, service_type_id: value} : line,
			),
		);
	};

	const handleLineQuantityChange = (line_id: string, delta: number) => {
		setLines((prev) =>
			prev.map((line) =>
				line.line_id === line_id
					? {...line, quantity: Math.max(1, line.quantity + delta)}
					: line,
			),
		);
	};

	const handleSubmit = async () => {
		if (!joborder_id) {
			toast.error('Cant find joborder id, kindly refresh the page');
			return;
		}
		const validLines = lines.filter((line) => line.service_type_id);
		if (validLines.length === 0) {
			toast.error('Please add at least one labor/parts line');
			return;
		}
		const primaryServiceType = findServiceType(validLines[0].service_type_id);
		if (!primaryServiceType?.service_type_id) {
			toast.error('Please select a service type');
			return;
		}
		if (!user?.employee.employee_id) {
			toast.error('User is null. Cannot proceed with creating service.');
			return;
		}
		if (selectedEmployees.length <= 0) {
			toast.error(
				'At least put 1 technician to be responsible for this job order',
			);
			return;
		}
		setLoading(true);
		try {
			const uuid = generateCustomUUID();
			const serviceData: Service = {
				service_type_id: primaryServiceType.service_type_id,
				joborder_id: Number(joborder_id),
				total_cost_price: estimatedTotal,
				uuid: uuid,
				fee: primaryServiceType.customizable_fee,
				service_status: 'Pending',
				is_returned: false,
				device_type: deviceType || undefined,
				issue_description: issueDescription || undefined,
				line_items: validLines.map((line) => ({
					service_type_id: Number(line.service_type_id),
					quantity: line.quantity,
				})),
				assigned: selectedEmployees.map((emp) => ({
					employee_id: emp.employee.employee_id,
				})),
				user_id: user.employee.employee_id,
			};
			await request(
				'POST',
				`/api/v1/sms/joborder/${joborder_id}/service`,
				serviceData,
			);
			toast.success('Job order created successfully');
			toggleTrigger();
			resetForm();
			setOpen(false);
		} catch (e) {
			if (e instanceof Error) {
				toast.error(e.toString());
			} else if (e instanceof AxiosError) {
				toast.error(e.response?.data as string);
			} else {
				toast.error('An unknown error occured');
			}
			console.log(e);
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button className="bg-brand-accent text-paper hover:bg-brand-accent/90">
					<Plus className="mr-2 h-4 w-4" />
					Add Service
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-[640px] rounded-[18px] border-line bg-paper p-0 gap-0 overflow-hidden">
				<div className="flex items-center justify-between gap-2 px-6 py-5 border-b border-line-soft">
					<DialogTitle className="flex gap-2 items-center text-[17px] font-extrabold text-ink">
						<Button
							type="button"
							size={'xs'}
							variant={'outline'}
							className="border-line text-ink hover:bg-sunk"
							onClick={handleOpenFullPage}
						>
							<Expand className="w-3 h-3" />
						</Button>
						New Job Order
					</DialogTitle>
				</div>
				<DialogDescription className="px-6 pt-3 text-xs text-ink-faint">
					Quick job order: assign a technician and add labor/parts lines. For
					ticket types and detailed service forms, open in full page.
				</DialogDescription>
				<div className="flex flex-col gap-[18px] px-6 py-[22px]">
					<div className="space-y-2">
						<p className="text-xs font-bold text-ink-soft">Device type</p>
						<div className="flex gap-2">
							{DEVICE_TYPES.map((type) => (
								<button
									key={type}
									type="button"
									disabled={loading}
									onClick={() => setDeviceType(type)}
									className={cn(
										'px-4 py-[7px] rounded-full text-[12.5px] font-bold cursor-pointer border transition-colors',
										deviceType === type
											? 'bg-ink text-paper border-ink'
											: 'bg-paper text-ink-soft border-line hover:bg-sunk',
									)}
								>
									{type}
								</button>
							))}
						</div>
					</div>
					<div className="space-y-2">
						<p className="text-xs font-bold text-ink-soft">
							Issue description
						</p>
						<Textarea
							disabled={loading}
							value={issueDescription}
							onChange={(e) => setIssueDescription(e.target.value)}
							placeholder="Describe the reported issue…"
							className="border-line bg-sunk text-ink min-h-[70px]"
						/>
					</div>
					<div className="space-y-2">
						<p className="text-xs font-bold text-ink-soft">
							Assigned technician
						</p>
						<Card className="w-full p-3 flex justify-between items-center gap-3 border-line bg-paper">
							{avatar.length === 0 ? (
								<span className="text-sm text-ink-faint">
									No technician assigned
								</span>
							) : (
								<AvatarCircles
									avatar={avatar}
									tabs={true}
									callback={removeEmployeeById}
								/>
							)}
							<AddEmployeeSelection />
						</Card>
					</div>
					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<p className="text-xs font-bold text-ink-soft">Labor & parts</p>
							<Button
								type="button"
								size={'xs'}
								variant={'outline'}
								disabled={loading}
								className="border-line text-ink-soft hover:bg-sunk"
								onClick={handleAddLine}
							>
								<Plus className="w-3 h-3 mr-1" />
								Add line
							</Button>
						</div>
						<div className="border border-line rounded-[12px] overflow-hidden">
							{lines.map((line) => {
								const serviceType = findServiceType(line.service_type_id);
								return (
									<div
										key={line.line_id}
										className="flex items-center gap-3 px-3.5 py-3 border-b border-line-soft last:border-b-0"
									>
										<div className="flex-1 min-w-0">
											<Select
												disabled={loading}
												value={line.service_type_id}
												onValueChange={(value) =>
													handleLineServiceTypeChange(line.line_id, value)
												}
											>
												<SelectTrigger className="border-line bg-sunk text-ink">
													<SelectValue placeholder="Select a Service Type" />
												</SelectTrigger>
												<SelectContent>
													{serviceTypes.map((type) => (
														<SelectItem
															key={type.service_type_id}
															value={type.service_type_id!.toString()}
														>
															{type.name}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
											{serviceType && (
												<p className="text-[11.5px] font-semibold text-ink-faint mt-1">
													₱{serviceType.customizable_fee} each
												</p>
											)}
										</div>
										<div className="flex items-center gap-2.5">
											<button
												type="button"
												disabled={loading}
												onClick={() =>
													handleLineQuantityChange(line.line_id, -1)
												}
												className="w-6 h-6 rounded-[7px] border border-line flex items-center justify-center font-extrabold text-ink-soft hover:bg-sunk"
											>
												−
											</button>
											<span className="text-[13px] font-extrabold w-4 text-center">
												{line.quantity}
											</span>
											<button
												type="button"
												disabled={loading}
												onClick={() =>
													handleLineQuantityChange(line.line_id, 1)
												}
												className="w-6 h-6 rounded-[7px] border border-line flex items-center justify-center font-extrabold text-ink-soft hover:bg-sunk"
											>
												+
											</button>
										</div>
										<div className="text-[13.5px] font-extrabold w-20 text-right">
											₱{lineTotal(line)}
										</div>
										<button
											type="button"
											disabled={loading || lines.length === 1}
											onClick={() => handleRemoveLine(line.line_id)}
											className="text-ink-faint hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed"
										>
											<Trash2 className="w-4 h-4" />
										</button>
									</div>
								);
							})}
						</div>
					</div>
					<div className="bg-sunk rounded-[12px] px-4 py-3.5 flex justify-between items-center text-[15px] font-extrabold">
						<span>Estimated total</span>
						<span>₱{estimatedTotal}</span>
					</div>
				</div>
				<div className="flex justify-end gap-2.5 px-6 py-4 border-t border-line-soft">
					<Button
						type="button"
						variant="outline"
						className="rounded-[10px] border-line text-ink-soft hover:bg-sunk"
						disabled={loading}
						onClick={() => setOpen(false)}
					>
						Cancel
					</Button>
					<Button
						className="rounded-[10px] bg-ink text-paper hover:bg-ink/90"
						disabled={loading}
						onClick={handleSubmit}
					>
						Create Job Order
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
