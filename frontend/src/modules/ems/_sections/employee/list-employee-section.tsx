import {Separator} from '@/components/ui/separator';
import EmployeeList from '../../employee/employee-list';
import {EmployeeProfile} from '../../employee/employee-profile';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {Plus} from 'lucide-react';
import {useEmployeeStore} from '../../_components/hooks/use-employee-story';

export default function EmployeeSection() {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const {selectedEmployee} = useEmployeeStore();

	return (
		<div className="flex flex-col sm:gap-4">
			<div className="grid flex-1 items-start gap-4 p-4 sm:px-6 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
				{/* Employee List */}
				<div className="grid items-start auto-rows-max gap-4 gap md:gap-6 lg:col-span-2">
					<div className="flex items-center justify-between">
						<div>
							<h1 className="text-xl font-extrabold tracking-tight text-ink">
								Employees &amp; Accounts
							</h1>
							<p className="mt-0.5 text-[13px] font-medium text-ink-faint">
								Staff roster, roles and access status
							</p>
						</div>
						<button
							type="button"
							onClick={() => navigate('create')}
							className="flex items-center gap-1.5 rounded-[10px] bg-ink px-4 py-2.5 text-[13px] font-bold text-paper"
						>
							<Plus className="h-[15px] w-[15px]" />
							Add Employee
						</button>
					</div>
					<EmployeeList searchParams={searchParams} />
				</div>
				<div className="flex flex-col gap-4">
					<div className="flex lg:hidden">
						<Separator />
					</div>
					{/* Employee Profile */}
					<EmployeeProfile selectedEmployee={selectedEmployee ?? null} />
				</div>
			</div>
		</div>
	);
}
