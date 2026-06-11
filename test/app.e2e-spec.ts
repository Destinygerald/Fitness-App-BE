import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { AuthDto } from '../src/modules/auth/dto/auth.dto';
import { EditUserDto } from 'src/user/dto';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let access_token: string;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
      }),
    );

    await app.init();
    await app.listen(3333);

    prisma = app.get(PrismaService);
    await prisma.cleanDb();
  });

  afterAll(() => {
    app.close();
  });

  describe('Auth', () => {
    describe('register', () => {
      it('should signup', () => {
        const dto: AuthDto = {
          email: 'test@gmail.com',
          password: '123',
        };

        return request(app.getHttpServer())
          .post('/auth/register')
          .set('Accept', 'appliction/json')
          .send(dto)
          .expect(HttpStatus.CREATED);
      });

      it('throw error [email exist]', () => {
        const dto: AuthDto = {
          email: 'test@gmail.com',
          password: '123',
        };

        return request(app.getHttpServer())
          .post('/auth/register')
          .set('Accept', 'appliction/json')
          .send(dto)
          .expect(403);
      });

      it('throw error [email required]', () => {
        const dto: AuthDto = {
          email: '',
          password: '123',
        };

        return request(app.getHttpServer())
          .post('/auth/register')
          .set('Accept', 'appliction/json')
          .send(dto)
          .expect(400);
      });

      it('throw error [password required]', () => {
        const dto: AuthDto = {
          email: 'test@gmail.com',
          password: '',
        };

        return request(app.getHttpServer())
          .post('/auth/register')
          .set('Accept', 'appliction/json')
          .send(dto)
          .expect(400);
      });
    });

    describe('login', () => {
      const dto: AuthDto = {
        email: 'test@gmail.com',
        password: '123',
      };

      const dto_1: AuthDto = {
        email: 'tet@gmail.com',
        password: '123',
      };

      const dto_2: AuthDto = {
        email: 'test@gmail.com',
        password: '13',
      };

      it('should throw error [invalid email]', () => {
        return request(app.getHttpServer())
          .post('/auth/login')
          .set('Accept', 'appliction/json')
          .send(dto_1)
          .expect(403);
      });

      it('should throw error [invalid password]', () => {
        return request(app.getHttpServer())
          .post('/auth/login')
          .set('Accept', 'appliction/json')
          .send(dto_2)
          .expect(403);
      });

      it('should login', () => {
        return request(app.getHttpServer())
          .post('/auth/login')
          .set('Accept', 'appliction/json')
          .send(dto)
          .expect(HttpStatus.OK)
          .then(function (res) {
            access_token = res.body.access_token;
          });
      });
    });
  });

  describe('User', () => {
    describe('Get me', () => {
      it('Get a user info', () => {
        return request(app.getHttpServer())
          .get('/users/me')
          .set('Authorization', `Bearer ${access_token}`)
          .expect(200);
      });

      it('Should throw unauthorized', () => {
        return request(app.getHttpServer())
          .get('/users/me')
          .set('Authorization', `Bearer ${access_token}xxxxxxx`)
          .expect(401);
      });

      it('Edit user info', async () => {
        const dto: EditUserDto = {
          firstName: 'John',
          lastName: 'Doe',
        };

        const response = await request(app.getHttpServer())
          .patch(`/users/edit`)
          .set('Authorization', `Bearer ${access_token}`)
          .send(dto);

        expect(response.statusCode).toBe(200);
        expect(response.body.firstName).toBe(dto.firstName);
        expect(response.body.lastName).toBe(dto.lastName);
      });
    });
  });

  // describe('Bookmarks', () => {})
});
