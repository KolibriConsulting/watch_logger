import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import { LogEntry, LogLevel } from '../docker-logs/model/log-entry.model';
import { DetectedError } from './model/detected-error.model';

@Injectable()
export class ErrorDetectionService {
  private readonly logger = new Logger(ErrorDetectionService.name);
  private readonly errors = new Map<string, DetectedError>();
  private readonly ttlMs: number;

  constructor(private readonly config: ConfigService) {
    this.ttlMs = this.config.get<number>('errorDedup.ttlMs');
  }

  /**
   * Analyse une entrée de log.
   * Retourne le DetectedError si c'est une nouvelle erreur à alerter, null sinon.
   */
  process(entry: LogEntry): DetectedError | null {
    if (entry.level !== LogLevel.ERROR) return null;

    const fingerprint = this.fingerprint(entry.containerName, entry.message);
    const now = new Date();

    const existing = this.errors.get(fingerprint);

    if (existing) {
      existing.occurrences += 1;
      existing.lastSeenAt = now;

      // Ré-alerte si la fenêtre TTL est expirée
      const expiredTtl = now.getTime() - existing.firstSeenAt.getTime() > this.ttlMs;
      if (expiredTtl) {
        existing.firstSeenAt = now;
        existing.alerted = false;
      }

      if (existing.alerted) return null;

      existing.alerted = true;
      return existing;
    }

    const detected = new DetectedError();
    detected.fingerprint = fingerprint;
    detected.containerName = entry.containerName;
    detected.message = entry.message;
    detected.firstSeenAt = now;
    detected.lastSeenAt = now;
    detected.occurrences = 1;
    detected.alerted = true;

    this.errors.set(fingerprint, detected);
    return detected;
  }

  getAll(): DetectedError[] {
    return Array.from(this.errors.values());
  }

  private fingerprint(containerName: string, message: string): string {
    const normalized = this.normalize(message);
    return createHash('sha1')
      .update(`${containerName}::${normalized}`)
      .digest('hex');
  }

  /** Supprime les valeurs dynamiques (timestamps, IDs, numéros) pour regrouper les erreurs similaires */
  private normalize(message: string): string {
    return message
      .replace(/\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}[\d.Z]*/g, '<ts>')
      .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<uuid>')
      .replace(/\b\d+\b/g, '<n>')
      .trim()
      .substring(0, 200);
  }
}
