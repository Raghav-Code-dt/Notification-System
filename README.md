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

   _(Note: The original plan of using a separate Notification Progress Service for database writes was refactored. The Orchestrator now serves as the sole accessor to the database for notification updates to prevent concurrency issues and DB locks)._

4. **Resilience & Scheduling**:
   - **Scheduling**: The orchestrator leverages the `rabbitmq_delayed_message_exchange` plugin to support scheduled notifications natively with millisecond precision, bypassing traditional TTL+DLQ limitations.
   - **Retries**: Workers that encounter transient failures re-publish messages to the delayed exchange with an exponential backoff routing key. The system employs multiple retries and exponential backoff to ensure reliable delivery without overwhelming providers.

## Key Features

- **Multi-Channel Delivery**: Consolidates In-app, Email, SMS, WhatsApp, and Push notifications into a single interface.
- **User Preferences**: Respects user opt-ins/opt-outs per channel.
- **Read/Unread Tracking**: Primarily tracks whether a user has engaged with the notification (especially In-App).
- **Scheduled Notifications**: Built-in support to delay delivery to a precise time natively through RabbitMQ.

## Getting Started & Installation

### 1. Prerequisites

Ensure you have the following installed:

- **Node.js** (v18+)
- **pnpm** (Package manager)
- **PostgreSQL**
- **RabbitMQ** (with the `rabbitmq_delayed_message_exchange` plugin enabled)
- **Redis**

_Note: If you are using Docker for RabbitMQ, ensure you are using an image that has the delayed message exchange plugin installed, or enable it manually via `rabbitmq-plugins enable rabbitmq_delayed_message_exchange`._

### 2. Environment Configuration

Create a `.env` file in the root of the project and populate it with your specific credentials:

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/notification_db?schema=public"
REDIS_URL="redis://localhost:6379"

# RabbitMQ
RABBITMQ_URL="amqp://guest:guest@localhost:5672"

# Resend (Email Worker)
RESEND_API_KEY="your_resend_api_key"
MAIL_FROM="onboarding@resend.dev"

# Twilio (SMS Worker)
TWILIO_ACCOUNT_SID="your_twilio_sid"
TWILIO_AUTH_TOKEN="your_twilio_token"
TWILIO_PHONE_NUMBER="+1234567890"

# Meta / WhatsApp Cloud API (WhatsApp Worker)
WHATSAPP_PHONE_NUMBER_ID="your_phone_number_id"
WHATSAPP_CLOUD_TOKEN="your_temporary_or_permanent_token"

# Firebase Admin (Push Worker)
FIREBASE_PROJECT_ID="your_project_id"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourKeyHere\n-----END PRIVATE KEY-----\n"
```

_(Note: If a provider's keys are missing, that specific worker will gracefully fall back to a "Mock Mode" and just log the output without crashing)._

### 3. Database Initialization

Install dependencies, push the database schema, and generate the Prisma client:

```bash
pnpm install
pnpm dlx prisma db push
pnpm dlx prisma generate
```

### 4. Running the Application

Because this is a microservices architecture, you need to spin up the API Gateway, the Orchestrator, and all the individual Channel Workers. We've simplified this into a single command:

```bash
pnpm run start:all
```

This command runs all services concurrently. You should see logs confirming that all workers have connected to RabbitMQ and the API Gateway is listening on port `3000`.

## Exposed Endpoints

The API Gateway exposes several RESTful endpoints. The full API documentation can be accessed interactively via **Swagger UI** by starting the server and navigating to `http://localhost:3000/api`.

- **`POST /notifications`**
  - **Description**: Triggers a single notification to a specific user.
  - **Payload Example**: `{"userId": "123", "templateId": "abc", "payload": {"name": "John"}}`
  - **Behavior**: The Orchestrator queries the user's preferences, compiles the template, and dispatches the payload to the respective channel queues (Email, SMS, Push, WhatsApp). Can also accept a `delayMs` parameter for scheduled delivery.

- **`POST /notifications/bulk`**
  - **Description**: Dispatches distinct notifications to multiple users at once.
  - **Payload Example**: `{"userIds": ["123", "456"], "templateId": "abc"}`

- **`POST /notifications/broadcast`**
  - **Description**: Dispatches a global broadcast to all registered users.
  - **Behavior**: The Orchestrator performs a massive fan-out by batch-processing all users in the database and emitting individual jobs back to the RabbitMQ exchange.

- **`GET /notifications/:id`**
  - **Description**: Retrieves the real-time delivery status (`PENDING`, `SENT`, `FAILED`, `READ`) of a notification.

- **`PATCH /notifications/:id/read`**
  - **Description**: Simulates an in-app or tracking-pixel event marking a notification as read.

## Difficulties Faced During Development

Building a distributed, highly-scalable notification system comes with a unique set of challenges:

1. **Scheduling Notifications without Blocking Queues**:
   - _Problem_: Standard RabbitMQ Time-To-Live (TTL) and Dead Letter Exchanges (DLX) process messages FIFO. If a message is delayed for 10 minutes, it blocks messages behind it that only need to wait 1 minute.
   - _Solution_: Replaced the TTL approach by installing the official `rabbitmq_delayed_message_exchange` plugin, which natively suspends messages in the exchange and routes them exactly when their delay expires.

2. **Database Concurrency and Connection Pooling Limits**:
   - _Problem_: In our initial design, every independent channel worker (Email, SMS, Push) attempted to connect to the PostgreSQL database to update the status to `SENT` or `FAILED`. Under heavy broadcast loads, this quickly exhausted the connection pool and introduced race conditions.
   - _Solution_: We completely decoupled the workers from the database. Workers now exclusively communicate via RabbitMQ RPC events (`notification.status.update`), allowing the central Orchestrator to single-handedly and safely manage database writes.

3. **Multi-Channel Status Overwrites**:
   - _Problem_: A single notification dispatched to both Email and SMS shares one database row. If Email succeeds (`SENT`) and SMS fails (`FAILED`), they overwrite the same `status` column, creating a race condition that obscures true delivery metrics.
   - _Solution_: Identified that atomic operations or isolated status columns (`emailStatus`, `smsStatus`) are required to track true per-channel delivery without complex JSON-merge conflicts in PostgreSQL.

4. **Handling Third-Party Provider Failures (Rate Limits & Down Time)**:
   - _Problem_: API providers like Meta, Twilio, and Resend frequently impose rate limits (HTTP 429) or suffer temporary outages.
   - _Solution_: Engineered a robust retry mechanism utilizing exponential backoff (e.g., 5s, 15s, 30s) by leveraging the delayed exchange to hold failed messages without blocking active throughput.

5. **RPC Exception Pollution**:
   - _Problem_: When a microservice threw an error (e.g. invalid Twilio credentials), the NestJS RPC layer would dump massive, unreadable stack traces across multiple services.
   - _Solution_: Implemented a custom `GlobalRpcExceptionFilter` to intercept, clean, and format cross-service errors neatly before they crash or pollute orchestrator logs.

## Tech Stack

- **Framework**: NestJS (Monorepo)
- **Message Broker**: RabbitMQ (with `rabbitmq_delayed_message_exchange` plugin)
- **Caching**: Redis
- **Database**: PostgreSQL (Prisma ORM)
- **Third Party Service**: Twilio, Resend, Whatsapp Cloud API, FCM
