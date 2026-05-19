import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // เปิด CORS ให้ frontend เรียกได้
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // เปลี่ยนพอร์ตเป็น 3333 
  await app.listen(3333);
  console.log('🚀 Nest Backend running at http://localhost:3333');
}
bootstrap();