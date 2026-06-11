import { Module } from '@nestjs/common';
import { GymsModule } from './modules/gyms/gyms.module';
import { AiModule } from './modules/ai/ai.module';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { InstructorModule } from './modules/instructor/instructor.module';
import { UsersModule } from './modules/users/users.module';
import { CommunityModule } from './modules/community/community.module';
import { RoutineBuilderModule } from './modules/routine-builder/routine-builder.module';
import { EmailModule } from './modules/email/email.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { join } from 'path';
import { PugAdapter } from '@nestjs-modules/mailer/adapters/pug.adapter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        transport: {
          host: config.getOrThrow('MAIL_HOST'),
          port: Number(config.getOrThrow('MAIL_PORT')),
          secure: false,
          auth: {
            user: config.getOrThrow('MAIL_USER'),
            pass: config.getOrThrow('MAIL_PASSWORD'),
          },
        },
        defaults: {
          from: config.get('MAIL_FROM'),
        },
        template: {
          adapter: new PugAdapter(),
          dir: join(__dirname, 'modules/email/templates'),
          options: {
            strict: true,
          },
        },
      }),
    }),
    GymsModule,
    AiModule,
    AuthModule,
    InstructorModule,
    UsersModule,
    CommunityModule,
    RoutineBuilderModule,
    EmailModule,
  ],
})
export class AppModule {}
