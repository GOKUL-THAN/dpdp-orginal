import 'reflect-metadata';
import express, { Request, Response } from 'express';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from '../apps/api/src/app.module';

const expressApp = express();
let applicationReady: Promise<express.Application> | undefined;

async function createApplication(): Promise<express.Application> {
  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
    { logger: ['error', 'warn', 'log'] },
  );

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  expressApp.use(
    express.static(join(process.cwd(), 'apps', 'admin-web', 'public'), {
      index: 'index.html',
    }),
  );

  await app.init();
  return expressApp;
}

export default async function handler(
  request: Request,
  response: Response,
): Promise<void> {
  applicationReady ??= createApplication();
  const application = await applicationReady;
  application(request, response);
}
