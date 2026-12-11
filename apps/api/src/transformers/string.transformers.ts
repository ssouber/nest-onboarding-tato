import { TransformFnParams } from 'class-transformer';

export const trim = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

export const emptyToNull = ({ value }: TransformFnParams): unknown =>
  value === '' ? null : value;
