import { RequestMethod } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { WsAdapter } from "@nestjs/platform-ws";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { Request, Response } from 'express';
import * as proxy from 'express-http-proxy';
import * as fs from 'fs';
import { WinstonModule, utilities } from "nest-winston";
import { setupGracefulShutdown } from "nestjs-graceful-shutdown";
import * as path from 'path';
import { join } from "path";
import * as winston from "winston";
import { AppConfig, AppModule } from "./app";

(async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get<ConfigService<AppConfig>>(ConfigService);

  setupGracefulShutdown({ app });

  // LOGGER
  app.useLogger(WinstonModule.createLogger({
    transports: new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.ms(),
        utilities.format.nestLike(config.getOrThrow('APP_NAME'), {
          colors: true,
          prettyPrint: true,
        }),
      ),
    }),
    level: process.env.LOG_LEVEL || 'debug',
  }));

  
  // Configure Application
  app.useBodyParser('urlencoded', { limit: config.get('REQUEST_LIMIT'), extended: true });
  app.useBodyParser('text', { limit: config.get('REQUEST_LIMIT') });
  app.setGlobalPrefix(config.getOrThrow('API_PREFIX'), {
    exclude: [
      { path: '/storage/*', method: RequestMethod.ALL } // Exclude local storage controller endpoints.
    ]
  });
  app.getHttpAdapter().getInstance().set('etag', false);
  app.enableCors();
  app.useWebSocketAdapter(new WsAdapter(app));

  // Configure Swagger (OpenAPI)
  const docConfig = new DocumentBuilder()
    .setTitle(config.get('APP_NAME'))
    .setVersion('')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, docConfig, {
    operationIdFactory(controllerKey, methodKey) {
      return `${methodKey}${controllerKey.replace('Controller', '')}${
        methodKey === 'list' ? 's' : ''
      }`;
    },
  });
  SwaggerModule.setup('/api', app, document, {
    swaggerOptions: {
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });
  
  fs.writeFileSync(path.join(__dirname, './api.json'), JSON.stringify(document));
  app.use('/api.json', (req: Request, res: Response) => res.status(200).sendFile(path.join(__dirname, './api.json')));

  // Serve Admin App
  if (process.env.NODE_ENV === 'production') {
    // In production mode, serve admin app from public folder.

    app
      .useStaticAssets(path.join(__dirname, '../public'), { prefix: config.getOrThrow('ADMIN_PREFIX') })
      .use(config.getOrThrow('ADMIN_PREFIX'), (req: Request, res: Response) => {
        // Respond to all non asset request with the index file in order to support spa routing.
        res.sendFile(join(__dirname, '../public/index.html'));
      });
  }
  else {
    // In development, proxy requests to the vite development server.

    app.use('/admin', proxy('http://localhost:5173', {
      proxyReqPathResolver: req => req.originalUrl
    }));
  }

  // Redirect the root route to the admin dashboard.
  app.getHttpAdapter().get('/', (req: Request, res: Response) => res.redirect('/admin'));

  // Start the server
  await app.listen(config.getOrThrow('PORT'), '0.0.0.0');
})();
