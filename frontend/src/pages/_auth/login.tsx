import UserAuthForm from '@/modules/authentication/forms/user-auth-form';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';
import {useEffect} from 'react';
import {useNavigate} from 'react-router-dom';

export default function AuthenticationPage() {
	const {user} = useEmployeeRoleDetailsStore();
	const navigate = useNavigate();
	console.log(user);
	useEffect(() => {
		if (user) {
			switch (user.role.name) {
				case 'Admin':
					navigate('admin/dashboard');
					break;
				case 'Tech':
					navigate('tech/dashboard');
					break;
				case 'Sales':
					navigate('sales/dashboard');
					break;
			}
		}
	}, [user, navigate]);
	return (
		<div className="grid min-h-screen w-full grid-cols-1 font-sans lg:grid-cols-2">
			<div className="hidden flex-col justify-between bg-ink p-14 text-paper lg:flex">
				<div className="flex items-center gap-2.5">
					<div className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-white/[0.14]">
						<svg width="18" height="18" viewBox="0 0 24 24" fill="none">
							<path
								d="M12 2L21 7V17L12 22L3 17V7L12 2Z"
								stroke="white"
								strokeWidth="1.6"
								strokeLinejoin="round"
							/>
							<path
								d="M3 7L12 12L21 7M12 12V22"
								stroke="white"
								strokeWidth="1.6"
								strokeLinejoin="round"
							/>
						</svg>
					</div>
					<span className="text-base font-extrabold">HiveManage</span>
				</div>
				<div>
					<div className="max-w-[420px] text-[26px] font-extrabold leading-[1.3] tracking-tight">
						Business management for your PC repair &amp; sales shop.
					</div>
					<div className="mt-3.5 text-[13px] font-semibold text-paper/55">
						Aj Tollo · Rey Larombe · Clyde Macabangon
					</div>
				</div>
			</div>
			<div className="flex items-center justify-center bg-paper p-10">
				<div className="flex w-full max-w-[340px] flex-col gap-[22px]">
					<div>
						<div className="text-[22px] font-extrabold text-ink">
							Welcome back
						</div>
						<div className="mt-1 text-[13px] font-semibold text-ink-faint">
							Sign in to continue to HiveManage
						</div>
					</div>
					<UserAuthForm />
				</div>
			</div>
		</div>
	);
}
