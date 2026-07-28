import express from 'express';

import { HttpStatus } from '@/lib/config';

import emsRoute from './ems/index';
import imsRoute from './ims/inventory.route';

import log from '@/lib/logger';
import cmsRoute from './cms/cms.route';
import smsRoute from './sales/sales.route';
import logs from './records/logs.route';
import reportsRoute from './reports/reports.route';
import paymentRoute from './payment/payment.route';
import notificationRoute from './notifications/notification/notification.route';
import { RequireRole } from '@/src/auth/rbac.middleware';
import { ROLE } from '@/src/auth/roles.constants';

const baseRoute = express.Router({ mergeParams: true });

// Employees & Accounts: Admin-only
baseRoute.use('/ems', RequireRole(ROLE.ADMIN), emsRoute);
log.info('Employee Management System endpoints ready');

// // Inventory Management System API (per-resource gating, see ims/inventory.route.ts)
baseRoute.use('/ims', imsRoute);
log.info('Inventory Management System endpoints ready');

// // Sales Management System API (per-resource gating, see sales/sales.route.ts)
baseRoute.use('/sms', smsRoute);
log.info('Sales Management System endpoints ready');

// Payments: Admin-only
baseRoute.use('/payment', RequireRole(ROLE.ADMIN), paymentRoute);
log.info('Payment endpoints ready');

// Customers: all roles
baseRoute.use('/cms', RequireRole(ROLE.ADMIN, ROLE.SALES, ROLE.TECH), cmsRoute);
log.info('Customer Managment System endpoints ready');

// Audit Logs: Admin-only
baseRoute.use('/logs', RequireRole(ROLE.ADMIN), logs);
log.info('Log Management System endpoints ready');

// Reports: Admin-only
baseRoute.use('/reports', RequireRole(ROLE.ADMIN), reportsRoute);
log.info('Reports endpoints ready');

// Notifications: all roles (each employee only ever reads their own)
baseRoute.use(
  '/notifications',
  RequireRole(ROLE.ADMIN, ROLE.SALES, ROLE.TECH),
  notificationRoute,
);
log.info('Notifications endpoints ready');

log.info('Loggings Ready');

baseRoute.get('/', (req, res) => {
  res.send({
    status: HttpStatus.OK.code,
    code: HttpStatus.OK.status,
    message: 'HiveManage Backend, v1.0.0 - All Systems Go',
  });
});

export default baseRoute;
