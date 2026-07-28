import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';

export function ProfileSummaryCard() {
	const {user} = useEmployeeRoleDetailsStore();

	const fullName = user
		? `${user.employee.firstname} ${user.employee.lastname}`
		: '';
	const email = user?.employee.email ?? '';
	const roleName = user?.role.name ?? '';
	const status = user?.status ?? '';

	return (
		<div className="bg-paper border border-line rounded-2xl p-[22px] flex flex-col gap-4">
			<div className="text-[13.5px] font-extrabold text-ink">Profile</div>
			<div className="grid grid-cols-2 gap-4">
				<div className="flex flex-col gap-1.5">
					<span className="text-xs font-bold text-ink-soft">Name</span>
					<div className="border border-line bg-sunk rounded-[9px] px-[13px] py-2.5 text-[13px] text-ink">
						{fullName}
					</div>
				</div>
				<div className="flex flex-col gap-1.5">
					<span className="text-xs font-bold text-ink-soft">Email</span>
					<div className="border border-line bg-sunk rounded-[9px] px-[13px] py-2.5 text-[13px] text-ink">
						{email}
					</div>
				</div>
				<div className="flex flex-col gap-1.5">
					<span className="text-xs font-bold text-ink-soft">Role</span>
					<div className="border border-line bg-sunk rounded-[9px] px-[13px] py-2.5 text-[13px] text-ink">
						{roleName}
					</div>
				</div>
				<div className="flex flex-col gap-1.5">
					<span className="text-xs font-bold text-ink-soft">Status</span>
					<div className="border border-line bg-sunk rounded-[9px] px-[13px] py-2.5 text-[13px] text-ink">
						{status}
					</div>
				</div>
			</div>
		</div>
	);
}
