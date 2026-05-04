import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateJiraTicketDto } from './dto/create-jira-ticket.dto';

@Injectable()
export class JiraService {
  private readonly logger = new Logger(JiraService.name);
  private readonly baseUrl: string;
  private readonly authHeader: string;
  private readonly projectKey: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config.get<string>('jira.baseUrl');
    this.projectKey = this.config.get<string>('jira.projectKey');
    const user = this.config.get<string>('jira.user');
    const token = this.config.get<string>('jira.apiToken');
    this.authHeader = `Basic ${Buffer.from(`${user}:${token}`).toString('base64')}`;
  }

  async createTicket(dto: CreateJiraTicketDto): Promise<string> {
    const payload = {
      fields: {
        project: { key: this.projectKey },
        summary: dto.summary,
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: dto.description }],
            },
          ],
        },
        issuetype: { name: dto.issueType ?? 'Bug' },
      },
    };

    const response = await fetch(`${this.baseUrl}/rest/api/3/issue`, {
      method: 'POST',
      headers: {
        Authorization: this.authHeader,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const text = await response.text();
      this.logger.error(`Jira ticket creation failed (${response.status}): ${text}`);
      throw new Error(`Jira error ${response.status}`);
    }

    const data = await response.json();
    this.logger.log(`Jira ticket created: ${data.key}`);
    return data.key as string;
  }
}
