import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { NextFunction, Request, Response } from 'express';
import { HttpStatus } from '@/lib/HttpStatus';
import { SchemaType } from '@/drizzle/schema/type';
import { ProductLocationStockService } from './productLocationStock.service';

export class ProductLocationStockController {
  private productLocationStockService: ProductLocationStockService;

  constructor(pool: PostgresJsDatabase<SchemaType>) {
    this.productLocationStockService = new ProductLocationStockService(pool);
  }

  async getAllProductLocationStock(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const { product_id } = req.params;
    const location_id = req.query.location_id
      ? Number(req.query.location_id)
      : undefined;

    try {
      const data = await this.productLocationStockService.getStockByProduct(
        Number(product_id),
        location_id,
      );
      res.status(HttpStatus.OK.code).json({
        status: 'Success',
        message: 'Data Retrieved Successfully',
        data,
      });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ message: 'Internal Server Error' });
      next(error);
    }
  }

  async updateProductLocationStock(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const { product_id, location_id } = req.params;

    try {
      await this.productLocationStockService.upsertStock(
        Number(product_id),
        Number(location_id),
        req.body,
      );
      res.status(HttpStatus.OK.code).json({
        status: 'Success',
        message: 'Stock Updated Successfully',
      });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ status: 'Error', message: 'Internal Server Error' });
      next(error);
    }
  }
}
