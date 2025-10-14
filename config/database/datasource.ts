import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../../src/users/entities/user.entity';
import { DataSource } from 'typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

export const config = {
  type: 'postgres',
  host: process.env.DB_HOST || 'pgsql',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'nest',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || 'nest-template',
  entities: [User],
  migrations: ['dist/migrations/*.js'],
  migrationsTableName: 'migrations_typeorm',
} satisfies PostgresConnectionOptions & TypeOrmModuleOptions;

export default new DataSource(config);
