import {cn} from '@/lib/util/utils';
import {useStore} from '@/components/appLayout/hooks/use-store';
import {useSidebarToggle} from '@/components/appLayout/hooks/use-sidebar-toggle';
import {Outlet, useLocation} from 'react-router-dom';
import {Sidebar} from './components/sidebar';
import {SheetMenu} from './components/sheet-menu';
import {UserNav} from './components/user-nav';
import useHeaderTitle from './hooks/use-head-title';
import useHeaderSearch from './hooks/use-header-search';
import {Toaster} from '../ui/sonner';
import {
	getMenuListForRole,
	getNavItemsForRole,
	AppRole,
} from './data/nav-sections';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';
import {Search, Menu as MenuIcon} from 'lucide-react';
import {NotificationBell} from './components/notification-bell';
import {LocationSwitcher} from './components/location-switcher';
import {ModeToggle} from './providers/mode-toggle';

// Falls back to the route-inferred type only while the session's role is still
// loading — RequireAuth already restricts each route tree to its matching role.
const ROLE_BY_USER_TYPE: Record<string, AppRole> = {
	admin: 'Admin',
	sales: 'Sales',
	tech: 'Tech',
};

export default function MainLayout({userType}: {userType: string}) {
	const sidebar = useStore(useSidebarToggle, (state) => state);
	const location = useLocation();
	const pathname = location.pathname;
	const {title, subtitle} = useHeaderTitle();
	const {query, placeholder, handler, setQuery} = useHeaderSearch();
	const {user} = useEmployeeRoleDetailsStore();

	// Sidebar visibility must reflect the actual logged-in employee's real Role
	// (docs/adr/0002-role-as-backend-authz-boundary.md) — not a manual toggle.
	const role: AppRole =
		(user?.role.name as AppRole | undefined) ??
		ROLE_BY_USER_TYPE[userType] ??
		'Sales';

	const menuList = getMenuListForRole(role, pathname);
	const navItems = getNavItemsForRole(role, pathname);

	if (!sidebar) return null;

	return (
		<>
			<Sidebar navItems={navItems} />
			<main
				className={cn(
					'min-h-[100vh] bg-sunk transition-[margin-left] ease-in-out duration-300',
					sidebar?.isOpen === false ? 'lg:ml-[90px]' : 'lg:ml-72',
				)}
			>
				{/* Header */}
				<header className="sticky top-[var(--titlebar-h)] z-10 flex min-h-[68px] w-full items-center justify-between gap-5 border-b border-line bg-paper px-8 py-3">
					<div className="flex min-w-0 flex-1 items-center gap-3.5">
						<SheetMenu menuList={menuList} />
						<button
							type="button"
							aria-label="Toggle sidebar"
							onClick={() => sidebar?.setIsOpen()}
							className="hidden h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] border border-line lg:flex"
						>
							<MenuIcon size={16} className="text-ink-soft" strokeWidth={1.8} />
						</button>
						<div className="min-w-0">
							<div className="truncate text-[18px] font-extrabold tracking-[-0.01em]">
								{title}
							</div>
							{subtitle && (
								<div className="truncate text-[12.5px] font-semibold text-ink-faint">
									{subtitle}
								</div>
							)}
						</div>
					</div>
					<div className="flex min-w-0 items-center gap-2.5">
						<div className="flex max-w-[220px] flex-1 items-center gap-2 rounded-[10px] border border-line bg-sunk px-3 py-2">
							<Search size={15} className="shrink-0 text-ink-faint" />
							<input
								placeholder={placeholder}
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								disabled={!handler}
								className="w-full min-w-0 border-none bg-transparent text-[13px] font-medium text-ink outline-none disabled:cursor-not-allowed disabled:opacity-60"
							/>
						</div>
						<LocationSwitcher />
						<ModeToggle />
						<NotificationBell />
						<div className="h-[26px] w-px bg-line" />
						<UserNav />
					</div>
				</header>
				<Outlet />
			</main>
			<Toaster />
		</>
	);
}
