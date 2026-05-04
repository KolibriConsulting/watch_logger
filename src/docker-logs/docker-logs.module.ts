import { Module } from '@nestjs/common';
import { DockerLogsController } from './docker-logs.controller';
import { DockerLogsService } from './docker-logs.service';
import { LogMapper } from './mapper/log.mapper';

@Module({
  controllers: [DockerLogsController],
  providers: [DockerLogsService, LogMapper],
  exports: [DockerLogsService],
})
export class DockerLogsModule {}
