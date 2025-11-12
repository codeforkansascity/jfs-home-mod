import { Logger } from '@nestjs/common';
import { Command, CommandRunner, Option } from 'nest-commander';
import { UserService } from '../auth/user.service';
import { AuthService } from './auth.service';

interface CreateUserCommandOptions {
  username: string;
  password: string;
  superUser: boolean;
}

@Command({
  name: 'create-user',
  description: 'Ensure a user exists with the provided email and is assigned to a profile with the given profile code',
})
export class CreateUserCommand extends CommandRunner {
  private readonly log = new Logger(CreateUserCommand.name);

  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {
    super();
  }

  async run(passedParams: string[], options: CreateUserCommandOptions): Promise<void> {
    const { username, superUser, password } = options;

    this.log.log(`Ensuring user exists with username: ${username}`);

    try {
      // Step 1: Ensure user exists
      const userList = await this.userService.list({ where: { username: username }});
      let [user] = userList.results;

      if (!user) {
        this.log.log(`User with username ${username} not found. Creating user...`);
        user = await this.userService.create({ username: username, isSuperUser: superUser });
        this.log.log(`User created with ID: ${user.id}`);
      } else if (!user.isSuperUser && superUser) {
        this.log.log(`Setting user as super user...`);
        user = await this.userService.update(user.id, { isSuperUser: superUser });
      }

      // Step 2: Ensure profile exists with the given code
      this.log.log(`Setting user password to: ${password}`);
      await this.authService.setPassword(user.id, password);

      this.log.log('Command completed successfully');
    } catch (error) {
      this.log.error('Command failed with error:', error);
      throw error;
    }
  }

  @Option({
    flags: '-u, --username <username>',
    description: 'Username of the user.',
    required: true,
  })
  parseUsername(val: string): string {
    return val;
  }

  @Option({
    flags: '-p, --password <password>',
    description: 'Password for the user.',
    required: true,
  })
  parsePassword(val: string): string {
    return val;
  }

  @Option({
    flags: '--super-user',
    description: 'Determines if the user should be created as a super user, with full access to the CMS.',
    required: false
  })
  parseSuperUser(val: boolean): boolean {
    return val;
  }
}
