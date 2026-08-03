export const RMQ_URL =
  process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

export const QUEUES = {
  INCOMING_NOTIFICATIONS: 'incoming_notifications_queue',
  EMAIL: 'email_queue',
  SMS: 'sms_queue',
  WHATSAPP: 'whatsapp_queue',
  PUSH: 'push_queue',
  IN_APP: 'in_app_queue',
  DLQ: 'dead_letter_queue',
  PROGRESS: 'progress_queue',
};

export const EXCHANGES = {
  DELAYED_NOTIFICATIONS: 'delayed_notifications_exchange',
  CHANNEL_DISPATCH: 'channel_dispatch_exchange',
};

// Tokens used to inject the RabbitMQ clients
export const NOTIFICATION_RMQ_CLIENT = 'NOTIFICATION_RMQ_CLIENT';
