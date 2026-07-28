import { Router } from 'express';
import { db } from '@/drizzle/pool';
import { ReportsController } from './reports.controller';

const reportsRoute = Router({ mergeParams: true });
const reportsController = new ReportsController(db);

reportsRoute.get(
  '/technician-productivity',
  reportsController.getTechnicianProductivity.bind(reportsController),
);

export default reportsRoute;
