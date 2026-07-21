import { registerEnumType } from '@nestjs/graphql';
import {
  ContentFlagStatus,
  ExportJobStatus,
  ExportType,
  MembershipStatus,
  OrganizationRole,
  ReactionType,
  ReportStatus,
  ReviewDecision,
  ReviewRequestStatus,
  SyncStatus,
  Visibility,
  WorkspaceRole,
} from '../../prisma/generated/client.ts';

registerEnumType(ReportStatus, { name: 'ReportStatus' });
registerEnumType(Visibility, { name: 'Visibility' });
registerEnumType(ExportType, { name: 'ExportType' });
registerEnumType(SyncStatus, { name: 'SyncStatus' });
registerEnumType(ExportJobStatus, { name: 'ExportJobStatus' });
registerEnumType(ReactionType, { name: 'ReactionType' });
registerEnumType(OrganizationRole, { name: 'OrganizationRole' });
registerEnumType(WorkspaceRole, { name: 'WorkspaceRole' });
registerEnumType(MembershipStatus, { name: 'MembershipStatus' });
registerEnumType(ReviewRequestStatus, { name: 'ReviewRequestStatus' });
registerEnumType(ReviewDecision, { name: 'ReviewDecision' });
registerEnumType(ContentFlagStatus, { name: 'ContentFlagStatus' });
