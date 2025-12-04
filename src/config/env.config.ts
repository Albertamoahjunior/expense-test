export interface RabbitMQConfig {
  url: string;
  queue: string;
  exchange?: string;
  prefetchCount?: number;
  producerExchange?: string;
}

export const getRabbitMQConfig = (): RabbitMQConfig => {
  return {
    url: process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
    queue: process.env.RABBITMQ_QUEUE || 'expense-ai-queue',
    exchange: process.env.RABBITMQ_EXCHANGE || 'receipt_exchange',
    producerExchange: process.env.RABBITMQ_PRODUCER_EXCHANGE || 'receipt_exchange',
    prefetchCount: parseInt(process.env.RABBITMQ_PREFETCH_COUNT || '10', 10),
  };
};
