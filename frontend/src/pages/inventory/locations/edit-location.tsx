import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import {Skeleton} from '@/components/ui/skeleton';
import {request} from '@/api/axios';
import {Location} from '@/components/validation/location';
import {LocationForm} from '@/modules/inventory/locations/form/location-form';
import useLocationStore from '@/modules/inventory/locations/_components/use-location';

const breadcrubItems = [
	{title: 'Dashboard', link: 'admin/dashboard'},
	{title: 'Systems', link: 'admin/inventory/products'},
	{title: 'Inventory', link: 'admin/inventory/products'},
	{title: 'Locations', link: 'admin/inventory/locations'},
	{title: 'Edit', link: 'admin/inventory/locations/edit'},
];

export default function EditLocationPage() {
	const {id} = useParams();
	const {data: storedLocation} = useLocationStore();
	const [location, setLocation] = useState<Location | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (storedLocation && String(storedLocation.location_id) === id) {
			setLocation(storedLocation);
			setLoading(false);
			return;
		}

		const fetchLocation = async () => {
			const res = await request<{message: Location}>(
				'GET',
				`/api/v1/ims/location/${id}`,
			);
			setLocation(res.message);
			setLoading(false);
		};

		fetchLocation();
	}, [id, storedLocation]);

	return (
		<ContentLayout
			title={'HiveManage Management Systems'}
			subtitle="Update storage location details"
		>
			<Breadcrumbs items={breadcrubItems} />
			{loading ? (
				<Skeleton className="flex h-[300px]" />
			) : (
				<LocationForm initialData={location} />
			)}
		</ContentLayout>
	);
}
