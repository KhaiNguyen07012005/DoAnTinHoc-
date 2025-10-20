import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { User } from './user.entity';
import { Role } from '../auth/role/role.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Role) private rolesRepo: Repository<Role>,
  ) {}

  findAll() {
    return this.usersRepo.find({ relations: ['roles'] });
  }

  async findOne(id: number) {
    return this.usersRepo.findOne({ where: { id }, relations: ['roles'] });
  }

  async findByEmail(email: string) {
    return this.usersRepo.findOne({ where: { email }, relations: ['roles'] });
  }

  create(user: Partial<User>) {
    const u = this.usersRepo.create(user);
    return this.usersRepo.save(u);
  }

  async assignRoles(userId: number, roleNames: string[]) {
    const user = await this.usersRepo.findOne({ where: { id: userId }, relations: ['roles'] });
    if (!user) throw new NotFoundException('User không tồn tại');

    const names = roleNames.map((r) => r.toUpperCase());
    const roles = await this.rolesRepo.find({ where: { name: In(names) } });

    if (!roles || roles.length === 0) throw new BadRequestException('Không tìm thấy role hợp lệ');

    const merged = [...(user.roles || []), ...roles];
    const unique = merged.reduce((acc: Role[], cur: Role) => {
      if (!acc.find((r) => r.id === cur.id)) acc.push(cur);
      return acc;
    }, []);

    user.roles = unique;
    return this.usersRepo.save(user);
  }

  async removeRoles(userId: number, roleNames: string[]) {
    const user = await this.usersRepo.findOne({ where: { id: userId }, relations: ['roles'] });
    if (!user) throw new NotFoundException('User không tồn tại');

    const names = roleNames.map((r) => r.toUpperCase());
    user.roles = (user.roles || []).filter((r) => !names.includes(r.name.toUpperCase()));

    return this.usersRepo.save(user);
  }

 
  async findById(id: number, includeRoles = false) {
    return this.usersRepo.findOne({
      where: { id },
      relations: includeRoles ? ['roles'] : [],
    });
  }
}
