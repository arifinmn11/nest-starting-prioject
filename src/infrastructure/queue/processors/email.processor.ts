import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';

@Processor('email')
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  async process(job: Job): Promise<any> {
    this.logger.debug(`Processing email job: ${job.id}`);

    try {
      const { to, subject, body, template } = job.data;

      // TODO: Implement actual email sending logic
      // For now, just log the email
      this.logger.log(`Sending email to: ${to}`);
      this.logger.log(`Subject: ${subject}`);
      this.logger.debug(`Body: ${body}`);

      // Simulate email sending
      await new Promise((resolve) => setTimeout(resolve, 1000));

      this.logger.log(`Email sent successfully for job: ${job.id}`);
      return { success: true };
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`, error.stack);
      throw error;
    }
  }
}
