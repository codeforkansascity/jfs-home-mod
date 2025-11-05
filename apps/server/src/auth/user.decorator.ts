import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthUserDto } from './auth.dto';

/**
 * Looks up a value for the user associated with the request. By default,
 * returns the account associated with the current user.
 * 
 * @param property - The user property to look up. 
 */
export const User = 
  createParamDecorator(
    (property: keyof AuthUserDto | undefined, ctx: ExecutionContext) => {
      const request = ctx.switchToHttp().getRequest();
      if (property) {
        return request.user[property];
      }
      return request.user;
    },
  );
