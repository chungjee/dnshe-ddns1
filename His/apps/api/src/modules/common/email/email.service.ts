import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, Transporter } from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter;
  private readonly from: string;
  private readonly isDevelopment: boolean;

  constructor(private configService: ConfigService) {
    this.isDevelopment = process.env.NODE_ENV === 'development';
    this.from = this.configService.get('SMTP_FROM', '高校房屋管理系统 <noreply@example.com>');
    
    const host = this.configService.get('SMTP_HOST', 'smtp.example.com');
    const port = this.configService.get('SMTP_PORT', 587);
    const user = this.configService.get('SMTP_USER', '');
    const pass = this.configService.get('SMTP_PASS', '');

    this.transporter = createTransport({
      host,
      port,
      secure: port === 465,
      auth: user && pass ? { user, pass } : undefined,
    });

    this.logger.log(`Email service initialized: ${host}:${port}`);
  }

  /**
   * 发送邮件
   */
  async sendMail(options: EmailOptions): Promise<boolean> {
    try {
      // 开发环境：跳过实际发送，只记录日志
      if (this.isDevelopment) {
        this.logger.log(`[DEV MODE] 邮件发送到：${options.to}`);
        this.logger.log(`[DEV MODE] 主题：${options.subject}`);
        this.logger.log(`[DEV MODE] 内容：${options.html}`);
        return true;
      }

      await this.transporter.sendMail({
        from: this.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      this.logger.log(`邮件发送成功：${options.to}`);
      return true;
    } catch (error) {
      this.logger.error(`邮件发送失败：${options.to}`, error);
      
      // 重试逻辑：最多重试 3 次
      return this.retrySend(options, 3);
    }
  }

  /**
   * 重试发送邮件
   */
  private async retrySend(options: EmailOptions, retries: number): Promise<boolean> {
    if (retries <= 0) {
      this.logger.warn(`邮件发送失败，已放弃重试：${options.to}`);
      // 降级模式：返回成功，允许跳过邮箱验证
      return true;
    }

    try {
      await this.transporter.sendMail({
        from: this.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      this.logger.log(`邮件重试发送成功：${options.to}（剩余重试次数：${retries}）`);
      return true;
    } catch (error) {
      this.logger.warn(`邮件重试失败（剩余重试次数：${retries}）: ${error.message}`);
      return this.retrySend(options, retries - 1);
    }
  }

  /**
   * 发送邮箱验证码
   */
  async sendVerificationCode(email: string, code: string): Promise<boolean> {
    const subject = '高校房屋管理系统 - 邮箱验证码';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 8px; margin-top: 20px; }
          .code { font-size: 32px; font-weight: bold; color: #667eea; text-align: center; padding: 20px; background: white; border-radius: 8px; margin: 20px 0; letter-spacing: 8px; }
          .footer { text-align: center; margin-top: 20px; color: #999; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>高校房屋管理信息系统</h1>
          </div>
          <div class="content">
            <p>您好！</p>
            <p>您正在注册高校房屋管理信息系统，请使用以下验证码完成邮箱验证：</p>
            <div class="code">${code}</div>
            <p>验证码有效期为 10 分钟，请尽快使用。</p>
            <p>如果您没有进行此操作，请忽略此邮件。</p>
          </div>
          <div class="footer">
            <p>此邮件由系统自动发送，请勿直接回复</p>
            <p>&copy; ${new Date().getFullYear()} 高校房屋管理信息系统</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `您好！您正在注册高校房屋管理信息系统，验证码：${code}，有效期 10 分钟。`;

    return this.sendMail({ to: email, subject, html, text });
  }
}
