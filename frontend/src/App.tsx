import {Routes as Router, Route, BrowserRouter} from 'react-router-dom';
import NotFound from './pages/_auth/_not-found';
// Layouts
import MainLayout from './components/appLayout/main-layout';
import {Titlebar} from './components/appLayout/components/titlebar';
// Authentication
import AuthenticationPage from './pages/_auth/login';
// Admin
import {
	DashboardPage,
	EmployeeCreatePage,
	EmployeeUpdatePage,
	EmployeeViewPage,
} from './pages/admin';

import {SalesPosPage, SalesListPage, SalesDashboardPage} from './pages/sales';

// TODO: Sort this to each index found in root of page file index.ts
import {CreateSalesPage} from './pages/sales/systems/sales/sales-create-page';
import ViewServicePage from './pages/sales/systems/service/view-service-page';
import CustomerCreatePage from './pages/customer/customer-create-page';
import CustomerViewPage from './pages/customer/customer-view-page';
import Settings from './pages/general/settings';
import RequireRole from './modules/authentication/auth-layout';
import {NAV_SECTIONS} from './components/appLayout/data/nav-sections';
import Unauthorized from './pages/_auth/unauthorized';
import EmployeePage from './pages/admin/systems/ems/employee-page';
import ProductPage from './pages/inventory/product/prouct-page';
import InventoryViewPage from './pages/inventory/product/inventory-view-page';
import CreateProductPage from './pages/inventory/product/product-create-page';
import OrderPage from './pages/inventory/order/orders-page';
import SupplierPage from './pages/inventory/suppliers/supplier-page';
import CreateOrderPage from './pages/inventory/order/create-order-page';
import InventoryRecordCreatePage from './pages/inventory/product/inventoryView/inventory-record-create';
import CustomerDatabasePage from './pages/customer/customer-page';
import ViewOrderPage from './pages/inventory/order/order-view-page';
import SalesViewPage from './pages/sales/systems/sales/sales-view-page';
import PaymentListPage from './pages/payment/system/payment-list-page';
import ServiceListPage from './pages/sales/systems/service/service-list-page';
import CreateServicePage from './pages/sales/systems/service/create-service-page';
import CreateTaskPage from './pages/sales/systems/service/tickets/task-create';
import CreateSupplierPage from './pages/inventory/suppliers/create-supplier';
import LocationPage from './pages/inventory/locations/location-page';
import CreateLocationPage from './pages/inventory/locations/create-location';
import EditLocationPage from './pages/inventory/locations/edit-location';
import ServiceMenuPage from './pages/sales/systems/service/menu-service-page';
import JoborderListPage from './pages/sales/systems/service/joborder-list-page';
import CreateJoborderPage from './pages/sales/systems/service/create-joborder-page';
import AuditLogsPage from './pages/admin/systems/audit-logs/audit-logs-page';
import ReportsPage from './pages/admin/systems/reports/reports-page';
import TechDashboardPage from './pages/dashboards/tech-dashboard';

// Looks up the allowed roles for a sidebar section from the single source of truth
// (NAV_SECTIONS, see nav-sections.ts) rather than duplicating role arrays per route.
function rolesFor(sectionKey: string) {
	const section = NAV_SECTIONS.find((s) => s.key === sectionKey);
	if (!section) {
		throw new Error(`Unknown nav section key: ${sectionKey}`);
	}
	return section.roles;
}

