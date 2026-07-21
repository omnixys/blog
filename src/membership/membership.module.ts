import { Module } from '@nestjs/common';
import { MembershipResolver } from './membership.resolver.js';
import { MembershipService } from './membership.service.js';

@Module({
  providers: [MembershipService, MembershipResolver],
  exports: [MembershipService],
})
export class MembershipModule {}
