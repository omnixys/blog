import { Injectable } from '@nestjs/common';
import type { DomainEvent } from '../events/domain-event.js';
import { KafkaProducerService } from '../kafka/kafka-producer.service.js';
import { OutboxService } from './outbox.service.js';

@Injectable()
export class OutboxProcessor {
  private readonly maxAttempts = 5;

  constructor(
    private readonly outbox: OutboxService,
    private readonly kafka: KafkaProducerService,
  ) {}

  async publishPending(limit = 100): Promise<number> {
    const pending = await this.outbox.getPending(limit);

    for (const item of pending) {
      await this.outbox.markProcessing(item.id);
      try {
        const event = item.payload as unknown as DomainEvent;
        await this.kafka.sendReliable(item.topic, {
          event: event.eventType,
          service: event.producer,
          version: `v${event.eventVersion}`,
          payload: event,
        });
        await this.outbox.markPublished(item.id);
      } catch (error) {
        await this.outbox.markFailed(item.id, error, item.attemptCount + 1, this.maxAttempts);
      }
    }

    return pending.length;
  }

  retryFailed(limit = 100): Promise<number> {
    return this.publishPending(limit);
  }
}
