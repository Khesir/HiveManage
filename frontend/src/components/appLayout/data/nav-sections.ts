import {
	Tag,
	Users,
	Settings,
	LayoutGrid,
	LucideIcon,
	UserSquareIcon,
	ShoppingBag,
	BoxesIcon,
	BoxIcon,
	MapPin,
	Banknote,
	ShoppingCart,
	Scroll,
	FileText,
	ClipboardList,
} from 'lucide-react';
import {Group} from './menu-admin';

// Role is the backend authz boundary (see docs/adr/0002-role-as-backend-authz-boundary.md).
// This is the ONLY table that decides sidebar section visibility per role — it mirrors the
// RBAC gating table from issues/qa/002-backend-rbac-middleware.md exactly, so frontend nav
// visibility and backend enforcement don't drift apart.
export type AppRole = 'Admin' | 'Sales' | 'Tech';

// Purely a rendering hint for the sidebar layout (top ungrouped items, the
// un-indented "SYSTEMS" items, the two indented sub-groups, and the
// bottom-pinned items) — see docs/design/HiveManage-Redesign.dc.html lines 61-271.
// It does not affect role gating; `roles`/`href` below remain the single
// source of truth for that.
export type NavGroup =
	| 'top'
	| 'systems'
	| 'services-sales'
	| 'inventory'
	| 'bottom';

type NavSection = {
	key: string;
	label: string;
	icon: LucideIcon;
	roles: AppRole[];
	group: NavGroup;
	// Per-role destination, since the app keeps separate route trees per role
	// (/admin, /sales, /tech). A role missing from this map has nowhere to go yet
	// even though it's allowed to see the section (see issue-004 Flagged notes).
	href: Partial<Record<AppRole, string>>;
};

export const NAV_SECTIONS: NavSection[] = [
	{
		key: 'dashboard',
		label: 'Dashboard',
		icon: LayoutGrid,
		roles: ['Admin', 'Sales', 'Tech'],
		group: 'top',
		href: {
			Admin: '/admin/dashboard',
			Sales: '/sales/dashboard',
			Tech: '/tech/dashboard',
		},
	},
	{
		key: 'pos',
		label: 'Point of Sale',
		icon: ShoppingCart,
		roles: ['Admin', 'Sales'],
		group: 'top',
		href: {
			Admin: '/admin/system/sales',
			Sales: '/sales/pos',
		},
	},
	{
		key: 'employees',
		label: 'Employees & Accounts',
		icon: UserSquareIcon,
		roles: ['Admin'],
		group: 'systems',
		href: {
			Admin: '/admin/system/employee',
		},
	},
	{
		key: 'customers',
		label: 'Customers',
		icon: Users,
		roles: ['Admin', 'Sales', 'Tech'],
		group: 'systems',
		href: {
			Admin: '/admin/system/customer',
			Sales: '/sales/system/customer',
			Tech: '/tech/system/customer',
		},
	},
	{
		key: 'sales',
		label: 'Sales',
		icon: Tag,
		roles: ['Admin', 'Sales'],
		group: 'services-sales',
		href: {
			Admin: '/admin/system/sales/list',
			Sales: '/sales/system/sales/list',
		},
	},
	{
		key: 'service',
		label: 'Service',
		icon: Scroll,
		roles: ['Admin', 'Tech'],
		group: 'services-sales',
		href: {
			Admin: '/admin/system/sales/services',
			Tech: '/tech/system/services',
		},
	},
	{
		key: 'payments',
		label: 'Payments',
		icon: Banknote,
		roles: ['Admin'],
		group: 'services-sales',
		href: {
			Admin: '/admin/system/payments',
		},
	},
	{
		key: 'products',
		label: 'Products',
		icon: BoxIcon,
		roles: ['Admin', 'Sales'],
		group: 'inventory',
		href: {
			Admin: '/admin/system/inventory/products',
			Sales: '/sales/system/inventory/products',
		},
	},
	{
		key: 'orders',
		label: 'Orders',
		icon: BoxesIcon,
		roles: ['Admin'],
		group: 'inventory',
		href: {
			Admin: '/admin/system/inventory/orders',
		},
	},
	{
		key: 'suppliers',
		label: 'Suppliers',
		icon: ShoppingBag,
		roles: ['Admin', 'Sales'],
		group: 'inventory',
		href: {
			Admin: '/admin/system/inventory/suppliers',
			Sales: '/sales/system/inventory/suppliers',
		},
	},
	{
		key: 'locations',
		label: 'Locations',
		icon: MapPin,
		roles: ['Admin', 'Sales', 'Tech'],
		group: 'bottom',
		href: {
			Admin: '/admin/system/inventory/locations',
			Sales: '/sales/system/inventory/locations',
			Tech: '/tech/system/inventory/locations',
		},
	},
	{
		key: 'reports',
		label: 'Reports',
		icon: FileText,
		roles: ['Admin'],
		group: 'bottom',
		href: {
			Admin: '/admin/reports',
		},
	},
	{
		key: 'audit-logs',
		label: 'Audit Logs',
		icon: ClipboardList,
		roles: ['Admin'],
		group: 'bottom',
		href: {
			Admin: '/admin/audit-logs',
		},
	},
	{
		key: 'settings',
		label: 'Settings',
		icon: Settings,
		roles: ['Admin', 'Sales', 'Tech'],
		group: 'bottom',
		href: {
			Admin: '/admin/settings',
			Sales: '/sales/settings',
			Tech: '/tech/settings',
		},
	},
];

export type NavItem = {
	key: string;
	label: string;
	icon: LucideIcon;
	href: string;
	active: boolean;
	group: NavGroup;
};

// Sidebar rendering source: same gating table as getMenuListForRole below,
// grouped for the design's layout (docs/design/HiveManage-Redesign.dc.html).
export function getNavItemsForRole(role: AppRole, pathname: string): NavItem[] {
	return NAV_SECTIONS.filter((section) => section.roles.includes(role))
		.map((section) => {
			const href = section.href[role];
			if (!href) return null;
			return {
				key: section.key,
				label: section.label,
				icon: section.icon,
				href,
				active: pathname === href || pathname.startsWith(`${href}/`),
				group: section.group,
			};
		})
		.filter((item): item is NonNullable<typeof item> => item !== null);
}

export function getMenuListForRole(role: AppRole, pathname: string): Group[] {
	const menus = NAV_SECTIONS.filter((section) => section.roles.includes(role))
		.map((section) => {
			const href = section.href[role];
			if (!href) return null;
			return {
				href,
				label: section.label,
				icon: section.icon,
				active: pathname === href || pathname.startsWith(`${href}/`),
				submenus: [],
			};
		})
		.filter((menu): menu is NonNullable<typeof menu> => menu !== null);

	return [{groupLabel: '', menus}];
}
