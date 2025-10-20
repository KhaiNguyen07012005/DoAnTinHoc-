import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'SECRET_KEY',
    });
  }
//BẮt lỗi ngay đây
 async validate(payload: any) {
  const user = await this.usersService.findById(payload.id, true);
  if (!user) {
    throw new UnauthorizedException('User không tồn tại hoặc token không hợp lệ');
  }

  return {
    id: user.id,
    email: user.email,
    roles: user.roles,
  };
}

}
