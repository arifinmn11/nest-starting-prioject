"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var EmailProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
let EmailProcessor = EmailProcessor_1 = class EmailProcessor extends bullmq_1.WorkerHost {
    logger = new common_1.Logger(EmailProcessor_1.name);
    async process(job) {
        this.logger.debug(`Processing email job: ${job.id}`);
        try {
            const { to, subject, body, template } = job.data;
            this.logger.log(`Sending email to: ${to}`);
            this.logger.log(`Subject: ${subject}`);
            this.logger.debug(`Body: ${body}`);
            await new Promise((resolve) => setTimeout(resolve, 1000));
            this.logger.log(`Email sent successfully for job: ${job.id}`);
            return { success: true };
        }
        catch (error) {
            this.logger.error(`Failed to send email: ${error.message}`, error.stack);
            throw error;
        }
    }
};
exports.EmailProcessor = EmailProcessor;
exports.EmailProcessor = EmailProcessor = EmailProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('email')
], EmailProcessor);
//# sourceMappingURL=email.processor.js.map