import { Transport, type MicroserviceOptions } from '@nestjs/microservices';
import { getRabbitMQConfig } from './env.config';

export const getRabbitMQMicroserviceConfig = (): MicroserviceOptions => {
  const config = getRabbitMQConfig();

  return {
    transport: Transport.RMQ,
    options: {
      urls: [config.url],
      // Explicitly set the queue name - ALL event patterns will use this single queue
      // Without an exchange, NestJS will bind all @EventPattern handlers to this queue
      queue: config.queue,
      queueOptions: {
        durable: true,
        // Manual acknowledgment (noAck: false) - messages must be explicitly acked/nacked
        // This is the default behavior in NestJS, but we make it explicit
        // Message TTL: 3600000ms = 1 hour (must match existing queue configuration)
        arguments: {
          'x-message-ttl': 3600000,
        },
      },
      prefetchCount: config.prefetchCount,
      socketOptions: {
        // Heartbeat interval in seconds
        heartbeatIntervalInSeconds: 60,
        // Reconnect time in milliseconds
        reconnectTimeInSeconds: 5,
      },
    },
  };
};
