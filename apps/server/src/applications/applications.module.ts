import { Module } from "@nestjs/common";
import { DatabaseModule } from "../database";
import { Organization } from "./organization.entity";
import { OrganizationController } from "./organization.controller";
import { OrganizationService } from "./organization.service";
import { Application } from "./application.entity";
import { ApplicationService } from "./application.service";
import { MatchingService } from "./matching.service";
import { ApplicationController } from "./application.controller";
import { HouseholdMember } from "./household-member.entity";

@Module({
  imports: [
    DatabaseModule.forFeature(Organization, Application, HouseholdMember)
  ],
  providers: [OrganizationService, ApplicationService, MatchingService],
  exports: [OrganizationService, ApplicationService],
})
export class ApplicationsModule { }

@Module({
  imports: [
    ApplicationsModule
  ],
  controllers: [OrganizationController, ApplicationController]
})
export class ApplicationsApiModule { }