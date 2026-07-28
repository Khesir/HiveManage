'use client';

import {useTheme} from 'next-themes';
import {Toaster as Sonner} from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({position = 'bottom-center', ...props}: ToasterProps) => {
	const {theme = 'system'} = useTheme();

	return (
		<Sonner
			theme={theme as ToasterProps['theme']}
			position={position}
			className="toaster group"
			toastOptions={{
				classNames: {
					toast:
						'group toast group-[.toaster]:bg-neutral-900 group-[.toaster]:text-neutral-50 group-[.toaster]:border-0 group-[.toaster]:rounded-xl group-[.toaster]:shadow-lg group-[.toaster]:px-[22px] group-[.toaster]:py-[14px] group-[.toaster]:font-bold group-[.toaster]:text-[13px]',
					description: 'group-[.toast]:text-neutral-50/70',
					actionButton: 'group-[.toast]:bg-neutral-50 group-[.toast]:text-neutral-900',
					cancelButton: 'group-[.toast]:bg-neutral-50/20 group-[.toast]:text-neutral-50',
					icon: 'group-[.toast]:text-success',
				},
			}}
			{...props}
		/>
	);
};

export {Toaster};
