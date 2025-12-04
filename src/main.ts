import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRabbitMQMicroserviceConfig } from './config/rabbitMq.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Connect RabbitMQ microservice for event consumption
  // All consumers (ExpenseService event handlers) will use the same queue: 'expense-ai-queue'
  // Connection URL: RABBITMQ_URL env var (default: 'amqp://guest:guest@localhost:5672')
  app.connectMicroservice(getRabbitMQMicroserviceConfig());

  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);

  console.log(`Application is running on: ${await app.getUrl()}`);
  console.log('RabbitMQ microservice is connected');
}
bootstrap();
