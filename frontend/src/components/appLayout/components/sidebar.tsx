import {cn} from '@/lib/util/utils';
import {useStore} from '@/components/appLayout/hooks/use-store';
import {useSidebarToggle} from '@/components/appLayout/hooks/use-sidebar-toggle';
import {Link} from 'react-router-dom';
import {Settings2, LucideIcon} from 'lucide-react';
import {NavItem} from '../data/nav-sections';

interface SidebarProps {
	navItems: NavItem[];
}

function NavLink({item, isOpen}: {item: NavItem; isOpen: boolean | undefined}) {
	return (
		<Link
			to={item.href}
			className={cn(
				'flex items-center gap-2.5 rounded-[9px] px-3 py-2 text-[13.5px] transition-colors',
				item.active
					? 'bg-brand-accent-soft text-brand-accent font-bold'
					: 'text-ink-soft font-semibold hover:bg-sunk',
			)}
		>
			<item.icon size={18} className="shrink-0" />
			<span
				className={cn(
					'truncate transition-[opacity,transform] duration-300',
					isOpen === false ? 'w-0 -translate-x-4 opacity-0' : 'opacity-100',
				)}
			>
				{item.label}
			</span>
		</Link>
	);
}

function NavGroupLabel({
	label,
	isOpen,
	icon: Icon,
}: {
	label: string;
	isOpen: boolean | undefined;
	icon?: LucideIcon;
}) {
	if (isOpen === false) return null;
	return (
		<div className="flex items-center gap-2.5 px-3 pb-1.5 pt-4 text-[10.5px] font-extrabold tracking-[0.08em] text-ink-faint">
			{Icon && <Icon size={16} className="shrink-0" strokeWidth={1.8} />}
			{label}
		</div>
	);
}

export function Sidebar({navItems}: SidebarProps) {
	const sidebar = useStore(useSidebarToggle, (state) => state);

	if (!sidebar) return null;
	const isOpen = sidebar.isOpen;

	const topItems = navItems.filter((item) => item.group === 'top');
	const systemItems = navItems.filter((item) => item.group === 'systems');
	const servicesSalesItems = navItems.filter(
		(item) => item.group === 'services-sales',
	);
	const inventoryItems = navItems.filter((item) => item.group === 'inventory');
	const bottomItems = navItems.filter((item) => item.group === 'bottom');

	return (
		<aside
			className={cn(
				'fixed left-0 top-[var(--titlebar-h)] z-20 h-[calc(100vh-var(--titlebar-h))] -translate-x-full lg:translate-x-0 transition-[width] ease-in-out duration-300 bg-paper border-r border-line flex flex-col px-3.5 py-[22px]',
				isOpen === false ? 'w-[90px]' : 'w-72',
			)}
		>
			<Link
				to="/dashboard"
				className="flex items-center gap-2.5 px-2 pb-[22px] pt-1"
			>
				<div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center">
					<img src="/icon.svg" alt="" className="h-full w-full" />
				</div>
				<div
					className={cn(
						'flex flex-col leading-[1.15] transition-[opacity,transform] duration-300',
						isOpen === false ? 'w-0 -translate-x-4 opacity-0' : 'opacity-100',
					)}
				>
					<span className="whitespace-nowrap text-[16px] font-extrabold tracking-[-0.02em]">
						HiveManage
					</span>
					<span className="whitespace-nowrap text-[11px] font-semibold text-ink-faint">
						Management Suite
					</span>
				</div>
			</Link>

			<nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden">
				{topItems.map((item) => (
					<NavLink key={item.key} item={item} isOpen={isOpen} />
				))}

				<NavGroupLabel label="SYSTEMS" isOpen={isOpen} />
				{systemItems.map((item) => (
					<NavLink key={item.key} item={item} isOpen={isOpen} />
				))}

				{servicesSalesItems.length > 0 && (
					<>
						<NavGroupLabel
							label="SERVICES & SALES"
							isOpen={isOpen}
							icon={Settings2}
						/>
						<div
							className={cn(
								'flex flex-col gap-0.5',
								isOpen === false ? '' : 'ml-5 border-l border-line pl-3.5',
							)}
						>
							{servicesSalesItems.map((item) => (
								<NavLink key={item.key} item={item} isOpen={isOpen} />
							))}
						</div>
					</>
				)}

				{inventoryItems.length > 0 && (
					<>
						<NavGroupLabel label="INVENTORY" isOpen={isOpen} />
						<div
							className={cn(
								'flex flex-col gap-0.5',
								isOpen === false ? '' : 'ml-5 border-l border-line pl-3.5',
							)}
						>
							{inventoryItems.map((item) => (
								<NavLink key={item.key} item={item} isOpen={isOpen} />
							))}
						</div>
					</>
				)}
			</nav>

			<div className="mt-auto flex flex-col gap-0.5 border-t border-line-soft pt-3.5">
				{bottomItems.map((item) => (
					<NavLink key={item.key} item={item} isOpen={isOpen} />
				))}
			</div>
		</aside>
	);
}
