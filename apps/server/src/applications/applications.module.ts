import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database';
import { Application } from './application.entity';
import { HouseholdMember } from './household-member.entity';
import { Organization } from './organization.entity';
import { ApplicationController } from './application.controller';
import { OrganizationController } from './organization.controller';
import { ApplicationService } from './application.service';
import { OrganizationService } from './organization.service';
import { MatchingService } from './matching.service';

@Module({
  imports: [
    DatabaseModule.forFeature(Application, HouseholdMember, Organization),
  ],
  controllers: [ApplicationController, OrganizationController],
  providers: [ApplicationService, OrganizationService, MatchingService],
  exports: [ApplicationService, OrganizationService, MatchingService],
})
export class ApplicationsModule {}
