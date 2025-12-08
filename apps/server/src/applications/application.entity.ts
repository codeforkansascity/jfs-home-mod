import { BaseEntity } from "../common";
import { Column, Entity, JoinTable, ManyToMany, OneToMany } from "typeorm";
import { ApplicationStatus } from "./application-status.enum";
import { Organization } from "./organization.entity";
import { HouseholdMember } from "./household-member.entity";

@Entity()
export class Application extends BaseEntity {
  @Column()
  public firstName: string;

  @Column()
  public lastName: string;

  @Column()
  public phone: string;

  @Column()
  public email: string;

  @Column()
  public repairDescription: string;

  @Column()
  public homeOwnership: 'rent' | 'own';

  @Column()
  public annualIncome: number;

  @Column({ type: 'int' })
  public householdCount: number;

  @OneToMany(() => HouseholdMember, member => member.application, { cascade: true })
  public householdMembers: Array<HouseholdMember>;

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
  @JoinTable()
  public organizations: Array<Organization>;
}