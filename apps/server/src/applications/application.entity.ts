import { Column, Entity, JoinTable, ManyToMany, OneToMany } from 'typeorm';
import { BaseEntity } from '../common';
import { HouseholdMember } from './household-member.entity';
import { Organization } from './organization.entity';
import { ApplicationStatus } from './application-status.enum';

@Entity()
export class Application extends BaseEntity {
  // Contact Information
  @Column()
  public firstName: string;

  @Column()
  public lastName: string;

  @Column()
  public phone: string;

  @Column()
  public email: string;

  // Repair Description
  @Column('text')
  public repairDescription: string;

  // Household Information
  @Column()
  public homeOwnership: 'rent' | 'own';

  @Column('decimal', { precision: 10, scale: 2 })
  public annualIncome: number;

  @Column('int')
  public householdCount: number;

  @OneToMany(() => HouseholdMember, member => member.application, { cascade: true })
  public householdMembers: HouseholdMember[];

  // Address
  @Column()
  public street: string;

  @Column({ nullable: true })
  public addressLine2: string;

  @Column()
  public city: string;

  @Column()
  public state: string;

  @Column()
  public zip: string;

  // Application Status
  @Column({
    type: 'enum',
    enum: ApplicationStatus,
    default: ApplicationStatus.Submitted
  })
  public status: string;

  // Organization Matches
  @ManyToMany(() => Organization, organization => organization.applications)
  @JoinTable({ name: 'application_organizations' })
  public organizations: Organization[];

  // Tracking
  @Column({ type: 'timestamp', nullable: true })
  public submittedAt: Date;

  @Column({ nullable: true })
  public submittedIp: string;
}
