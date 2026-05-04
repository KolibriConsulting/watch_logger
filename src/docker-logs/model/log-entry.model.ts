export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  UNKNOWN = 'UNKNOWN',
}

export class LogEntry {
  containerId: string;
  containerName: string;
  timestamp: Date;
  level: LogLevel;
  message: string;
  rawLine: string;
}
