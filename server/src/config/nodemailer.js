import nodemailer from 'nodemailer';
import { env } from './env.js';
import { logger } from '../utils/logger.util.js';

export const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST || 'smtp.mailtrap.io',
  port: Number(env.SMTP_PORT) || 2525,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS
  }
});

export const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"RoadRescue Connect" <${env.EMAIL_FROM || 'noreply@roadrescue.com'}>`,
      to,
      subject,
      html
    });
    logger.info(`Message sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Email sending failed', error);
  }
};