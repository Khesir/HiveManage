import {Button} from '@/components/ui/button';
import {useNavigate} from 'react-router-dom';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';
import {NAV_SECTIONS, AppRole} from '@/components/appLayout/data/nav-sections';

const DASHBOARD_SECTION = NAV_SECTIONS.find(
	(section) => section.key === 'dashboard',
);

export default function Unauthorized() {
	const navigate = useNavigate();
	const {user} = useEmployeeRoleDetailsStore();
	const role = user?.role.name as AppRole | undefined;
	const dashboardHref = (role && DASHBOARD_SECTION?.href[role]) || '/';

	return (
		<div className="mx-auto flex max-w-[420px] flex-col items-center justify-center gap-4 px-5 py-20 text-center">
			<div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-soft">
				<svg
					width="26"
					height="26"
					viewBox="0 0 24 24"
					fill="none"
					stroke="var(--danger)"
					strokeWidth="1.8"
				>
					<circle cx="12" cy="12" r="9" />
					<path d="M8 8l8 8M16 8l-8 8" />
				</svg>
			</div>
			<h2 className="text-[19px] font-extrabold">Access Denied</h2>
			<p className="text-[13px] font-medium text-ink-faint">
				Your current role doesn&apos;t have permission to view this page.
				Contact an administrator if you believe this is a mistake.
			</p>
			<div className="mt-2 flex justify-center gap-2">
				<Button onClick={() => navigate(-1)} variant="ghost" size="lg">
					Go back
				</Button>
				<Button
					onClick={() => navigate(dashboardHref)}
					className="rounded-[10px] bg-ink px-5 text-[13px] font-bold text-paper hover:bg-ink/90"
					size="lg"
				>
					Back to my dashboard
				</Button>
			</div>
		</div>
	);
}
