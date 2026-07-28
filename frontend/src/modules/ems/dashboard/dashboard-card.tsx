import {LucideIcon} from 'lucide-react';

const ICON_TINT_CLASSES: Record<'accent' | 'success' | 'warning', string> = {
	accent: 'bg-brand-accent-soft text-brand-accent',
	success: 'bg-success-soft text-success',
	warning: 'bg-warning-soft text-warning',
};

export interface DashboardCardProps {
	label: string;
	icon: LucideIcon;
	duration: string;
	value: string;
	iconVariant?: keyof typeof ICON_TINT_CLASSES;
	dark?: boolean;
}

export function DashboardCard({
	label,
	icon: Icon,
	duration,
	value,
	iconVariant = 'accent',
	dark = false,
}: DashboardCardProps) {
	return (
		<div
			className={
				dark
					? 'flex flex-col gap-4 rounded-2xl border border-neutral-900 bg-neutral-900 p-5 shadow-lg'
					: 'flex flex-col gap-4 rounded-2xl border border-line bg-paper p-5 shadow-sm'
			}
		>
			<div className="flex items-center justify-between">
				<div
					className={
						dark
							? 'flex h-[38px] w-[38px] items-center justify-center rounded-[11px] bg-white/10'
							: `flex h-[38px] w-[38px] items-center justify-center rounded-[11px] ${ICON_TINT_CLASSES[iconVariant]}`
					}
				>
					<Icon
						className={
							dark ? 'h-[19px] w-[19px] text-neutral-50' : 'h-[19px] w-[19px]'
						}
						strokeWidth={1.8}
					/>
				</div>
				<span
					className={
						dark
							? 'rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-neutral-50/60'
							: 'rounded-full bg-sunk px-2.5 py-1 text-[11px] font-bold text-ink-faint'
					}
				>
					{duration}
				</span>
			</div>
			<div>
				<div
					className={
						dark
							? 'text-[28px] font-extrabold tracking-tight text-neutral-50'
							: 'text-[28px] font-extrabold tracking-tight text-ink'
					}
				>
					{value}
				</div>
				<div
					className={
						dark
							? 'mt-0.5 text-[12.5px] font-semibold text-neutral-50/65'
							: 'mt-0.5 text-[12.5px] font-semibold text-ink-soft'
					}
				>
					{label}
				</div>
			</div>
		</div>
	);
}
