import { Injectable } from '@nestjs/common';
import { BlogTopics, type DomainEvent } from './domain-event.js';

@Injectable()
export class EventContractRegistry {
  private readonly topics = new Set<string>(Object.values(BlogTopics));

  register(topic: string): void {
    this.topics.add(topic);
  }

  validate(topic: string, event: DomainEvent): void {
    if (!this.topics.has(topic)) {
      throw new Error(`Unregistered domain-event topic "${topic}".`);
    }
    if (event.eventVersion !== 1) {
      throw new Error(`Unsupported event version ${event.eventVersion} for "${event.eventType}".`);
    }
  }
}
