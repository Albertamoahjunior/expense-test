import { Controller, Post, Body, Logger } from '@nestjs/common';
import { ExpenseProducerService } from './expense-producer.service';
import {
  type ReceiptProcessingRequestedEvent,
} from '../shared/events';

@Controller('expense')
export class ExpenseController {
  private readonly logger = new Logger(ExpenseController.name);

  constructor(
    private readonly expenseProducerService: ExpenseProducerService,
  ) {}

  /**
   * Endpoint to manually trigger a receipt processing requested event
   * This can be used for testing or manual processing requests
   */
  @Post('request-processing')
  async requestProcessing(@Body() data: ReceiptProcessingRequestedEvent) {
    this.logger.log('Manually triggering receipt.processing.requested event');
    
    // Set requestedAt if not provided
    if (!data.requestedAt) {
      data.requestedAt = new Date();
    }

    await this.expenseProducerService.emitReceiptProcessingRequested(data);
    
    return {
      message: 'Receipt processing requested event emitted',
      data,
    };
  }
}
