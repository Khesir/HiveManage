import { HttpStatus } from '@/lib/HttpStatus';
import { Request, Response, NextFunction } from 'express';
import { LocationService } from './location.service';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { SchemaType } from '@/drizzle/schema/type';
import { getAccessibleLocationIds } from '@/lib/locationAccess';

export class LocationController {
  private locationService: LocationService;

  constructor(pool: PostgresJsDatabase<SchemaType>) {
    this.locationService = new LocationService(pool);
  }

  async getAllLocation(req: Request, res: Response, next: NextFunction) {
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = parseInt(req.query.offset as string) || 0;
    const no_pagination = req.query.no_pagination === 'true';
    try {
      const allowedLocationIds = await getAccessibleLocationIds(req.auth);
      const data = await this.locationService.getAllLocation(
        limit,
        offset,
        no_pagination,
        allowedLocationIds,
      );
      res.status(HttpStatus.OK.code).json({
        status: 'Success',
        message: 'Data Retrieved Successfully',
        total_data: data.totalData,
        limit: limit,
        offset: offset,
        data: data.result,
      });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ message: 'Internal Server Error ' });
      next(error);
    }
  }

  async getLocationById(req: Request, res: Response, next: NextFunction) {
    try {
      const { location_id } = req.params;
      const data = await this.locationService.getLocationById(
        Number(location_id),
      );
      res.status(200).json({ message: data });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ message: 'Internal Server Error ' });
      next(error);
    }
  }

  async createLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, address, status } = req.body;

      await this.locationService.createLocation({ name, address, status });
      res
        .status(HttpStatus.CREATED.code)
        .json({ status: 'Success', message: 'Successfully Created Location ' });
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR.code).json({
        status: 'Error ',
        message: 'Internal Server Error',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR.code,
      });
      next(error);
    }
  }

  async updateLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const { location_id } = req.params;
      const { name, address, status } = req.body;

      await this.locationService.updateLocation(
        { name, address, status },
        Number(location_id),
      );
      res
        .status(HttpStatus.OK.code)
        .json({ status: 'Success', message: 'Location Updated Successfully ' });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ status: 'Error', message: 'Internal Server Error ' });
      next(error);
    }
  }

  async deleteLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const { location_id } = req.params;
      await this.locationService.deleteLocation(Number(location_id));
      res.status(200).json({
        status: 'Success',
        message: `Location ID:${location_id} is deleted Successfully`,
      });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ status: 'Error', message: 'Internal Server Error' });
      next(error);
    }
  }
}
