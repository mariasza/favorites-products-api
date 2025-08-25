import { IsEmail, IsOptional, IsString, MinLength, IsIn } from 'class-validator';

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsOptional()
  @IsIn(['ADMIN', 'CLIENT'])
  role?: 'ADMIN' | 'CLIENT';
}
