export class CreateJiraTicketDto {
  summary: string;
  description: string;
  /** Jira issue type, default 'Bug' */
  issueType?: string;
}
