import { Controller, Post, Body, Get, UseGuards, Req, BadRequestException } from '@nestjs/common';
import { CognitoAuthGuard } from './guards/cognito.guard';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { RolesGuard } from 'src/auth/guards/cognito.guard';
import { CompleteNewPasswordDto } from './dtos/complete-new-password.dto';
import { ForgotPasswordDto } from './dtos/forgot-password.dto';
import { formatResponse } from '../common/utils/response.util';
import { ConfirmSignupDto } from './dtos/confirm-signup.dto';
import { ConfirmForgotPasswordDto } from './dtos/confirm-forgot-password.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { InviteUserDto } from 'src/auth/dtos/invite-user.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { HttpCode, HttpStatus } from '@nestjs/common';
import { LoginDto } from './dtos/login.dto';
import { SignupDto } from './dtos/signup.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) { }


  @Post('signup')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User has been successfully registered and confirmation code has been sent.'
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request.'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          example: 'user@example.com',
          description: 'Email address of the user'
        },
        password: {
          type: 'string',
          example: 'Password123!',
          description: 'Password for the user account'
        }
      },
      required: ['email', 'password']
    }
  })
  async signUp(@Body() body: { email: string; password: string }) {
    try {
      const user = await this.authService.signUp(body.email, body.password);

      return formatResponse(
        {
          userId: user.userId,
          email: user.email,
          accountStatus: user.accountStatus,
        },
        {
          codeDelivery: user.codeDelivery,
        }
      );
    } catch (error) {
      console.error('Signup error:', error);
      if (error.code === 'UsernameExistsException') {
        throw new BadRequestException('A user with this email already exists');
      } else if (error.code === 'InvalidPasswordException') {
        throw new BadRequestException('Password does not meet the requirements');
      } else if (error.code === 'InvalidParameterException') {
        throw new BadRequestException('Invalid parameters provided');
      } else {
        throw new BadRequestException('Registration failed. Please try again later.');
      }
    }
  }

  @Post('confirm-signup')
  @ApiOperation({ summary: 'Confirm user signup with verification code' })
  @ApiResponse({
    status: 200,
    description: 'User has been successfully confirmed.'
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request or invalid confirmation code.'
  })
  async confirmSignup(@Body() dto: ConfirmSignupDto) {
    return this.authService.confirmSignup(dto);
  }

  @Post('resend-confirmation-code')
  async resendConfirmationCode(@Body('email') email: string) {
    const result = await this.authService.resendConfirmationCode(email);

    return {
      meta: {
        status: 200,
        message: 'Confirmation code resent successfully',
      },
      data: result,
    };
  }


  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: LoginDto) {
    const tokens = await this.authService.login(body);
    return formatResponse(tokens);
  }

  @Post('refresh-token')
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    const tokens = await this.authService.refreshAccessToken(refreshToken);
    return formatResponse(tokens);
  }

  @UseGuards(CognitoAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'Returns the current authenticated user\'s profile.'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.'
  })
  @ApiBearerAuth()
  async getProfile(@Req() req: Request) {
    const user = req['user'];

    await this.authService.syncUser({
      email: user.email,
      role: user.groups[0] || 'user',
      cognitoSub: user.sub,   // 🔄 changed from "sub" → "cognitoSub"
    });

    return {
      message: 'You are authenticated!',
      user,
    };
  }


  @Post('complete-new-password')
  async completeNewPassword(@Body() body: CompleteNewPasswordDto) {
    return this.authService.completeNewPassword(
      body.email,
      body.temporaryPassword,
      body.newPassword,
    );
  }


  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return await this.authService.forgotPassword(dto);
  }

  @Post('confirm-forgot-password')
  async confirmForgotPassword(@Body() dto: ConfirmForgotPasswordDto) {
    return await this.authService.confirmForgotPassword(dto);
  }


  @Post('logout')
  async logout(@Body('refreshToken') refreshToken: string) {
    const result = await this.authService.logout(refreshToken);
    return formatResponse(result, { scope: 'SINGLE_DEVICE' });
  }

  @UseGuards(CognitoAuthGuard, RolesGuard)
  @Post('logout-all')
  async logoutAll(@Req() req) {
    const accessToken = req.headers.authorization?.split(' ')[1];
    const result = await this.authService.logoutAll(accessToken);
    return formatResponse(result, { scope: 'ALL_DEVICES' });
  }

  @Post('invite')
  @UseGuards(CognitoAuthGuard, RolesGuard)
  @UsePipes(new ValidationPipe())
  @Roles('owner')
  inviteUser(@Body() dto: InviteUserDto) {
    return this.authService.inviteUser(dto);
  }
}