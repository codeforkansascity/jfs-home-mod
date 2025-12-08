import { CommandFactory } from "nest-commander";
import { WinstonModule, utilities } from "nest-winston";
import * as winston from "winston";
import { AppCommandModule } from "./app";

async function bootstrap() {
  await CommandFactory.run(AppCommandModule, WinstonModule.createLogger({
    transports: new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.ms(),
        utilities.format.nestLike('app', {
          colors: true,
          prettyPrint: true,
        }),
      ),
    }),
    level: process.env.LOG_LEVEL || 'debug',
  }));
}

bootstrap();