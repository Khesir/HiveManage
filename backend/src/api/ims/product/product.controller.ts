import { HttpStatus } from '@/lib/HttpStatus';
import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js/driver';
import { SchemaType } from '@/drizzle/schema/type';
import { canAccessLocation } from '@/lib/locationAccess';

export class ProductController {
  private productService: ProductService;

  constructor(pool: PostgresJsDatabase<SchemaType>) {
    this.productService = new ProductService(pool);
  }

  async getAllProduct(req: Request, res: Response, next: NextFunction) {
    const sort = (req.query.sort as string) || 'asc';
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = parseInt(req.query.offset as string) || 0;
    const product_name = (req.query.product_name as string) || undefined;
    const category_id = parseInt(req.query.category_id as string) || undefined;
    const status = (req.query.status as string) || undefined;
    const is_rent = req.query.is_rent === 'true';
    const is_service = req.query.is_service === 'true';
    const no_pagination = req.query.no_pagination === 'true';
    const location_id = req.query.location_id
      ? Number(req.query.location_id)
      : undefined;
    try {
      if (
        location_id !== undefined &&
        !(await canAccessLocation(req.auth, location_id))
      ) {
        res
          .status(403)
          .json({ message: 'Forbidden: not assigned to this location' });
        return;
      }
      const data = await this.productService.getAllProduct(
        sort,
        limit,
        offset,
        product_name,
        category_id,
        status,
        is_rent,
        is_service,
        no_pagination,
        location_id,
      );

      res.status(HttpStatus.OK.code).json({
        status: 'Success',
        message: 'Data Retrieved Successfully',
        total_data: data.totalData,
        limit: limit,
        offset: offset,
        data: data.productWithDetails,
      });
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR.code).json({
        message: 'Internal Server Error',
      });
      next(error);
    }
  }

  async getProductById(req: Request, res: Response, next: NextFunction) {
    try {
      const { product_id } = req.params;
      const data = await this.productService.getProductById(Number(product_id));
      res.status(200).json({ data: data });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ message: 'Internal Server Error ' });
      next(error);
    }
  }

  async createProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        name,
        sku,
        is_serialize,
        status,
        product_categories,
        product_details,
        re_order_level,
        selling_price,
        total_quantity,
        sale_quantity,
        service_quantity,
        rent_quantity,
        damage_quantity,
        sold_quantity,
        user,
      } = req.body;

      await this.productService.createProduct(
        {
          name,
          sku,
          is_serialize,
          status,
          product_categories,
          product_details,
          re_order_level,
          selling_price,
          total_quantity,
          sale_quantity,
          service_quantity,
          rent_quantity,
          damage_quantity,
          sold_quantity,
          user,
        },
        req.file,
      );

      res
        .status(HttpStatus.CREATED.code)
        .json({ status: 'Success', message: 'Successfully Created Product' });
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR.code).json({
        status: 'Error',
        message: 'Internal Server Error',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR.code,
      });
      next(error);
    }
  }

  async updateProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { product_id } = req.params;
      const {
        name,
        sku,
        is_serialize,
        status,
        product_categories,
        product_details,
        re_order_level,
        selling_price,
        total_quantity,
        sale_quantity,
        service_quantity,
        rent_quantity,
        damage_quantity,
        sold_quantity,
        user,
      } = req.body;
      await this.productService.updateProduct(
        {
          name,
          sku,
          is_serialize,
          status,
          product_categories,
          product_details,
          re_order_level,
          selling_price,
          total_quantity,
          sale_quantity,
          service_quantity,
          rent_quantity,
          damage_quantity,
          sold_quantity,
          user,
        },
        req.file,
        Number(product_id),
      );
      res
        .status(HttpStatus.OK.code)
        .json({ status: 'Success', message: 'Product Updated Successfully ' });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ status: 'Error', message: 'Internal Server Error ' });
      next(error);
    }
  }

  async deleteProduct(req: Request, res: Response, next: NextFunction) {
    try {
      const { product_id } = req.params;
      await this.productService.deleteProduct(Number(product_id));
      res.status(200).json({
        status: 'Success',
        message: `Product ID:${product_id} is deleted Successfully`,
      });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ status: 'Error', message: 'Internal Server Error' });
      next(error);
    }
  }
}
