import { Request as ExpressRequest } from 'express';
import { User } from '@common/domains/users/domain/user.entity';

export type AuthenticatedRequest = ExpressRequest & { user: User };
