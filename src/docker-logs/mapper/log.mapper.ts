import { Injectable } from '@nestjs/common';
import { LogEntry } from '../model/log-entry.model';
import { LogEntryResponse, LogEntriesResponse } from '../response/log-entry.response';

@Injectable()
export class LogMapper {
  toResponse(entry: LogEntry): LogEntryResponse {
    const response = new LogEntryResponse();
    response.containerId = entry.containerId;
    response.containerName = entry.containerName;
    response.timestamp = entry.timestamp.toISOString();
    response.level = entry.level;
    response.message = entry.message;
    return response;
  }

  toListResponse(entries: LogEntry[]): LogEntriesResponse {
    const list = new LogEntriesResponse();
    list.total = entries.length;
    list.entries = entries.map((e) => this.toResponse(e));
    return list;
  }
}
