import { CallHandler, ExecutionContext, Injectable, NestInterceptor, RequestTimeoutException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { catchError, Observable, throwError, timeout, TimeoutError } from "rxjs";
import { AppConfig } from "./app.config";

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  constructor(private readonly config: ConfigService<AppConfig>) { }

  public intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      timeout(this.config.get('REQUEST_TIMEOUT', 20 * 1000)),
      catchError(err => {
        if (err instanceof TimeoutError) {
          return throwError(() => new RequestTimeoutException());
        }
        return throwError(() => err);
      }),
    );
  }
}