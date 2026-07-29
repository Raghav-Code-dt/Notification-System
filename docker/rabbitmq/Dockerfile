FROM rabbitmq:3.13-management

RUN apt-get update && apt-get install -y curl \
    && curl -L -o /plugins/rabbitmq_delayed_message_exchange-3.13.0.ez https://github.com/rabbitmq/rabbitmq-delayed-message-exchange/releases/download/v3.13.0/rabbitmq_delayed_message_exchange-3.13.0.ez \
    && apt-get clean

RUN rabbitmq-plugins enable rabbitmq_delayed_message_exchange
