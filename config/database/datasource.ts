import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../../src/users/entities/user.entity';
import { DataSource } from 'typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

export const config = {
  type: 'postgres',
  host: 'db',
  port: 5432,
  username: 'nestuser',
  password: 'nestpassword',
  database: 'nestdb',
  entities: [User],
  migrations: ['dist/migrations/*.js'],
  migrationsTableName: 'migrations_typeorm',
} satisfies PostgresConnectionOptions & TypeOrmModuleOptions;

export default new DataSource(config);
