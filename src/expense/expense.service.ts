import { Injectable, Logger } from '@nestjs/common';
import {
  EventPattern,
  Payload,
  Ctx,
  type RmqContext,
} from '@nestjs/microservices';
import {
  ReceiptEventPattern,
  type ReceiptExtractedEvent,
  type ReceiptProcessingCompletedEvent,
  type ReceiptProcessingFailedEvent,
} from '../shared/events';
import { FileStorageService } from './storage/file-storage.service';

@Injectable()
export class ExpenseService {
  private readonly logger = new Logger(ExpenseService.name);

  constructor(private readonly fileStorageService: FileStorageService) {
    this.logger.log(
      `[INIT] ExpenseService initialized - Listening for events: ${ReceiptEventPattern.EXTRACTED}, ${ReceiptEventPattern.PROCESSING_COMPLETED}, ${ReceiptEventPattern.PROCESSING_FAILED}`,
    );
  }

  @EventPattern(ReceiptEventPattern.EXTRACTED)
  handleReceiptExtracted(
    @Payload() data: ReceiptExtractedEvent,
    @Ctx() context: RmqContext,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[CONSUME] ${ReceiptEventPattern.EXTRACTED} - ReceiptId: ${data.receiptId}, DocumentId: ${data.documentId}`,
    );
    this.logger.log(
      `[CONSUME] ${ReceiptEventPattern.EXTRACTED} - Storage: ${data.storageType}://${data.storageBucket}/${data.storageKey}`,
    );
    this.logger.log(
      `[CONSUME] ${ReceiptEventPattern.EXTRACTED} - UserId: ${data.userId}, Country: ${data.country}, ICP: ${data.icp}`,
    );
    this.logger.debug(
      `[CONSUME] ${ReceiptEventPattern.EXTRACTED} - Full event data: ${JSON.stringify(data, null, 2)}`,
    );

    try {
      // Process the extracted receipt event
      this.processReceiptExtracted(data);

      // Acknowledge the message
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.ack(originalMsg);

      const duration = Date.now() - startTime;
      this.logger.log(
        `[CONSUME] ${ReceiptEventPattern.EXTRACTED} - Successfully processed and acknowledged (${duration}ms) - ReceiptId: ${data.receiptId}`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[CONSUME] ${ReceiptEventPattern.EXTRACTED} - Error processing event (${duration}ms) - ReceiptId: ${data.receiptId}`,
        error instanceof Error ? error.stack : error,
      );
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.nack(originalMsg, false, false);
      this.logger.error(
        `[CONSUME] ${ReceiptEventPattern.EXTRACTED} - Message nacked - ReceiptId: ${data.receiptId}`,
      );
    }
  }

  @EventPattern(ReceiptEventPattern.PROCESSING_COMPLETED)
  handleReceiptProcessingCompleted(
    @Payload() data: ReceiptProcessingCompletedEvent,
    @Ctx() context: RmqContext,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[CONSUME] ${ReceiptEventPattern.PROCESSING_COMPLETED} - ReceiptId: ${data.receiptId}, DocumentId: ${data.documentId}`,
    );
    this.logger.log(
      `[CONSUME] ${ReceiptEventPattern.PROCESSING_COMPLETED} - CompletedAt: ${data.completedAt}`,
    );
    this.logger.debug(
      `[CONSUME] ${ReceiptEventPattern.PROCESSING_COMPLETED} - Full event data: ${JSON.stringify(data, null, 2)}`,
    );

    try {
      // Process the processing completed event
      this.processReceiptProcessingCompleted(data);

      // Acknowledge the message
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.ack(originalMsg);

      const duration = Date.now() - startTime;
      this.logger.log(
        `[CONSUME] ${ReceiptEventPattern.PROCESSING_COMPLETED} - Successfully processed and acknowledged (${duration}ms) - ReceiptId: ${data.receiptId}`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[CONSUME] ${ReceiptEventPattern.PROCESSING_COMPLETED} - Error processing event (${duration}ms) - ReceiptId: ${data.receiptId}`,
        error instanceof Error ? error.stack : error,
      );
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.nack(originalMsg, false, false);
      this.logger.error(
        `[CONSUME] ${ReceiptEventPattern.PROCESSING_COMPLETED} - Message nacked - ReceiptId: ${data.receiptId}`,
      );
    }
  }

  @EventPattern(ReceiptEventPattern.PROCESSING_FAILED)
  handleReceiptProcessingFailed(
    @Payload() data: ReceiptProcessingFailedEvent,
    @Ctx() context: RmqContext,
  ) {
    const startTime = Date.now();
    this.logger.warn(
      `[CONSUME] ${ReceiptEventPattern.PROCESSING_FAILED} - ReceiptId: ${data.receiptId}, DocumentId: ${data.documentId}`,
    );
    this.logger.warn(
      `[CONSUME] ${ReceiptEventPattern.PROCESSING_FAILED} - Error: ${data.error}`,
    );
    this.logger.warn(
      `[CONSUME] ${ReceiptEventPattern.PROCESSING_FAILED} - FailedAt: ${data.failedAt}`,
    );
    this.logger.debug(
      `[CONSUME] ${ReceiptEventPattern.PROCESSING_FAILED} - Full event data: ${JSON.stringify(data, null, 2)}`,
    );

    try {
      // Process the processing failed event
      this.processReceiptProcessingFailed(data);

      // Acknowledge the message
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.ack(originalMsg);

      const duration = Date.now() - startTime;
      this.logger.log(
        `[CONSUME] ${ReceiptEventPattern.PROCESSING_FAILED} - Successfully processed and acknowledged (${duration}ms) - ReceiptId: ${data.receiptId}`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[CONSUME] ${ReceiptEventPattern.PROCESSING_FAILED} - Error processing event (${duration}ms) - ReceiptId: ${data.receiptId}`,
        error instanceof Error ? error.stack : error,
      );
      const channel = context.getChannelRef();
      const originalMsg = context.getMessage();
      channel.nack(originalMsg, false, false);
      this.logger.error(
        `[CONSUME] ${ReceiptEventPattern.PROCESSING_FAILED} - Message nacked - ReceiptId: ${data.receiptId}`,
      );
    }
  }

