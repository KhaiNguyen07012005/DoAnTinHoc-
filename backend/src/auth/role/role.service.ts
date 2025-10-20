import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private roleRepo: Repository<Role>,
  ) {}

  findAll() {
    return this.roleRepo.find();
  }

  findByName(name: string) {
    return this.roleRepo.findOneBy({ name });
  }

  async create(name: string) {
    const existing = await this.roleRepo.findOneBy({ name });
    if (existing) throw new BadRequestException('Role đã tồn tại');
    const r = this.roleRepo.create({ name });
    return this.roleRepo.save(r);
  }
}
