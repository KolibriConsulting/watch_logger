import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Interval } from '@nestjs/schedule';
import { DetectedError } from '../error-detection/model/detected-error.model';
import { ErrorDetectionService } from '../error-detection/error-detection.service';
import { DockerLogsService } from '../docker-logs/docker-logs.service';
import { EmailService } from './email/email.service';
import { JiraService } from './jira/jira.service';

@Injectable()
export class AlertService {
  private readonly logger = new Logger(AlertService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly dockerLogsService: DockerLogsService,
    private readonly errorDetectionService: ErrorDetectionService,
    private readonly emailService: EmailService,
    private readonly jiraService: JiraService,
  ) {}

  @Interval('pollLogs', 30000)
  async pollAndAlert(): Promise<void> {
    const entries = this.dockerLogsService.getBufferedEntries();

    for (const entry of entries) {
      const detected = this.errorDetectionService.process(entry);
      if (detected) {
        await this.dispatchAlert(detected);
      }
    }
  }

  private async dispatchAlert(error: DetectedError): Promise<void> {
    const to = this.config.get<string>('email.to');

    await Promise.allSettled([
      this.sendEmail(error, to),
      this.createJiraTicket(error),
    ]);
  }

  private async sendEmail(error: DetectedError, to: string): Promise<void> {
    await this.emailService.send({
      to,
      subject: `[ERROR] ${error.containerName} — ${error.message.substring(0, 80)}`,
      html: this.buildEmailHtml(error),
    });
  }

  private async createJiraTicket(error: DetectedError): Promise<void> {
    await this.jiraService.createTicket({
      summary: `[${error.containerName}] ${error.message.substring(0, 200)}`,
      description: this.buildJiraDescription(error),
      issueType: 'Bug',
    });
  }

  private buildEmailHtml(error: DetectedError): string {
    return `
      <h2>Erreur détectée dans le conteneur Docker</h2>
      <table border="1" cellpadding="6" cellspacing="0">
        <tr><th>Conteneur</th><td>${error.containerName}</td></tr>
        <tr><th>Première détection</th><td>${error.firstSeenAt.toISOString()}</td></tr>
        <tr><th>Dernière occurrence</th><td>${error.lastSeenAt.toISOString()}</td></tr>
        <tr><th>Occurrences</th><td>${error.occurrences}</td></tr>
        <tr><th>Empreinte</th><td>${error.fingerprint}</td></tr>
      </table>
      <h3>Message</h3>
      <pre style="background:#f5f5f5;padding:12px">${error.message}</pre>
    `;
  }

  private buildJiraDescription(error: DetectedError): string {
    return [
      `*Conteneur:* ${error.containerName}`,
      `*Première détection:* ${error.firstSeenAt.toISOString()}`,
      `*Dernière occurrence:* ${error.lastSeenAt.toISOString()}`,
      `*Occurrences:* ${error.occurrences}`,
      `*Empreinte:* ${error.fingerprint}`,
      '',
      '*Message d\'erreur:*',
      error.message,
    ].join('\n');
  }
}
