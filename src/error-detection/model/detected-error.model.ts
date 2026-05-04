export class DetectedError {
  /** Fingerprint unique : hash du message normalisé */
  fingerprint: string;
  containerName: string;
  message: string;
  firstSeenAt: Date;
  lastSeenAt: Date;
  occurrences: number;
  /** true si une alerte a déjà été envoyée dans la fenêtre TTL */
  alerted: boolean;
}
