import { Injectable, Logger, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom, timeout } from 'rxjs';
import {
  ReceiptEventPattern,
  type ReceiptProcessingRequestedEvent,
} from '../shared/events';

@Injectable()
export class ExpenseProducerService {
  private readonly logger = new Logger(ExpenseProducerService.name);

  constructor(
    @Inject('RABBITMQ_SERVICE') private readonly client: ClientProxy,
  ) {}

  async emitReceiptProcessingRequested(
    event: ReceiptProcessingRequestedEvent,
  ): Promise<void> {
    this.logger.log(
      `[PRODUCE] Emitting ${ReceiptEventPattern.PROCESSING_REQUESTED} event to external service`,
    );
    this.logger.log(
      `[PRODUCE] ReceiptId: ${event.receiptId}, DocumentId: ${event.documentId}`,
    );
    this.logger.debug(
      `[PRODUCE] Full event data: ${JSON.stringify(event, null, 2)}`,
    );

    try {
      // emit() returns an Observable that completes when message is sent
      // Use lastValueFrom to wait for completion, with timeout
      await lastValueFrom(
        this.client
          .emit(ReceiptEventPattern.PROCESSING_REQUESTED, event)
          .pipe(timeout(5000)),
      );
      
      this.logger.log(
        `[PRODUCE] Successfully emitted ${ReceiptEventPattern.PROCESSING_REQUESTED} event to RabbitMQ - ReceiptId: ${event.receiptId}`,
      );
    } catch (error) {
      this.logger.error(
        `[PRODUCE] Failed to emit ${ReceiptEventPattern.PROCESSING_REQUESTED} event - ReceiptId: ${event.receiptId}`,
        error instanceof Error ? error.stack : error,
      );
      throw error;
    }
  }
}