function App() {
	return (
		<BrowserRouter>
			<Titlebar />
			<div className="pt-[var(--titlebar-h)]">
				<Router>
				<Route index path="/" element={<AuthenticationPage />} />
				<Route path="*" element={<NotFound />} />
				<Route path="unauthorized" element={<Unauthorized />} />

				{/* Admin Layout */}
				<Route path="admin" element={<MainLayout userType={'admin'} />}>
					<Route element={<RequireRole allowedRoles={['Admin']} />}>
						<Route path="dashboard" element={<DashboardPage />} />
						<Route path="settings" element={<Settings />} />
						<Route path="audit-logs" element={<AuditLogsPage />} />
						<Route path="reports" element={<ReportsPage />} />
						<Route path="system">
							<Route path="employee">
								<Route index element={<EmployeePage />} />
								<Route path="create" element={<EmployeeCreatePage />} />
								<Route path="update" element={<EmployeeUpdatePage />} />
								<Route path="view/:id" element={<EmployeeViewPage />} />
							</Route>

							{/* Sales */}
							<Route path="sales">
								<Route index element={<SalesPosPage />} />
								<Route path="create" element={<CreateSalesPage />} />
								<Route path="list" element={<SalesListPage />} />
								<Route path="list/view/:id" element={<SalesViewPage />} />
								<Route path="services">
									<Route index element={<ServiceListPage />} />
									<Route path="create" element={<CreateServicePage />} />
									<Route path="view/:id" element={<ViewServicePage />} />
									<Route
										path="view/:id/ticket"
										element={<CreateServicePage />}
									/>
									<Route
										path="view/:id/ticket/create"
										element={<CreateTaskPage />}
									/>
								</Route>
							</Route>

							<Route path="payments" element={<PaymentListPage />} />

							<Route path="customer">
								<Route index element={<CustomerDatabasePage />} />
								<Route path="view/:id" element={<CustomerViewPage />} />
								<Route path="create" element={<CustomerCreatePage />} />
							</Route>

							<Route path="inventory">
								<Route path="products">
									<Route index element={<ProductPage />} />
									<Route path="create" element={<CreateProductPage />} />
									<Route path="view/:id">
										<Route index element={<InventoryViewPage />} />
										<Route
											path="create"
											element={<InventoryRecordCreatePage />}
										/>

										<Route path="orders">
											<Route index element={<OrderPage />} />
											<Route path="create" element={<CreateOrderPage />} />
											<Route path="view/:id" />
										</Route>
									</Route>
								</Route>
								<Route path="orders">
									<Route index element={<OrderPage />} />
									<Route path="create" element={<CreateOrderPage />} />
									<Route path="view/:id" element={<ViewOrderPage />} />
									<Route
										path="view/product/:id"
										element={<InventoryViewPage />}
									/>
								</Route>
								<Route path="suppliers">
									<Route index element={<SupplierPage />} />
									<Route path="create" element={<CreateSupplierPage />} />
									<Route path="view/:id" />
								</Route>
								<Route path="locations">
									<Route index element={<LocationPage />} />
									<Route path="create" element={<CreateLocationPage />} />
									<Route path="edit/:id" element={<EditLocationPage />} />
								</Route>
							</Route>
						</Route>
					</Route>
				</Route>

				<Route path="tech" element={<MainLayout userType={'tech'} />}>
					<Route element={<RequireRole allowedRoles={['Tech']} />}>
						<Route path="dashboard" element={<TechDashboardPage />} />
						<Route path="settings" element={<Settings />} />
						<Route path="system">
							{/* Sales module is Admin+Sales only per nav-sections; not on Tech's sidebar */}
							<Route element={<RequireRole allowedRoles={rolesFor('sales')} />}>
								<Route path="sales">
									<Route path="create" element={<CreateSalesPage />} />
									<Route path="list" element={<SalesListPage />} />
									<Route path="list/view/:id" element={<SalesViewPage />} />
								</Route>
							</Route>
							<Route path="services">
								<Route index element={<ServiceListPage />} />
								<Route path="view/:id" element={<ViewServicePage />} />
								<Route path="create" element={<CreateServicePage />} />
								{/* Ticket */}
								<Route
									path="view/:id/tickets"
									element={<CreateServicePage />}
								/>
								<Route
									path="view/:id/tickets/create"
									element={<CreateServicePage />}
								/>
							</Route>

							<Route
								element={<RequireRole allowedRoles={rolesFor('payments')} />}
							>
								<Route path="payments" element={<PaymentListPage />} />
							</Route>

							<Route path="customer">
								<Route index element={<CustomerDatabasePage />} />
								<Route path="view/:id" element={<CustomerViewPage />} />
								<Route path="create" element={<CustomerCreatePage />} />
							</Route>

							<Route path="inventory">
								<Route
									element={<RequireRole allowedRoles={rolesFor('products')} />}
								>
									<Route path="products">
										<Route index element={<ProductPage />} />
										<Route path="create" element={<CreateProductPage />} />
										<Route path="view/:id">
											<Route index element={<InventoryViewPage />} />
											<Route
												path="create"
												element={<InventoryRecordCreatePage />}
											/>

											<Route path="orders">
												<Route index element={<OrderPage />} />
												<Route path="create" element={<CreateOrderPage />} />
												<Route path="view/:id" />
											</Route>
										</Route>
									</Route>
								</Route>
								<Route
									element={<RequireRole allowedRoles={rolesFor('orders')} />}
								>
									<Route path="orders">
										<Route index element={<OrderPage />} />
										<Route path="create" element={<CreateOrderPage />} />
										<Route path="view/:id" element={<ViewOrderPage />} />
										<Route
											path="view/product/:id"
											element={<InventoryViewPage />}
										/>
									</Route>
								</Route>
								<Route
									element={<RequireRole allowedRoles={rolesFor('suppliers')} />}
								>
									<Route path="suppliers">
										<Route index element={<SupplierPage />} />
										<Route path="create" element={<CreateSupplierPage />} />
										<Route path="view/:id" />
									</Route>
								</Route>
								<Route
									element={<RequireRole allowedRoles={rolesFor('locations')} />}
								>
									<Route path="locations">
										<Route index element={<LocationPage />} />
										<Route path="create" element={<CreateLocationPage />} />
										<Route path="edit/:id" element={<EditLocationPage />} />
									</Route>
								</Route>
							</Route>
						</Route>
					</Route>
				</Route>

				<Route path="sales" element={<MainLayout userType={'sales'} />}>
					<Route element={<RequireRole allowedRoles={['Sales']} />}>
						<Route path="dashboard" element={<SalesDashboardPage />} />
						<Route path="pos" element={<SalesPosPage />} />
						<Route path="settings" element={<Settings />} />

						<Route path="system">
							{/* Sales */}
							<Route path="sales">
								<Route path="create" element={<CreateSalesPage />} />
								<Route path="list" element={<SalesListPage />} />
								<Route path="list/view/:id" element={<SalesViewPage />} />
								{/* Job orders are the Service section (Admin+Tech); not on Sales's sidebar */}
								<Route
									element={<RequireRole allowedRoles={rolesFor('service')} />}
								>
									<Route path="joborder">
										<Route index element={<JoborderListPage />} />
										<Route path="create" element={<CreateJoborderPage />} />
										<Route path=":joborder_id" element={<ServiceListPage />} />
										<Route
											path=":joborder_id/create"
											element={<ServiceMenuPage />}
										/>
										<Route path=":joborder_id/services">
											<Route path=":service_id" element={<ViewServicePage />} />
											<Route path="create" element={<CreateServicePage />} />
											{/* Ticket */}
											<Route path="transactions/view/:id/ticket" />
											<Route
												path="transactions/view/:id/ticket/create"
												element={<CreateTaskPage />}
											/>
										</Route>
									</Route>
								</Route>

								<Route
									element={<RequireRole allowedRoles={rolesFor('payments')} />}
								>
									<Route path="payment" element={<PaymentListPage />} />
								</Route>
							</Route>
							<Route path="customer">
								<Route index element={<CustomerDatabasePage />} />
								<Route path="view/:id" element={<CustomerViewPage />} />
								<Route path="create" element={<CustomerCreatePage />} />
							</Route>

							<Route path="inventory">
								<Route path="products">
									<Route index element={<ProductPage />} />
									<Route path="create" element={<CreateProductPage />} />
									<Route path="view/:id">
										<Route index element={<InventoryViewPage />} />
										<Route
											path="create"
											element={<InventoryRecordCreatePage />}
										/>

										<Route
											element={
												<RequireRole allowedRoles={rolesFor('orders')} />
											}
										>
											<Route path="orders">
												<Route index element={<OrderPage />} />
												<Route path="create" element={<CreateOrderPage />} />
												<Route path="view/:id" />
											</Route>
										</Route>
									</Route>
								</Route>
								<Route
									element={<RequireRole allowedRoles={rolesFor('orders')} />}
								>
									<Route path="orders">
										<Route index element={<OrderPage />} />
										<Route path="create" element={<CreateOrderPage />} />
										<Route path="view/:id" element={<ViewOrderPage />} />
										<Route
											path="view/product/:id"
											element={<InventoryViewPage />}
										/>
									</Route>
								</Route>
								<Route path="suppliers">
									<Route index element={<SupplierPage />} />
									<Route path="create" element={<CreateSupplierPage />} />
									<Route path="view/:id" />
								</Route>
								<Route path="locations">
									<Route index element={<LocationPage />} />
									<Route path="create" element={<CreateLocationPage />} />
									<Route path="edit/:id" element={<EditLocationPage />} />
								</Route>
							</Route>
						</Route>
					</Route>
				</Route>
			</Router>
			</div>
		</BrowserRouter>
	);
}

export default App;
