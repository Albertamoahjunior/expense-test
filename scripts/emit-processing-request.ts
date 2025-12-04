import { NestFactory } from '@nestjs/core';
import { ExpenseModule } from '../src/expense/expense.module';
import { ExpenseProducerService } from '../src/expense/expense-producer.service';
import type { ReceiptProcessingRequestedEvent } from '../src/shared/events';

/**
 * Script to emit a receipt processing requested event
 * Usage:
 *   pnpm ts-node scripts/emit-processing-request.ts
 *   pnpm ts-node scripts/emit-processing-request.ts --receiptId=123 --documentId=456
 * Or with environment variables:
 *   RABBITMQ_URL=amqp://localhost:5672 pnpm ts-node scripts/emit-processing-request.ts
 */
async function main() {
  // Parse command line arguments
  const args = process.argv.slice(2);
  const eventData: Partial<ReceiptProcessingRequestedEvent> = {};

  args.forEach((arg) => {
    if (arg.startsWith('--')) {
      const [key, value] = arg.substring(2).split('=');
      if (key && value) {
        eventData[key as keyof ReceiptProcessingRequestedEvent] = value as any;
      }
    }
  });

  // Create NestJS application context
  const app = await NestFactory.createApplicationContext(ExpenseModule, {
    logger: ['log', 'error', 'warn'],
  });

  // Get the producer service
  const producerService = app.get(ExpenseProducerService);

  // Default event data (can be overridden by command line args)
  const defaultEvent: ReceiptProcessingRequestedEvent = {
    receiptId: eventData.receiptId || `receipt-${Date.now()}`,
    documentId: eventData.documentId || `doc-${Date.now()}`,
    storageKey: eventData.storageKey || 'receipts/2024/01/sample-receipt.pdf',
    storageType: (eventData.storageType as 'local' | 's3') || 'local',
    storageBucket: eventData.storageBucket || 'receipt-bucket',
    fileName: eventData.fileName || 'sample-receipt.pdf',
    userId: eventData.userId || 'user-123',
    country: eventData.country || 'US',
    icp: eventData.icp || 'icp-123',
    documentReader: eventData.documentReader || 'tesseract',
    requestedAt: new Date(),
  };

  // Merge with provided args
  const finalEvent: ReceiptProcessingRequestedEvent = {
    ...defaultEvent,
    ...eventData,
    requestedAt: eventData.requestedAt
      ? new Date(eventData.requestedAt)
      : defaultEvent.requestedAt,
  };

  console.log('Emitting receipt processing requested event...');
  console.log('Event data:', JSON.stringify(finalEvent, null, 2));

  try {
    // Emit the event
    await producerService.emitReceiptProcessingRequested(finalEvent);
    console.log('✅ Event emitted successfully!');
  } catch (error) {
    console.error('❌ Failed to emit event:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
