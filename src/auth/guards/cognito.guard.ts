import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import * as jwt from 'jsonwebtoken';
import * as jwksClient from 'jwks-rsa';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from 'src/common/decorators/roles.decorator';

@Injectable()
export class CognitoAuthGuard implements CanActivate {
  private client;

  constructor(private configService: ConfigService) {
    this.client = jwksClient({
      jwksUri: `https://cognito-idp.${this.configService.get(
        'AWS_REGION',
      )}.amazonaws.com/${this.configService.get(
        'COGNITO_USER_POOL_ID',
      )}/.well-known/jwks.json`,
    });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;

    if (!authHeader) throw new UnauthorizedException('Missing token');

    const token = authHeader.split(' ')[1];
    const decoded = jwt.decode(token, { complete: true   });

    if (!decoded || typeof decoded === 'string')
      throw new UnauthorizedException('Invalid token');

    const kid = decoded.header.kid;

    const key = await this.client.getSigningKey(kid);
    const publicKey = key.getPublicKey();

    try {
      const verified = jwt.verify(token, publicKey) as any;
    

      request['user'] = {
        sub: verified.sub,
        email: verified.email,
        groups: verified['cognito:groups'] || [],
      };
      return true;
    } catch (err) {
      throw new UnauthorizedException('Invalid token signature');
    }
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) return true;

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user?.groups?.includes(role));
  }
}