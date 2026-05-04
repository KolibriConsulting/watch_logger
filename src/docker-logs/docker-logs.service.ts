import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Dockerode from 'dockerode';
import { LogEntry, LogLevel } from './model/log-entry.model';
import { QueryLogsDto } from './dto/query-logs.dto';

@Injectable()
export class DockerLogsService implements OnModuleInit {
  private readonly logger = new Logger(DockerLogsService.name);
  private readonly docker: Dockerode;
  private readonly logBuffer = new Map<string, LogEntry[]>();

  constructor(private readonly config: ConfigService) {
    this.docker = new Dockerode({
      socketPath: this.config.get<string>('docker.socket'),
    });
  }

  onModuleInit() {
    const containers = this.config.get<string[]>('docker.watchedContainers');
    containers.forEach((name) => this.streamContainerLogs(name));
  }

  private async streamContainerLogs(containerName: string): Promise<void> {
    try {
      const containers = await this.docker.listContainers({ all: false });
      const info = containers.find((c) =>
        c.Names.some((n) => n.replace('/', '') === containerName),
      );

      if (!info) {
        this.logger.warn(`Container not found or not running: ${containerName}`);
        return;
      }

      const container = this.docker.getContainer(info.Id);
      const stream = await container.logs({
        follow: true,
        stdout: true,
        stderr: true,
        timestamps: true,
        since: Math.floor(Date.now() / 1000),
      });

      stream.on('data', (chunk: Buffer) => {
        const raw = chunk.toString('utf8').replace(/[\x00-\x08\x0b-\x1f]/g, '').trim();
        if (!raw) return;
        const entry = this.parseLine(raw, info.Id, containerName);
        this.bufferEntry(containerName, entry);
      });

      stream.on('error', (err) => {
        this.logger.error(`Stream error for ${containerName}: ${err.message}`);
      });

      stream.on('end', () => {
        this.logger.warn(`Log stream ended for ${containerName}, reconnecting in 5s`);
        setTimeout(() => this.streamContainerLogs(containerName), 5000);
      });
    } catch (err) {
      this.logger.error(`Failed to attach to ${containerName}: ${err.message}`);
      setTimeout(() => this.streamContainerLogs(containerName), 10000);
    }
  }

  private parseLine(raw: string, containerId: string, containerName: string): LogEntry {
    const entry = new LogEntry();
    entry.containerId = containerId;
    entry.containerName = containerName;
    entry.rawLine = raw;
    entry.level = this.detectLevel(raw);

    // Docker timestamps format: 2024-01-15T10:30:00.000000000Z <message>
    const tsMatch = raw.match(/^(\d{4}-\d{2}-\d{2}T[\d:.]+Z)\s(.+)$/s);
    if (tsMatch) {
      entry.timestamp = new Date(tsMatch[1]);
      entry.message = tsMatch[2].trim();
    } else {
      entry.timestamp = new Date();
      entry.message = raw;
    }

    return entry;
  }

  private detectLevel(line: string): LogLevel {
    const upper = line.toUpperCase();
    if (upper.includes('ERROR') || upper.includes('EXCEPTION') || upper.includes('FATAL')) {
      return LogLevel.ERROR;
    }
    if (upper.includes('WARN')) return LogLevel.WARN;
    if (upper.includes('INFO')) return LogLevel.INFO;
    return LogLevel.UNKNOWN;
  }

  private bufferEntry(containerName: string, entry: LogEntry): void {
    if (!this.logBuffer.has(containerName)) {
      this.logBuffer.set(containerName, []);
    }
    const buffer = this.logBuffer.get(containerName);
    buffer.push(entry);
    // Keep last 1000 entries per container
    if (buffer.length > 1000) buffer.shift();
  }

  query(dto: QueryLogsDto): LogEntry[] {
    let entries: LogEntry[] = [];

    if (dto.containerName) {
      entries = this.logBuffer.get(dto.containerName) ?? [];
    } else {
      for (const buf of this.logBuffer.values()) {
        entries = entries.concat(buf);
      }
      entries.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }

    if (dto.level) {
      entries = entries.filter((e) => e.level === dto.level);
    }

    return entries.slice(-dto.limit);
  }

  getBufferedEntries(): LogEntry[] {
    const all: LogEntry[] = [];
    for (const buf of this.logBuffer.values()) {
      all.push(...buf);
    }
    return all;
  }
}
