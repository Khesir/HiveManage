'use client';

import {ChevronDown, LogOut, Settings} from 'lucide-react';

import {Avatar, AvatarFallback, AvatarImage} from '@/components/ui/avatar';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {Link, useNavigate} from 'react-router-dom';
import {PaginationResponse, request, setAuthHeader} from '@/api/axios';
import {useEmployeeRoleDetailsStore} from '../../../modules/authentication/hooks/use-sign-in-userdata';
import {useEffect} from 'react';
import {EmployeeRolesWithDetails} from '@/modules/ems/_components/validation/employeeRoles';
import {AppRole} from '@/components/appLayout/data/nav-sections';

const SETTINGS_HREF_BY_ROLE: Record<AppRole, string> = {
	Admin: '/admin/settings',
	Sales: '/sales/settings',
	Tech: '/tech/settings',
};

export function UserNav() {
	const navigate = useNavigate();
	const {user, setUser, clearUser} = useEmployeeRoleDetailsStore();

	const handleClick = async () => {
		try {
			await request('GET', '/auth/sign-out');
			await request(
				'PATCH',
				`/api/v1/ems/employeeRoles/${user?.employee_roles_id}/status`,
				{status: 'Offline'},
			);
		} catch (error) {
			// Sign-out is best-effort server-side (e.g. the session may already
			// be expired) — the user must still be logged out locally either way.
			console.log(error);
		} finally {
			setAuthHeader(null);
			clearUser();
			navigate('/');
		}
	};

	useEffect(() => {
		if (!user) {
			const fetchData = async () => {
				const result = (await request('GET', '/auth/user')) as {
					data: {id: string};
				};
				const empRoleData = await request<
					PaginationResponse<EmployeeRolesWithDetails>
				>('GET', `/api/v1/ems/employeeRoles?user_id=${result.data.id}`);
				setUser(empRoleData.data[0]);
			};
			fetchData();
		}
	}, [user, setUser]);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button
					type="button"
					aria-label="Account menu"
					className="flex min-w-0 shrink-0 items-center gap-2"
				>
					<Avatar className="h-8 w-8">
						<AvatarImage src="#" alt="Avatar" />
						<AvatarFallback className="bg-gradient-to-br from-brand-accent to-indigo-400 text-[12px] font-bold text-paper">
							<img
								src={
									user?.employee.profile_link
										? user.employee.profile_link
										: `https://api.dicebear.com/7.x/lorelei/svg?seed=${user?.employee.firstname}${user?.employee.lastname}`
								}
							/>
						</AvatarFallback>
					</Avatar>
					<ChevronDown size={14} className="shrink-0 text-ink-faint" />
				</button>
			</DropdownMenuTrigger>

			<DropdownMenuContent className="w-[190px]" align="end" forceMount>
				<DropdownMenuLabel className="font-normal">
					<div className="flex flex-col space-y-1">
						<p className="text-[13px] font-bold leading-none">{`${user?.employee.firstname} ${user?.employee.lastname}`}</p>
						<p className="text-[11.5px] font-semibold leading-none text-ink-faint">
							{user?.role.name}
						</p>
					</div>
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuItem className="hover:cursor-pointer" asChild>
					<Link to={SETTINGS_HREF_BY_ROLE[user?.role.name as AppRole] ?? '/'}>
						<Settings className="w-4 h-4 mr-3 text-muted-foreground" />
						Account settings
					</Link>
				</DropdownMenuItem>
				<DropdownMenuItem
					className="hover:cursor-pointer text-danger focus:text-danger"
					onClick={() => handleClick()}
				>
					<LogOut className="w-4 h-4 mr-3" />
					Sign out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
