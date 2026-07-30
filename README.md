# Notification System Project

## Overview
A scalable, event-driven notification system built as a NestJS monorepo. It manages the delivery of notifications across various channels including In-app, Email, SMS, WhatsApp, and Push notifications.

## System Architecture

Below is the high-level architecture diagram detailing the workflow of notification requests, processing, and delivery through specialized workers:

![Notification Architecture](./image.png)

### The Workflow

As shown in the architecture diagram, the system is designed to handle high-throughput traffic and ensure resilient delivery:

1. **Request Intake (API Gateway)**: 
   Incoming requests hit the API Gateway, which serves two primary functions:
   - Registers the notification into the database via the **Notification Progress Service** with a `PENDING` status.
   - Pushes the notification payload as JSON to the main **RabbitMQ Queue** to safely buffer incoming heavy traffic.

2. **Core Processing (Notification Orchestrator)**:
   The orchestrator acts as the central brain. It consumes messages from the main queue and prepares them for delivery:
   - **Credentials & Preferences**: It checks the **User Table** (accelerated by **Cache**) to ensure the user hasn't opted out of the channel (`NotPreferred: {email, sms}`).
   - **Content Generation**: It retrieves the message format from the **Template Table** (also cached) to construct the final payload.
   - **Routing**: Emits specific events to dedicated channel queues (Email, SMS, Whatsapp, Push Notification).

3. **Delivery (Channel Workers)**:
   Independent workers listen to their respective queues and interact with third-party providers:
   - **Email Worker**: Integrates with Resend/Brevo.
   - **SMS Worker**: Integrates with Twilio.
   - **Whatsapp Worker**: Integrates with WhatsApp Cloud API.
   - **Push Worker**: Integrates with Firebase Cloud Messaging (FCM).
   
   Once processing is completed, these workers communicate back to the **Notification Orchestrator** (emitting `notification.status.update` events) to update the notification status in the database (e.g., `SENT`, `FAILED`).
   
   *(Note: The original plan of using a separate Notification Progress Service for database writes was refactored. The Orchestrator now serves as the sole accessor to the database for notification updates to prevent concurrency issues and DB locks).*

4. **Resilience & Scheduling**:
   - **Scheduling**: The orchestrator leverages the `rabbitmq_delayed_message_exchange` plugin to support scheduled notifications natively with millisecond precision, bypassing traditional TTL+DLQ limitations.
   - **Retries**: Workers that encounter transient failures re-publish messages to the delayed exchange with an exponential backoff routing key. The system employs multiple retries and exponential backoff to ensure reliable delivery without overwhelming providers.

## Key Features
- **Multi-Channel Delivery**: Consolidates In-app, Email, SMS, WhatsApp, and Push notifications into a single interface.
- **User Preferences**: Respects user opt-ins/opt-outs per channel.
- **Read/Unread Tracking**: Primarily tracks whether a user has engaged with the notification (especially In-App).
- **Scheduled Notifications**: Built-in support to delay delivery to a precise time natively through RabbitMQ.
- **Resilience**: Enterprise-grade failure handling via exponential backoff and retries.
- **OpenAPI Integration**: Swagger UI provided via the API Gateway for testing and validating endpoints.

## Tech Stack
- **Framework**: NestJS (Monorepo)
- **Message Broker**: RabbitMQ (with `rabbitmq_delayed_message_exchange` plugin)
- **Caching**: Redis
- **Database**: PostgreSQL (Prisma ORM)
- **Third Party Service**: Twilio, Resend, Whatsapp Cloud API, FCM

## Problems Solved
- **Decoupled Database:** Workers have zero knowledge of Prisma or PostgreSQL. They strictly communicate via RPC/Events.
- **Spam Prevention:** Rate limits and robust error handling filters prevent cascading full-stack trace dumps.