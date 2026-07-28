interface ActionCellProps {
	action?: string;
}

export function ActionCell({action}: ActionCellProps) {
	return (
		<span className="text-[12.5px] font-medium text-ink-soft">{action}</span>
	);
}

interface EntityCellProps {
	label: string;
}

export function EntityCell({label}: EntityCellProps) {
	return (
		<span className="rounded-full bg-sunk px-2.5 py-1 text-[11.5px] font-bold text-ink-soft">
			{label}
		</span>
	);
}

interface TimestampCellProps {
	value: string;
}

export function TimestampCell({value}: TimestampCellProps) {
	return (
		<span className="text-[12.5px] font-semibold text-ink-faint">{value}</span>
	);
}
