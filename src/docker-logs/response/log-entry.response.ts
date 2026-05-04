import { LogLevel } from '../model/log-entry.model';

export class LogEntryResponse {
  containerId: string;
  containerName: string;
  timestamp: string;
  level: LogLevel;
  message: string;
}

export class LogEntriesResponse {
  total: number;
  entries: LogEntryResponse[];
}
