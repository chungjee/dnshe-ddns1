import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CacheService } from './cache.service';
import { CACHE_KEY } from './cache.decorator';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private cacheService: CacheService,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const cacheOptions = this.reflector.get(CACHE_KEY, context.getHandler());
    
    // 没有缓存装饰器，跳过
    if (!cacheOptions) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const cacheKey = cacheOptions.key || this.generateKey(request);

    // 尝试从缓存获取
    const cachedData = await this.cacheService.get(cacheKey);
    if (cachedData) {
      return of(cachedData);
    }

    // 执行请求并缓存结果
    return next.handle().pipe(
      tap((data) => {
        this.cacheService.set(cacheKey, data, { ttl: cacheOptions.ttl });
      }),
    );
  }

  private generateKey(request: any): string {
    const url = request.url;
    const query = JSON.stringify(request.query);
    return `${url}:${query}`;
  }
}
