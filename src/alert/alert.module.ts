import { Module } from '@nestjs/common';
import { AlertService } from './alert.service';
import { EmailService } from './email/email.service';
import { JiraService } from './jira/jira.service';
import { DockerLogsModule } from '../docker-logs/docker-logs.module';
import { ErrorDetectionModule } from '../error-detection/error-detection.module';

@Module({
  imports: [DockerLogsModule, ErrorDetectionModule],
  providers: [AlertService, EmailService, JiraService],
})
export class AlertModule {}
