import { Global, Module } from '@nestjs/common';
import { OutboxProcessor } from './outbox.processor.js';
import { OutboxService } from './outbox.service.js';

@Global()
@Module({
  providers: [OutboxService, OutboxProcessor],
  exports: [OutboxService, OutboxProcessor],
})
export class OutboxModule {}
