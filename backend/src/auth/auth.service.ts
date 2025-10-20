import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepo: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(name: string, email: string, password: string, roles: string[] = []) {
    const existing = await this.usersRepo.findOne({ where: { email } });
    if (existing) throw new BadRequestException('Email đã tồn tại');

    const hashed = await bcrypt.hash(password, 10);
    const user = this.usersRepo.create({ name, email, password: hashed });
    const saved = await this.usersRepo.save(user);
    return saved;
  }

  async validateUser(email: string, password: string) {
    const user = await this.usersRepo.findOne({ where: { email }, relations: ['roles'] });
    if (!user) return null;
    const match = await bcrypt.compare(password, user.password);
    if (!match) return null;
    return user;
  }

  getAccessToken(user: Partial<User>) {
    const payload = { sub: user.id, email: user.email, roles: (user.roles || []).map((r: any) => r.name) };
    return this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.get('JWT_ACCESS_EXPIRATION') || '900s',
    });
  }

  getRefreshToken(user: Partial<User>) {
    const payload = { sub: user.id };
    return this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
    });
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Email hoặc mật khẩu sai');

    const accessToken = this.getAccessToken(user);
    const refreshToken = this.getRefreshToken(user);

    const hashedRefresh = await bcrypt.hash(refreshToken, 10);
    await this.usersRepo.update(user.id, { hashedRefreshToken: hashedRefresh });

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, name: user.name, email: user.email, roles: (user.roles || []).map((r) => r.name) },
    };
  }

  async logout(userId: number) {
    await this.usersRepo.update(userId, { hashedRefreshToken: null });
    return { success: true };
  }

  async refreshTokens(userId: number, refreshToken: string) {
    const user = await this.usersRepo.findOne({ where: { id: userId }, relations: ['roles'] });
    if (!user || !user.hashedRefreshToken) throw new UnauthorizedException('No refresh token stored');

    const tokenMatches = await bcrypt.compare(refreshToken, user.hashedRefreshToken);
    if (!tokenMatches) throw new UnauthorizedException('Refresh token invalid');

    const accessToken = this.getAccessToken(user);
    const newRefreshToken = this.getRefreshToken(user);
    const hashed = await bcrypt.hash(newRefreshToken, 10);
    await this.usersRepo.update(user.id, { hashedRefreshToken: hashed });

    return { accessToken, refreshToken: newRefreshToken };
  }
}
