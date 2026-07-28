import { Router } from 'express';
import productRoute from './product/product.route';
import categoryRoute from './category/category.route';
import supplierRoute from './supplier/supplier.route';
import orderRoute from './order/order.route';
import productSuppplierRoute from './product/productSupplier/productSupplier.route';
import orderitemsRoute from './order/orderitem/orderitem.route';
import orderlogRoute from './order/orderitem/OrderTransLogs/OTL.route';
import locationRoute from './location/location.route';
import { RequireRole } from '@/src/auth/rbac.middleware';
import { ROLE } from '@/src/auth/roles.constants';

const imsRoute = Router({ mergeParams: true });

// Suppliers: Admin + Sales
imsRoute.use('/supplier', RequireRole(ROLE.ADMIN, ROLE.SALES), supplierRoute);
// Orders: Admin-only
imsRoute.use('/order', RequireRole(ROLE.ADMIN), orderRoute);
imsRoute.use('/order-product', RequireRole(ROLE.ADMIN), orderitemsRoute);

// Products: Admin + Sales
imsRoute.use('/product', RequireRole(ROLE.ADMIN, ROLE.SALES), productRoute);
imsRoute.use(
  '/productSupplier',
  RequireRole(ROLE.ADMIN, ROLE.SALES),
  productSuppplierRoute,
);

imsRoute.use('/category', RequireRole(ROLE.ADMIN, ROLE.SALES), categoryRoute);

// Locations: viewable by Admin + Sales + Tech; create/update/delete is
// further restricted to Admin-only inside location.route.ts.
imsRoute.use(
  '/location',
  RequireRole(ROLE.ADMIN, ROLE.SALES, ROLE.TECH),
  locationRoute,
);

// Order logs: Admin-only (audit trail for orders)
imsRoute.use('/orderlogs', RequireRole(ROLE.ADMIN), orderlogRoute);
export default imsRoute;
