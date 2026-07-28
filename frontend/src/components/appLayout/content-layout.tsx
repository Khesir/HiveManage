import {useEffect} from 'react';
import useHeaderTitle from './hooks/use-head-title';

interface ContentLayoutProps {
	title: string;
	subtitle?: string;
	children: React.ReactNode;
}

export function ContentLayout({title, subtitle, children}: ContentLayoutProps) {
	const {setTitle, setSubtitle} = useHeaderTitle();
	useEffect(() => {
		setTitle(title);
		setSubtitle(subtitle ?? '');
	}, [title, subtitle]);
	return (
		<div>
			<div className="pt-8 pb-8 px-4 sm:px-8">{children}</div>
		</div>
	);
}
