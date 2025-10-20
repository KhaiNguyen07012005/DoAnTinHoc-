import { Controller, Get, Post, Body } from '@nestjs/common';
import { RoleService } from './role.service';

@Controller('api/v1/roles')
export class RoleController {
  constructor(private roleService: RoleService) {}

  @Get()
  index() {
    return this.roleService.findAll();
  }

  @Post()
  create(@Body() body: { name: string }) {
    return this.roleService.create(body.name?.toUpperCase());
  }
}
