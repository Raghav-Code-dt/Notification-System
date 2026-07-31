import {
  Catch,
  RpcExceptionFilter,
  ArgumentsHost,
  Logger,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { RpcException } from '@nestjs/microservices';

@Catch()
export class GlobalRpcExceptionFilter implements RpcExceptionFilter {
  private readonly logger = new Logger('RpcExceptionHandler');

  catch(exception: unknown, host: ArgumentsHost): Observable<unknown> {
    const ctx = host.switchToRpc();
    const data = ctx.getData();

    // NestJS uses different context objects depending on the transport.
    let pattern = 'unknown-pattern';
    if (typeof ctx.getContext === 'function') {
      const rmqContext = ctx.getContext();
      pattern = rmqContext?.getPattern?.() || pattern;
    }

    // Format the error cleanly instead of dumping massive stack traces
    const errorMessage =
      exception instanceof Error ? exception.message : String(exception);
    const errorName = exception instanceof Error ? exception.name : 'Exception';

    this.logger.error(
      `[Pattern: ${pattern}] ${errorName}: ${errorMessage}`,
      `Payload: ${JSON.stringify(data)}`,
    );

    return throwError(() => new RpcException(errorMessage));
  }
}
