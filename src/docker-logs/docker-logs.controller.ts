import { Controller, Get, Query } from '@nestjs/common';
import { DockerLogsService } from './docker-logs.service';
import { QueryLogsDto } from './dto/query-logs.dto';
import { LogMapper } from './mapper/log.mapper';
import { LogEntriesResponse } from './response/log-entry.response';

@Controller('docker-logs')
export class DockerLogsController {
  constructor(
    private readonly dockerLogsService: DockerLogsService,
    private readonly logMapper: LogMapper,
  ) {}

  @Get()
  getLogs(@Query() query: QueryLogsDto): LogEntriesResponse {
    const entries = this.dockerLogsService.query(query);
    return this.logMapper.toListResponse(entries);
  }

  @Get('errors')
  getErrors(@Query('containerName') containerName?: string): LogEntriesResponse {
    const query = new QueryLogsDto();
    query.containerName = containerName;
    query.level = undefined;
    const entries = this.dockerLogsService.query(query).filter(
      (e) => e.level === 'ERROR' as any,
    );
    return this.logMapper.toListResponse(entries);
  }
}
