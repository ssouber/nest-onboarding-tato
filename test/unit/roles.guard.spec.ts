import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '@api/guards/roles.guard';
import { Roles } from '@api/decorators/roles.decorator';
import { Role } from '@common/domains/users/domain/role.enum';
import { ForbiddenException } from '@common/exceptions/http/forbidden.exception';

@Roles(Role.Admin)
class AdminController {
  list(): void {}

  @Roles(Role.Patient)
  patientOnly(): void {}
}

class OpenController {
  open(): void {}
}

const contextFor = (
  controller: new () => object,
  handlerName: string,
  role: Role,
): ExecutionContext =>
  ({
    getHandler: () =>
      Object.getOwnPropertyDescriptor(controller.prototype, handlerName)
        ?.value as () => void,
    getClass: () => controller,
    switchToHttp: () => ({
      getRequest: () => ({ user: { id: 1, role } }),
    }),
  }) as unknown as ExecutionContext;

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  it('should allow any role when no roles metadata is set', () => {
    const context = contextFor(OpenController, 'open', Role.Patient);

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow a user whose role is in the class roles', () => {
    const context = contextFor(AdminController, 'list', Role.Admin);

    expect(guard.canActivate(context)).toBe(true);
  });

  it('should throw ForbiddenException when the role is not allowed', () => {
    const context = contextFor(AdminController, 'list', Role.Patient);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('should let handler roles override class roles', () => {
    const context = contextFor(AdminController, 'patientOnly', Role.Admin);

    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });
});
