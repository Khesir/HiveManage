import fs from 'fs';
import path from 'path';

import { generateUniqueFileName } from './datefns';

export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(__dirname, '../uploads');

export const UPLOAD_URL_PATH = '/uploads';

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export class StorageService {
  private static instance: StorageService;

  public static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  public async uploadImage(file: Express.Multer.File): Promise<string> {
    const uniqueFilename = generateUniqueFileName(file.originalname);
    const filePath = path.join(UPLOAD_DIR, uniqueFilename);
    await fs.promises.writeFile(filePath, file.buffer);

    const publicUrl = process.env.SERVER_PUBLIC_URL || '';
    return `${publicUrl}${UPLOAD_URL_PATH}/${uniqueFilename}`;
  }
}
