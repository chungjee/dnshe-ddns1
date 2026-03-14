import { Injectable, Logger } from '@nestjs/common';

export interface CacheOptions {
  ttl?: number; // 过期时间 (秒)
}

@Injectable()
export class CacheService {
  private cache = new Map<string, { data: any; expiry: number | null }>();
  private readonly logger = new Logger(CacheService.name);
  private readonly defaultTTL = 300; // 默认 5 分钟

  /**
   * 从缓存获取数据
   * @param key 缓存键
   */
  async get<T>(key: string): Promise<T | null> {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    // 检查是否过期
    if (item.expiry && Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    return item.data as T;
  }

  /**
   * 设置缓存
   * @param key 缓存键
   * @param value 缓存值
   * @param options 缓存选项
   */
  async set(key: string, value: any, options?: CacheOptions): Promise<void> {
    const ttl = options?.ttl ?? this.defaultTTL;
    const expiry = ttl > 0 ? Date.now() + ttl * 1000 : null;
    
    this.cache.set(key, { data: value, expiry });
    this.logger.debug(`Cache set: ${key} (TTL: ${ttl}s)`);
  }

  /**
   * 删除缓存
   * @param key 缓存键
   */
  async delete(key: string): Promise<void> {
    this.cache.delete(key);
    this.logger.debug(`Cache delete: ${key}`);
  }

  /**
   * 删除匹配模式的缓存
   * @param pattern 模式 (e.g., 'campus:*')
   */
  async deletePattern(pattern: string): Promise<void> {
    const regex = new RegExp(`^${pattern.replace('*', '.*')}$`);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
        this.logger.debug(`Cache delete pattern: ${key}`);
      }
    }
  }

  /**
   * 清空所有缓存
   */
  async clear(): Promise<void> {
    this.cache.clear();
    this.logger.log('Cache cleared');
  }

  /**
   * 获取缓存统计信息
   */
  getStats() {
    let expired = 0;
    let valid = 0;
    
    for (const item of this.cache.values()) {
      if (item.expiry && Date.now() > item.expiry) {
        expired++;
      } else {
        valid++;
      }
    }
    
    return {
      total: this.cache.size,
      valid,
      expired,
    };
  }
}
