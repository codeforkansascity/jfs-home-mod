import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class UserSession {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @CreateDateColumn()
  public createdAt: Date;

  @UpdateDateColumn()
  public updatedAt: Date;

  @Column()
  public userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  public user: User;

  @Column({ default: false })
  public isExpired: boolean;

  @Column()
  public expiresAt: Date;

  // @Column()
  // public refreshToken: string;
}
