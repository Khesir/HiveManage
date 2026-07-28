import {Location} from '@/components/validation/location';
import {create} from 'zustand';

type PropsProps = {
	data: Location | null;
	setLocation: (newData: Location) => void;
	resetLocation: () => void;
};

const useLocation = create<PropsProps>((set) => ({
	data: null,
	setLocation: (newData: Location) =>
		set(() => ({
			data: newData,
		})),
	resetLocation: () =>
		set(() => ({
			data: null,
		})),
}));

export default useLocation;