  // Business logic methods
  private processReceiptExtracted(data: ReceiptExtractedEvent): void {
    this.logger.log(
      `[PROCESS] ${ReceiptEventPattern.EXTRACTED} - Processing receipt extracted for receiptId: ${data.receiptId}`,
    );

    // Get file information based on storage type (local or s3)
    const fileInfo = this.fileStorageService.getFileInfo(data);

    this.logger.log(
      `[PROCESS] ${ReceiptEventPattern.EXTRACTED} - File location: ${fileInfo.location}, exists: ${fileInfo.exists}`,
    );
    if (fileInfo.httpUrl) {
      this.logger.log(
        `[PROCESS] ${ReceiptEventPattern.EXTRACTED} - S3 HTTP URL: ${fileInfo.httpUrl}`,
      );
    }
    if (data.actualUserId) {
      this.logger.log(
        `[PROCESS] ${ReceiptEventPattern.EXTRACTED} - ActualUserId: ${data.actualUserId}`,
      );
    }
    if (data.sessionId) {
      this.logger.log(
        `[PROCESS] ${ReceiptEventPattern.EXTRACTED} - SessionId: ${data.sessionId}`,
      );
    }

    // Add your business logic here
    // For example: store in database, trigger further processing, etc.
  }

  private processReceiptProcessingCompleted(
    data: ReceiptProcessingCompletedEvent,
  ): void {
    this.logger.log(
      `[PROCESS] ${ReceiptEventPattern.PROCESSING_COMPLETED} - Processing completed for receiptId: ${data.receiptId}`,
    );
    this.logger.log(
      `[PROCESS] ${ReceiptEventPattern.PROCESSING_COMPLETED} - Document ID: ${data.documentId}`,
    );
    this.logger.log(
      `[PROCESS] ${ReceiptEventPattern.PROCESSING_COMPLETED} - Result: ${JSON.stringify(data.result, null, 2)}`,
    );
    this.logger.log(
      `[PROCESS] ${ReceiptEventPattern.PROCESSING_COMPLETED} - Completed at: ${data.completedAt}`,
    );

    // Add your business logic here
    // For example: update database, trigger notifications, etc.
  }

  private processReceiptProcessingFailed(
    data: ReceiptProcessingFailedEvent,
  ): void {
    this.logger.warn(
      `[PROCESS] ${ReceiptEventPattern.PROCESSING_FAILED} - Processing failed for receiptId: ${data.receiptId}`,
    );
    this.logger.warn(
      `[PROCESS] ${ReceiptEventPattern.PROCESSING_FAILED} - Error message: ${data.error}`,
    );
    this.logger.log(
      `[PROCESS] ${ReceiptEventPattern.PROCESSING_FAILED} - Document ID: ${data.documentId}`,
    );
    this.logger.log(
      `[PROCESS] ${ReceiptEventPattern.PROCESSING_FAILED} - Failed at: ${data.failedAt}`,
    );

    // Add your business logic here
    // For example: retry logic, notification, error tracking, etc.
  }
}
