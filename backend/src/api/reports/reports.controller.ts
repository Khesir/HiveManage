import { Request, Response, NextFunction } from 'express';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { HttpStatus } from '@/lib/HttpStatus';
import { SchemaType } from '@/drizzle/schema/type';
import { ReportsService } from './reports.service';

export class ReportsController {
  private reportsService: ReportsService;

  constructor(db: PostgresJsDatabase<SchemaType>) {
    this.reportsService = new ReportsService(db);
  }

  async getTechnicianProductivity(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const data = await this.reportsService.getTechnicianProductivity();
      res.status(HttpStatus.OK.code).json({
        status: 'Success',
        message: 'Data Retrieved Successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  }
}
