import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Put,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { LoginDto, OtpDto, RegisterDto } from './dto';
import { AuthService } from './auth.service';
import { Request } from 'express';
import { Public } from 'src/common/decorators';
import { AtGuard, RtGuard } from './guards';
import { EmailService } from '../email/email.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private emailService: EmailService,
  ) {}

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() dto: LoginDto) {
    const data = await this.authService.login(dto);

    if (!data.id) {
      throw new BadRequestException('Error Signin up, Try again');
    }

    return {
      status: 'success',
      message: 'User Logged in Successfully',
      data,
    };
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    console.log('Fired Register');
    const data = await this.authService.register(dto);

    if (!data?.id) {
      throw new BadRequestException('Error Signin up, Try again');
    }

    const otp = await this.authService.createOtpCode(data?.id);

    void this.emailService
      .sendEmail(data?.email, 'Welcome to Gym Meet', 'welcome', {
        otp,
        name: data?.firstName as string,
      })
      .catch((err) => {
        console.error('Failed to send email: ', err);
      });

    return {
      status: 'success',
      message: 'User Registered Successfully',
      data,
    };
  }

  @UseGuards(AtGuard)
  @Post('logout')
  logout(@Req() req: Request) {
    const user = req.user;
    if (!user) return;
    return this.authService.logout(user['sub'] as string);
  }

  @UseGuards(RtGuard)
  @Post('refresh')
  async refresh(@Req() req: Request) {
    const user = req.user;

    if (!user) throw new UnauthorizedException('Unauthorized Request');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const userId = user['sub'];

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const rt = user['refreshToken'];
    return await this.authService.refreshTokens(userId as string, rt as string);
  }

  @UseGuards(AtGuard)
  @Post('/resend-otp')
  async resendOtp(@Req() req: Request) {
    const user = req.user;

    if (!user) throw new UnauthorizedException('Unauthorized Request');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const userId = user['sub'];

    const otp = await this.authService.createOtpCode(userId as string);

    await this.emailService.sendEmail(
      user['email'] as string,
      'Resend OTP',
      'resend-otp',
      { otp, name: 'User' },
    );

    return {
      status: 'success',
      message: 'OTP Resent Successfully',
    };
  }

  @UseGuards(AtGuard)
  @Put('/verify-otp')
  async verifyOtp(@Req() req: Request, @Body() dto: OtpDto) {
    const user = req.user;
    const otp = dto.otp;

    if (!user) throw new UnauthorizedException('Unauthorized Request');

    if (!otp) throw new BadRequestException('OTP is Required');

    const result = await this.authService.verifyOtpCode(
      user['sub'] as string,
      otp,
    );

    return {
      status: 'success',
      message: 'OTP Verification Successful',
      data: result,
    };
  }
}
