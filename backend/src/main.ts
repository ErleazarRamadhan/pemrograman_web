import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as helmetModule from 'helmet';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    ...(process.env.OBSERVE_APP_KEY && process.env.OBSERVE_APP_SECRET
      ? { instrument: ObserveInstrument }
      : {}),
  });
  // Helmet exposes different type declarations for ESM and CommonJS.
  const helmet: unknown = helmetModule.default;
  if (typeof helmet !== 'function') throw new TypeError('Invalid Helmet export');
  app.use(helmet());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const frontend = process.env.FRONTEND_URL?.trim();
  if (!frontend && process.env.NODE_ENV === 'production') {
    throw new Error('FRONTEND_URL wajib diisi di production.');
  }
  const origin = new URL(frontend || 'http://localhost:5173').origin;
  app.enableCors({ origin: [origin] });
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
