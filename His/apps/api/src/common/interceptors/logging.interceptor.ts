import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { OperationLogService } from '../../modules/operation-log/operation-log.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private operationLogService: OperationLogService) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    
    const startTime = Date.now();
    const user = request.user;

    return next.handle().pipe(
      tap(async (data) => {
        const duration = Date.now() - startTime;
        
        // 异步记录日志，不阻塞响应
        this.operationLogService.create({
          userId: user?.id,
          username: user?.username || 'anonymous',
          action: this.mapMethodToAction(request.method),
          resource: this.extractResource(request.url),
          resourceId: this.extractResourceId(request.url),
          method: request.method,
          url: request.url,
          ipAddress: request.ip,
          statusCode: response.statusCode,
          duration,
          errorMessage: response.statusCode >= 400 ? JSON.stringify(data) : undefined,
          requestBody: request.method !== 'GET' ? JSON.stringify(request.body).substring(0, 1000) : undefined,
        }).catch((err) => {
          console.error('Failed to log operation:', err);
        });
      }),
    );
  }

  private mapMethodToAction(method: string): string {
    const mapping: Record<string, string> = {
      GET: 'VIEW',
      POST: 'CREATE',
      PUT: 'UPDATE',
      PATCH: 'UPDATE',
      DELETE: 'DELETE',
    };
    return mapping[method] || 'VIEW';
  }

  private extractResource(url: string): string {
    const parts = url.split('/').filter(Boolean);
    // 跳过 api/v1 前缀
    const index = parts.findIndex(p => !['api', 'v1'].includes(p));
    return index >= 0 ? parts[index] : 'unknown';
  }

  private extractResourceId(url: string): number | undefined {
    const parts = url.split('/');
    const lastPart = parts[parts.length - 1];
    const id = parseInt(lastPart, 10);
    return isNaN(id) ? undefined : id;
  }
}
