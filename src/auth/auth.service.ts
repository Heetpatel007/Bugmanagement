import { CognitoUserPool, CognitoUser, AuthenticationDetails } from 'amazon-cognito-identity-js';
import { Injectable, Logger, UnauthorizedException,
  InternalServerErrorException,
  ForbiddenException,
  BadRequestException, Body} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  RespondToAuthChallengeCommand,
  ForgotPasswordCommand,
  ConfirmForgotPasswordCommand,
  GlobalSignOutCommand,
  RevokeTokenCommand,
  ConfirmSignUpCommand,
  ResendConfirmationCodeCommand,
  AdminCreateUserCommand,
  AdminAddUserToGroupCommand,
  CodeMismatchException,
  ExpiredCodeException,
} from "@aws-sdk/client-cognito-identity-provider";
import { ForgotPasswordDto } from './dtos/forgot-password.dto';
import { ConfirmForgotPasswordDto } from './dtos/confirm-forgot-password.dto';
import { ConfirmSignupDto } from './dtos/confirm-signup.dto';
import { InviteUserDto } from './dtos/invite-user.dto';
import { User } from './entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoginDto } from './dtos/login.dto';
import { HttpException } from '@nestjs/common';

@Injectable()
export class AuthService {
  private userPool: CognitoUserPool;
  private cognito: CognitoIdentityProviderClient;
  private cognitoClient: CognitoIdentityProviderClient;
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService,
  ) {
    this.userPool = new CognitoUserPool({
      UserPoolId: this.configService.get<string>('COGNITO_USER_POOL_ID')
        ?? (() => { throw new Error('COGNITO_USER_POOL_ID is not defined'); })(),
      ClientId: this.configService.get<string>('COGNITO_CLIENT_ID')
        ?? (() => { throw new Error('COGNITO_CLIENT_ID is not defined'); })(),
    });

    this.cognitoClient = new CognitoIdentityProviderClient({
      region: this.configService.get<string>('AWS_REGION')
        ?? (() => { throw new Error('AWS_REGION is not defined'); })(),
      credentials: {
        accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID')
          ?? (() => { throw new Error('AWS_ACCESS_KEY_ID is not defined'); })(),
        secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY')
          ?? (() => { throw new Error('AWS_SECRET_ACCESS_KEY is not defined'); })(),
      },
    });
  }


  async signUp(email: string, password: string): Promise<{ userId: string; email: string; accountStatus: string; codeDelivery: any }> {
    try {
      return new Promise((resolve, reject) => {
        this.logger.log(`Attempting to sign up user: ${email}`);

        this.userPool.signUp(email, password, [], [], (err, result) => {
          if (err) {
            this.logger.error(`Signup error for ${email}: ${err.message}`, err.stack);
            return reject(err);
          }

          if (!result) {
            this.logger.error(`Signup failed for ${email}: no result from Cognito`);
            return reject(new Error('Signup failed: no result from Cognito'));
          }

          this.logger.log(`User ${email} signed up successfully`);
          resolve({
            userId: result.userSub,
            email: result.user.getUsername(),
            accountStatus: result.userConfirmed ? 'CONFIRMED' : 'UNCONFIRMED',
            codeDelivery: result.codeDeliveryDetails,
          });
        });
      });
    } catch (error) {
      this.logger.error(`Unexpected error during signup for ${email}: ${error.message}`, error.stack);
      throw error;
    }
  }

  async confirmSignup(dto: ConfirmSignupDto) {
    const command = new ConfirmSignUpCommand({
      ClientId: this.configService.get<string>("COGNITO_CLIENT_ID"),
      Username: dto.email,
      ConfirmationCode: dto.confirmationCode,
    });

    try {
      await this.cognitoClient.send(command);

      return {
        meta: {
          status: 200,
          message: "User confirmed successfully",
        },
        data: {
          email: dto.email,
          confirmed: true,
        },
      };
    } catch (error: any) {
      if (error instanceof CodeMismatchException) {
        throw new BadRequestException({
          meta: { status: 400, message: 'Invalid confirmation code' },
          data: { error: error.message },
        });
      }

      if (error instanceof ExpiredCodeException) {
        throw new BadRequestException({
          meta: { status: 400, message: 'Confirmation code has expired' },
          data: { error: error.message },
        });
      }

      throw new InternalServerErrorException({
        meta: { status: 500, message: 'Internal server error while confirming user' },
        data: { error: error.message },
      });
    }
  }

  async resendConfirmationCode(email: string) {
    try {
      const command = new ResendConfirmationCodeCommand({
        ClientId: this.configService.get<string>('COGNITO_CLIENT_ID'),
        Username: email,
      });

      const response = await this.cognitoClient.send(command);

      return {
        codeDeliveryDetails: response.CodeDeliveryDetails || null,
      };
    } catch (error) {
      let message = 'Failed to resend confirmation code';
      let statusCode = 400;

      if (error.name === 'UserNotFoundException') {
        message = 'User does not exist';
        statusCode = 404;
      } else if (error.name === 'InvalidParameterException') {
        message = 'Invalid email format';
        statusCode = 400;
      } else if (error.name === 'CodeDeliveryFailureException') {
        message = 'Failed to deliver confirmation code';
        statusCode = 502; // Bad Gateway (since issue is with delivery system)
      } else if (error.name === 'LimitExceededException') {
        message = 'Too many requests. Please try again later';
        statusCode = 429;
      } else if (error.name === 'NotAuthorizedException') {
        message = 'User is already confirmed';
        statusCode = 400;
      }

      throw new HttpException(
        {
          meta: {
            status: statusCode,
            message,
          },
          data: { error: error.message },
        },
        statusCode,
      );
    }
  }


  async login(@Body() body: LoginDto): Promise<any> {
    const { email, password } = body;
    const authDetails = new AuthenticationDetails({ Username: email, Password: password });
    const user = new CognitoUser({ Username: email, Pool: this.userPool });

    return new Promise((resolve, reject) => {
      user.authenticateUser(authDetails, {
        onSuccess: async (result) => {
          try {
            const accessToken = result.getAccessToken().getJwtToken();
            const idToken = result.getIdToken().getJwtToken();
            const refreshToken = result.getRefreshToken().getToken();

            // ✅ Extract claims from Cognito’s idToken
            const payload = result.getIdToken().decodePayload();

            // ✅ Sync user with DB
            await this.syncUser({
              cognitoSub: payload.sub,
              email: payload.email,
              role: payload["cognito:groups"]?.[0] || "user",
            });

            resolve({
              accessToken,
              idToken,
              refreshToken,
            });
          } catch (err) {
            reject(err);
          }
        },
        onFailure: (err) => {
          if (err.code === 'NotAuthorizedException') {
            return reject(new UnauthorizedException('Invalid email or password'));
          }
          if (err.code === 'UserNotConfirmedException') {
            return reject(new ForbiddenException('User has not confirmed their email'));
          }
          if (err.code === 'InvalidParameterException') {
            return reject(new BadRequestException('Invalid request parameters'));
          }
          if (err.code === 'TooManyRequestsException') {
            return reject(new ForbiddenException('Too many attempts, try later'));
          }

          return reject(new InternalServerErrorException(err.message));
        },
      });
    });
  }



  async loginUser(email: string, password: string) {
    const command = new InitiateAuthCommand({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: this.configService.get<string>('COGNITO_CLIENT_ID'),
      AuthParameters: {
        USERNAME: email,
        PASSWORD: password,
      },
    });
  // async loginUser(email: string, password: string) {
  //   const command = new InitiateAuthCommand({
  //     AuthFlow: 'USER_PASSWORD_AUTH',
  //     ClientId: this.configService.get<string>('COGNITO_CLIENT_ID'),
  //     AuthParameters: {
  //       USERNAME: email,
  //       PASSWORD: password,
  //     },
  //   });

  //   const response = await this.cognitoClient.send(command);
  //   const authResult = response.AuthenticationResult;

  //   if (!authResult) {
  //     throw new Error('Authentication failed: No tokens returned from Cognito.');
  //   }

  //   return {
  //     accessToken: authResult.AccessToken,
  //     refreshToken: authResult.RefreshToken,
  //     idToken: authResult.IdToken,
  //     expiresIn: authResult.ExpiresIn,
  //     tokenType: authResult.TokenType,
  //   };
  }

  async completeNewPassword(
    email: string,
    tempPassword: string,
    newPassword: string
  ): Promise<any> {
    const client = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });

    const authCommand = new InitiateAuthCommand({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: process.env.COGNITO_CLIENT_ID,
      AuthParameters: {
        USERNAME: email,
        PASSWORD: tempPassword,
      },
    });

    const authResponse = await client.send(authCommand);

    if (authResponse.ChallengeName !== 'NEW_PASSWORD_REQUIRED') {
      throw new BadRequestException('Unexpected challenge. User might already have a password.');
    }

    const challengeCommand = new RespondToAuthChallengeCommand({
      ClientId: process.env.COGNITO_CLIENT_ID,
      ChallengeName: 'NEW_PASSWORD_REQUIRED',
      ChallengeResponses: {
        USERNAME: email,
        NEW_PASSWORD: newPassword,
      },
      Session: authResponse.Session,
    });

    const challengeResponse = await client.send(challengeCommand);

    return {
      meta: {
        statusCode: 200,
        message: "New password has been set successfully",
      },
      data: {
        accessToken: challengeResponse.AuthenticationResult?.AccessToken,
        idToken: challengeResponse.AuthenticationResult?.IdToken,
        refreshToken: challengeResponse.AuthenticationResult?.RefreshToken,
        expiresIn: challengeResponse.AuthenticationResult?.ExpiresIn,
        tokenType: challengeResponse.AuthenticationResult?.TokenType,
      },
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const command = new ForgotPasswordCommand({
      ClientId: this.configService.get<string>("COGNITO_CLIENT_ID"),
      Username: dto.email,
    });

    try {
      await this.cognitoClient.send(command);

      return {
        meta: {
          statusCode: 200,
          message: "Password reset code sent successfully",
        },
        data: {
          email: dto.email,
        },
      };
    } catch (error) {
      throw new BadRequestException({
        meta: {
          statusCode: 400,
          message: error.message || "Error sending reset code",
        },
        data: null,
      });
    }
  }

  async confirmForgotPassword(dto: ConfirmForgotPasswordDto) {
    const command = new ConfirmForgotPasswordCommand({
      ClientId: this.configService.get<string>("COGNITO_CLIENT_ID"),
      Username: dto.email,
      ConfirmationCode: dto.confirmationCode,
      Password: dto.newPassword,
    });

    try {
      await this.cognitoClient.send(command);

      return {
        meta: {
          statusCode: 200,
          message: "Password has been reset successfully",
        },
        data: {
          email: dto.email,
        },
      };
    } catch (error) {
      throw new BadRequestException({
        meta: {
          statusCode: 400,
          message: error.message || "Error resetting password",
        },
        data: null,
      });
    }
  }

  async logout(refreshToken: string) {
    const command = new RevokeTokenCommand({
      ClientId: this.configService.get<string>('COGNITO_CLIENT_ID'),
      Token: refreshToken,
    });

    await this.cognitoClient.send(command);
    return { status: 'LOGGED_OUT' };
  }

  async logoutAll(accessToken: string) {
    const command = new GlobalSignOutCommand({
      AccessToken: accessToken,
    });

    await this.cognitoClient.send(command);
    return { status: 'LOGGED_OUT' };
  }

  async refreshAccessToken(refreshToken: string) {
    const command = new InitiateAuthCommand({
      AuthFlow: 'REFRESH_TOKEN_AUTH',
      ClientId: this.configService.get<string>('COGNITO_CLIENT_ID'),
      AuthParameters: {
        REFRESH_TOKEN: refreshToken,
      },
    });

    const response = await this.cognitoClient.send(command);
    const authResult = response.AuthenticationResult;

    return {
      accessToken: authResult?.AccessToken ?? null,
      idToken: authResult?.IdToken ?? null,
      expiresIn: authResult?.ExpiresIn ?? 0,
      tokenType: authResult?.TokenType ?? null,
    };
  }

  async inviteUser(dto: InviteUserDto): Promise<any> {
    const { email, role } = dto;
    const userPoolId = this.configService.get<string>('COGNITO_USER_POOL_ID');

    if (!email || !role) {
      throw new BadRequestException('Email and role are required');
    }

    try {
      const createUserResponse = await this.cognito.send(
        new AdminCreateUserCommand({
          UserPoolId: userPoolId,
          Username: email,
          UserAttributes: [
            { Name: 'email', Value: email },
            { Name: 'email_verified', Value: 'true' },
          ],
          DesiredDeliveryMediums: ['EMAIL'],
        }),
      );

      const cognitoSub = createUserResponse.User?.Attributes?.find(
        (attr) => attr.Name === 'sub',
      )?.Value;

      await this.cognito.send(
        new AdminAddUserToGroupCommand({
          GroupName: role,
          Username: email,
          UserPoolId: userPoolId,
        }),
      );

      const newUser = this.userRepository.create({
        email,
        role,
        cognitoSub,
      });
      await this.userRepository.save(newUser);

      return {
        message: 'Invitation sent successfully',
        email,
        role,
      };
    } catch (error) {
      console.error('Error inviting user:', error);
      throw new BadRequestException('Failed to invite user');
    }
  }

  async syncUser(userDto: Partial<User>) {
    const userExists = await this.userRepository.findOne({
      where: { cognitoSub: userDto.cognitoSub },
    });

    if (!userExists) {
      const newUser = this.userRepository.create({
        ...userDto,
        cognitoSub: userDto.cognitoSub,
      });
      await this.userRepository.save(newUser);
    }

    return true;
  }
}
