import { DataSource } from 'typeorm';
import { User } from './auth/entities/user.entity';
import { Project } from './projects/entities/project.entity';
import { WorkItem } from './bugs/entities/WorkItem.entity';
import 'dotenv/config';


export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'bug_management',
  entities: [User, Project, WorkItem],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
  ssl: process.env.DB_USE_SSL === 'true'
    ? { rejectUnauthorized: false }
    : false,
});
