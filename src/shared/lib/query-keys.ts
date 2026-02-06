export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    login: () => [...queryKeys.auth.all, 'login'] as const,
    refresh: () => [...queryKeys.auth.all, 'refresh'] as const,
    logout: () => [...queryKeys.auth.all, 'logout'] as const,
  },
  menu: {
    all: ['menu'] as const,
    list: (systemType?: string) => [...queryKeys.menu.all, 'list', systemType || 'HR'] as const,
    permissions: (roleId: string) => [...queryKeys.menu.all, 'permissions', roleId] as const,
  },
  user: {
    all: ['user'] as const,
    list: () => [...queryKeys.user.all, 'list'] as const,
    roles: () => [...queryKeys.user.all, 'roles'] as const,
    detail: (id: string) => [...queryKeys.user.all, 'detail', id] as const,
  },
  role: {
    all: ['role'] as const,
    list: () => [...queryKeys.role.all, 'list'] as const,
  },
}
