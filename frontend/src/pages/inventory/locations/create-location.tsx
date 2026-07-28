import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import {LocationForm} from '@/modules/inventory/locations/form/location-form';

const breadcrubItems = [
	{title: 'Dashboard', link: 'admin/dashboard'},
	{title: 'Systems', link: 'admin/inventory/products'},
	{title: 'Inventory', link: 'admin/inventory/products'},
	{title: 'Locations', link: 'admin/inventory/locations'},
	{title: 'Create', link: 'admin/inventory/locations/create'},
];

export default function CreateLocationPage() {
	return (
		<ContentLayout
			title={'HiveManage Management Systems'}
			subtitle="Add a new storage location"
		>
			<Breadcrumbs items={breadcrubItems} />
			<LocationForm />
		</ContentLayout>
	);
}
