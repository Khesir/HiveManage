import { Router } from 'express';
import { validateRequest } from '@/src/middlewares';
import { db } from '@/drizzle/pool';
import { ProductLocationStockController } from './productLocationStock.controller';
import { validateStockLocationID } from './productLocationStock.middleware';
import { UpdateProductLocationStock } from './productLocationStock.model';

const productLocationStockRoute = Router({ mergeParams: true });
const productLocationStockController = new ProductLocationStockController(db);

productLocationStockRoute.get(
  '/',
  productLocationStockController.getAllProductLocationStock.bind(
    productLocationStockController,
  ),
);

productLocationStockRoute.put(
  '/:location_id',
  [
    validateStockLocationID,
    validateRequest({ body: UpdateProductLocationStock }),
  ],
  productLocationStockController.updateProductLocationStock.bind(
    productLocationStockController,
  ),
);

export default productLocationStockRoute;
