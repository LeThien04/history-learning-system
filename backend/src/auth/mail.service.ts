import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {}

  async sendTemporaryPassword(to: string, temporaryPassword: string) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT') || 587);
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');
    const from = this.configService.get<string>('SMTP_FROM') || user;

    if (!host || !user || !pass || !from) {
      this.logger.warn(
        `SMTP chưa cấu hình. Mật khẩu tạm cho ${to}: ${temporaryPassword}`,
      );
      return { sent: false };
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to,
      subject: 'Mật khẩu mới - Lịch Sử Việt Nam',
      text:
        `Mật khẩu mới của bạn là: ${temporaryPassword}\n\n` +
        'Vui lòng đăng nhập và đổi mật khẩu ngay trong trang hồ sơ.',
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #3C1810;">
          <h2 style="color: #991B1B;">Lịch Sử Việt Nam</h2>
          <p>Mật khẩu mới của bạn là:</p>
          <p style="font-size: 20px; font-weight: 700; letter-spacing: 1px; color: #B45309;">${temporaryPassword}</p>
          <p>Vui lòng đăng nhập và đổi mật khẩu ngay trong trang hồ sơ.</p>
        </div>
      `,
    });

    return { sent: true };
  }
}
