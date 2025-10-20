import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Email không hợp lệ' })
  @IsNotEmpty({ message: 'Email là bắt buộc' })
  email: string;

  @IsNotEmpty({ message: 'Password là bắt buộc' })
  @MinLength(6, { message: 'Password phải ít nhất 6 ký tự' })
  password: string;
}