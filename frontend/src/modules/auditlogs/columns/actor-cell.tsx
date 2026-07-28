import {EmployeeBasicInformation} from '@/modules/ems/_components/validation/employee';

interface ActorCellProps {
	performedBy?: EmployeeBasicInformation;
}

// Cycled by name so each actor gets a stable, distinct avatar tint.
const avatarTints = [
	'bg-brand-accent-soft text-brand-accent',
	'bg-success-soft text-success',
	'bg-warning-soft text-warning',
	'bg-danger-soft text-danger',
];

function initials(name: string): string {
	return name
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase())
		.join('');
}

function avatarTint(name: string): string {
	const hash = name
		.split('')
		.reduce((sum, char) => sum + char.charCodeAt(0), 0);
	return avatarTints[hash % avatarTints.length];
}

export function ActorCell({performedBy}: ActorCellProps) {
	const name = performedBy
		? `${performedBy.firstname ?? ''} ${performedBy.lastname ?? ''}`.trim()
		: 'Unknown';
	const displayName = name || 'Unknown';

	return (
		<div className="flex gap-2.5 items-center">
			<div
				className={`flex h-[26px] w-[26px] flex-shrink-0 items-center justify-center rounded-full text-[10.5px] font-extrabold ${avatarTint(displayName)}`}
			>
				{initials(displayName)}
			</div>
			<span className="text-[13px] font-bold text-ink">{displayName}</span>
		</div>
	);
}
