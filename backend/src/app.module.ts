import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { RoleModule } from './auth/role/role.module';
import { AdminModule } from './admin/admin.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mssql',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 1433,
      username: process.env.DB_USERNAME || 'sa',
      password: process.env.DB_PASSWORD || 'khaianh951',
      database: process.env.DB_DATABASE || 'marketplace_db',
      entities: [join(__dirname, '**', '*.entity.{ts,js}')],
      
      synchronize: true, 
      options: {       
        enableArithAbort: true,
        encrypt: false,   
        trustServerCertificate: true 
      },
      logging: true,
    }),
  
    UsersModule,
    AuthModule,
    RoleModule,
    AdminModule,
  ],
})
export class AppModule {}
