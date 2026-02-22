import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as fs from 'fs';
import * as path from 'path';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const uploadPath = path.join(process.cwd(), 'uploads');

  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath);
  }

  app.use('/uploads', express.static(uploadPath));

  await app.listen(3000, '0.0.0.0');
}
void bootstrap();
