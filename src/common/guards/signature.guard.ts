import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

export const SKIP_SIGNATURE = 'skipSignature';

/**
 * 채널별 Signature 검증은 각 Adapter Service에서 직접 수행한다.
 * 이 가드는 향후 공통 Signature 검증 확장을 위한 기반 클래스이다.
 */
@Injectable()
export class SignatureGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_SIGNATURE, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skip) return true;
    return true;
  }
}
