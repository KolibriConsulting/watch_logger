import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { SendEmailDto } from './dto/send-email.dto';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('email.host'),
      port: this.config.get<number>('email.port'),
      secure: this.config.get<number>('email.port') === 465,
      auth: {
        user: this.config.get<string>('email.user'),
        pass: this.config.get<string>('email.pass'),
      },
    });
  }

  async send(dto: SendEmailDto): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('email.from'),
        to: dto.to,
        subject: dto.subject,
        html: dto.html,
      });
      this.logger.log(`Email sent to ${dto.to}: ${dto.subject}`);
    } catch (err) {
      this.logger.error(`Failed to send email: ${err.message}`);
      throw err;
    }
  }
}
