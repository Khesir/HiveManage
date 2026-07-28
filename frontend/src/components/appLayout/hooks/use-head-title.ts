import {create} from 'zustand';

type Titlestore = {
	title: string;
	subtitle: string;
	setTitle: (title: string) => void;
	setSubtitle: (subtitle: string) => void;
};

const useHeaderTitle = create<Titlestore>((set) => ({
	title: '', // Initial status
	subtitle: '',
	setTitle: (title: string) => set({title}), // Update status
	setSubtitle: (subtitle: string) => set({subtitle}),
}));

export default useHeaderTitle;
