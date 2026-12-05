import { timingSafeEqual, createHash } from 'node:crypto';
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, Logger, SetMetadata, UnauthorizedException } from '@nestjs/common';

export type MutationScope = 'scrape' | 'sync' | 'admin' | 'destructive';
const KEY = 'scraping:mutation-scope';
export const MutationPermission = (scope: MutationScope) => SetMetadata(KEY, scope);

export function authorizedMutation(scope: MutationScope, token: string | undefined, env: NodeJS.ProcessEnv): boolean {
  if (scope === 'destructive' && env.SCRAPING_RESET_ENABLED !== 'true') return false;
  const expected = env[`SCRAPING_${scope.toUpperCase()}_TOKEN`] ?? (scope === 'sync' ? env.INVENTORY_REFRESH_TOKEN : undefined);
  if (!expected?.trim() || !token?.trim()) return false;
  const hash = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(expected), hash(token));
}

@Injectable()
export class ScrapingMutationGuard implements CanActivate {
  private readonly logger = new Logger(ScrapingMutationGuard.name);
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ method: string; headers: Record<string, string | undefined> }>();
    if (request.method === 'GET' || request.method === 'HEAD') return true;
    const scope = Reflect.getMetadata(KEY, context.getHandler()) as MutationScope | undefined;
    if (!scope) throw new ForbiddenException('Operation permission is not configured');
    const auth = request.headers.authorization;
    const bearer = auth ? /^Bearer ([^\s,]+)$/.exec(auth)?.[1] : undefined;
    const token = auth ? bearer : scope === 'sync' ? request.headers['x-inventory-refresh-token'] : undefined;
    const allowed = authorizedMutation(scope, token, process.env);
    // Never log headers, supplied tokens, request bodies or URLs with query strings.
    this.logger.log(JSON.stringify({ event: 'scraping_mutation_authorization', scope, allowed, handler: context.getHandler().name }));
    if (!allowed) throw new UnauthorizedException('Operation is disabled or credentials are invalid');
    return true;
  }
}
