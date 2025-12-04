import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ExpenseController } from './expense.controller';
import { ExpenseService } from './expense.service';
import { ExpenseProducerService } from './expense-producer.service';
import { FileStorageService } from './storage/file-storage.service';
import { getRabbitMQConfig } from '../config/env.config';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RABBITMQ_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: [getRabbitMQConfig().url],
          // Use exchange for publishing - this avoids reply queue issues
          // The external service should bind receipt_events queue to this exchange
          exchange: getRabbitMQConfig().producerExchange || 'receipt_exchange',
          exchangeType: 'topic',
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
  ],
  controllers: [ExpenseController],
  providers: [ExpenseService, ExpenseProducerService, FileStorageService],
  exports: [ExpenseService, ExpenseProducerService, FileStorageService],
})
export class ExpenseModule {}
