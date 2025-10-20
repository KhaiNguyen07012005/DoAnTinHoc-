import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterDto {
 @IsNotEmpty({ message: 'Name không được rỗng' })
name: string;

@IsEmail({}, { message: 'Email không hợp lệ' })
email: string;

@MinLength(6, { message: 'Password >=6 ký tự' })
password: string;
}
