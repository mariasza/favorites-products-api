import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/login.dto';
import { SignupDto } from './dtos/signup.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('signup')
  @ApiOperation({
    summary: 'Register a new user',
    description: 'Creates a new user account with name, email, and password.',
  })
  @ApiBody({
    type: SignupDto,
    examples: {
      valid: {
        summary: 'Valid body',
        value: { name: 'John Doe', email: 'john@example.com', password: 'secret123' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'User successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input data.' })
  async signup(@Body() body: SignupDto) {
    return this.auth.signup(body.name, body.email, body.password);
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  @ApiOperation({
    summary: 'User login',
    description: 'Authenticate user with email and password.',
  })
  @ApiBody({
    type: LoginDto,
    examples: {
      valid: {
        summary: 'Valid body',
        value: { email: 'john@example.com', password: 'secret123' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Login successful.' })
  @ApiResponse({ status: 401, description: 'Invalid credentials.' })
  async login(@Body() body: LoginDto) {
    return this.auth.login(body.email, body.password);
  }
}
