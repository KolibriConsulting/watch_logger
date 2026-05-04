import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import configuration from './config/configuration';
import { validationSchema } from './config/validation.schema';
import { DockerLogsModule } from './docker-logs/docker-logs.module';
import { ErrorDetectionModule } from './error-detection/error-detection.module';
import { AlertModule } from './alert/alert.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
    }),
    ScheduleModule.forRoot(),
    DockerLogsModule,
    ErrorDetectionModule,
    AlertModule,
  ],
})
export class AppModule {}
