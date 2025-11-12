import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityNotFoundError, FindOptionsOrder, FindOptionsWhere, Repository } from 'typeorm';
import { CreateApplicationDto, UpdateApplicationDto, ApplicationDto, ApplicationListDto } from './application.dto';
import { Application } from './application.entity';
import { HouseholdMember } from './household-member.entity';
import { MatchingService } from './matching.service';
import { ApplicationStatus } from './application-status.enum';

export interface ApplicationListOptions {
  where?: FindOptionsWhere<Application>;
  order?: FindOptionsOrder<Application>;
  take?: number;
  skip?: number;
}

@Injectable()
export class ApplicationService {
  constructor(
    @InjectRepository(Application)
    private readonly applicationRepository: Repository<Application>,
    @InjectRepository(HouseholdMember)
    private readonly householdMemberRepository: Repository<HouseholdMember>,
    private readonly matchingService: MatchingService,
  ) {}

  public async list(options: ApplicationListOptions): Promise<ApplicationListDto> {
    const [results, total] = await this.applicationRepository.findAndCount({
      ...options,
      relations: ['organizations', 'householdMembers'],
    });

    return {
      results: results.map((entity) => this.toDto(entity)),
      total
    };
  }

  public async get(id: string): Promise<ApplicationDto> {
    const entity = await this.applicationRepository.findOne({
      where: { id },
      relations: ['organizations', 'householdMembers']
    });

    if (!entity) {
      throw new EntityNotFoundError(Application, { id });
    }

    return this.toDto(entity);
  }

  public async create(dto: CreateApplicationDto, submittedIp?: string): Promise<ApplicationDto> {
    // Create application with household members
    const application = this.applicationRepository.create({
      ...dto,
      submittedAt: new Date(),
      submittedIp,
      status: ApplicationStatus.Submitted,
    });

    // Save application
    const saved = await this.applicationRepository.save(application);

    // Load the full application with relations
    const fullApplication = await this.applicationRepository.findOne({
      where: { id: saved.id },
      relations: ['householdMembers']
    });

    // Run matching logic
    // const matchedOrganizations = await this.matchingService.matchApplication(fullApplication);

    // Attach matched organizations
    // fullApplication.organizations = matchedOrganizations;
    await this.applicationRepository.save(fullApplication);

    // Return with relations loaded
    return await this.get(saved.id);
  }

  public async update(id: string, dto: UpdateApplicationDto): Promise<ApplicationDto> {
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: ['householdMembers']
    });

    if (!application) {
      throw new EntityNotFoundError(Application, { id });
    }

    // Update application fields
    Object.assign(application, dto);

    // Handle household members update if provided
    if (dto.householdMembers) {
      // Remove existing members
      await this.householdMemberRepository.delete({ applicationId: id });

      // Create new members
      // const newMembers = dto.householdMembers.map(member =>
      //   this.householdMemberRepository.create({
      //     ...member,
      //     applicationId: id
      //   })
      // );
      // application.householdMembers = newMembers;
    }

    await this.applicationRepository.save(application);

    return await this.get(id);
  }

  public async remove(id: string): Promise<void> {
    const entity = await this.applicationRepository.findOne({ where: { id } });

    if (!entity) {
      throw new EntityNotFoundError(Application, { id });
    }

    await this.applicationRepository.remove(entity);
  }

  public async rematch(id: string): Promise<ApplicationDto> {
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: ['householdMembers']
    });

    if (!application) {
      throw new EntityNotFoundError(Application, { id });
    }

    // Run matching logic again
    // const matchedOrganizations = await this.matchingService.matchApplication(application);

    // Update organizations
    // application.organizations = matchedOrganizations;
    // await this.applicationRepository.save(application);

    return await this.get(id);
  }

  private toDto(entity: Application): ApplicationDto {
    return {
      id: entity.id,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
      firstName: entity.firstName,
      lastName: entity.lastName,
      phone: entity.phone,
      email: entity.email,
      repairDescription: entity.repairDescription,
      homeOwnership: entity.homeOwnership,
      annualIncome: Number(entity.annualIncome),
      householdCount: entity.householdCount,
      // householdMembers: entity.householdMembers?.map(member => ({
      //   id: member.id,
      //   name: member.name,
      //   dateOfBirth: member.dateOfBirth.toISOString().split('T')[0],
      // })),
      street: entity.street,
      addressLine2: entity.addressLine2,
      city: entity.city,
      state: entity.state,
      zip: entity.zip,
      status: entity.status,
      // organizations: entity.organizations?.map(org => ({
      //   id: org.id,
      //   createdAt: org.createdAt.toISOString(),
      //   updatedAt: org.updatedAt.toISOString(),
      //   name: org.name,
      //   description: org.description,
      //   logoUrl: org.logoUrl,
      //   email: org.email,
      //   phone: org.phone,
      //   website: org.website,
      //   active: org.active,
      //   serviceTypes: org.serviceTypes,
      //   maxIncome: org.maxIncome,
      //   serviceArea: org.serviceArea,
      // })),
      submittedAt: entity.submittedAt?.toISOString(),
      submittedIp: entity.submittedIp,
    };
  }
}
