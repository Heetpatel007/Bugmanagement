import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BugsModule } from './bugs/bugs.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectsModule } from './projects/projects.module';
import { TicketActivityModule } from './ticketActivity/ticketActivity.module';
import { CommentsModule } from './comments/comments.module';
import { ProfileModule } from './profile/profile.module';
import { SettingsModule } from './settings/settings.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: parseInt(config.get<string>('DB_PORT') || '5432', 10),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: true, // will be disabled in production!
        ssl: config.get('DB_USE_SSL') === 'true' ? {
          rejectUnauthorized: false // This is needed for RDS connections
        } : false
      }),
    }),
    AuthModule,
    ProjectsModule,
    BugsModule,
    TicketActivityModule,
    CommentsModule,
    ProfileModule,
    SettingsModule,
  ],
})
export class AppModule {}
