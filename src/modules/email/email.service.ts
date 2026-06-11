import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendEmail(
    email: string,
    subject: string,
    template: 'welcome' | 'reset-password' | 'resend-otp',
    context: Record<string, string>,
  ) {
    await this.mailerService.sendMail({
      to: email,
      subject: subject,
      template: template,
      context: {
        ...context,
      },
    });
  }
}

// PAssword: Mail1125Api.done
// name: destiny effiong
