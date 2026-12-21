import { DatePipe, JsonPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ToastService } from '../../core/services/toast.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog.component';
import { DataTableComponent } from '../../shared/components/data-table.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ModalComponent } from '../../shared/components/modal.component';
import {
  AdminUserItem,
  PermissionItem,
  RoleItem,
  UserStatus,
} from '../../shared/models/domain.models';

type OpsSection = 'media' | 'reports' | 'users' | 'roles' | 'audit' | 'settings';

interface UserFormState {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phone: string;
  status: UserStatus;
  roleIds: string[];
  directPermissions: string[];
  revokedPermissions: string[];
}

interface RoleFormState {
  name: string;
  displayName: string;
  description: string;
  isActive: boolean;
  permissionCodes: string[];
}

const createEmptyUserForm = (): UserFormState => ({
  email: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  phone: '',
  status: 'ACTIVE',
  roleIds: [],
  directPermissions: [],
  revokedPermissions: [],
});

const createEmptyRoleForm = (): RoleFormState => ({
  name: '',
  displayName: '',
  description: '',
  isActive: true,
  permissionCodes: ['dashboard.read'],
});

@Component({
  selector: 'malla-admin-operations-page',
  standalone: true,
  imports: [
    DatePipe,
    JsonPipe,
    FormsModule,
    ConfirmationDialogComponent,
    DataTableComponent,
    LoadingIndicatorComponent,
    ModalComponent,
  ],
  templateUrl: './admin-operations.page.html',
})
export class AdminOperationsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastService);
  protected readonly authService = inject(AuthService);

  protected readonly section = signal<OpsSection>('media');
  protected readonly loading = signal(true);
  protected readonly rows = signal<Array<Record<string, unknown>>>([]);
  protected readonly users = signal<AdminUserItem[]>([]);
  protected readonly roles = signal<RoleItem[]>([]);
  protected readonly assignableRoles = signal<RoleItem[]>([]);
  protected readonly permissions = signal<PermissionItem[]>([]);
  protected readonly reportData = signal<Record<string, unknown>>({});
  protected readonly userSearch = signal('');

  // User modal state
  protected readonly userModalOpen = signal(false);
  protected readonly editingUserId = signal<string | null>(null);
  protected readonly userSaving = signal(false);
  protected readonly userFormSubmitted = signal(false);
  protected readonly userFormError = signal('');
  protected readonly showPassword = signal(false);
  protected readonly showConfirmPassword = signal(false);
  protected readonly deletingUser = signal<AdminUserItem | null>(null);
  protected userForm: UserFormState = createEmptyUserForm();

  // Role modal state
  protected readonly roleModalOpen = signal(false);
  protected readonly editingRole = signal<RoleItem | null>(null);
  protected readonly roleSaving = signal(false);
  protected readonly roleFormSubmitted = signal(false);
  protected readonly roleFormError = signal('');
  protected readonly deletingRole = signal<RoleItem | null>(null);
  protected roleForm: RoleFormState = createEmptyRoleForm();

  protected readonly permissionGroups = computed(() => {
    const groups = new Map<string, PermissionItem[]>();
    for (const perm of this.permissions()) {
      const list = groups.get(perm.module) ?? [];
      list.push(perm);
      groups.set(perm.module, list);
    }
    return Array.from(groups.entries()).map(([module, items]) => ({
      module,
      label: module.replace(/_/g, ' '),
      items,
    }));
  });

  protected readonly permissionDescriptions = computed(() => {
    const map = new Map<string, string>();
    for (const perm of this.permissions()) {
      map.set(perm.code, perm.description ?? perm.code);
    }
    return map;
  });

  protected readonly filteredUsers = computed(() => {
    const q = this.userSearch().trim().toLowerCase();
    if (!q) return this.users();
    return this.users().filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
        u.roleIds.some((r) => r.name.toLowerCase().includes(q) || r.displayName.toLowerCase().includes(q)),
    );
  });

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const sec = (d['section'] as OpsSection | undefined) ?? 'media';
      this.section.set(sec);
      this.load(sec);
    });
  }

  protected heading(): string {
    const map: Record<OpsSection, string> = {
      media: 'Media Library',
      reports: 'CRM & Training Reports',
      users: 'User Management',
      roles: 'Roles & Permissions (RBAC)',
      audit: 'Security Audit Logs',
      settings: 'System Settings',
    };
    return map[this.section()];
  }

  private load(sec: OpsSection): void {
    this.loading.set(true);
    if (sec === 'reports') {
      this.adminApi.getReports().subscribe({
        next: (r) => {
          this.reportData.set(r.data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
      return;
    }

    if (sec === 'users') {
      forkJoin({
        users: this.adminApi.getUsers(),
        roles: this.adminApi.getAssignableRoles().pipe(catchError(() => of(null))),
        permissions: this.adminApi.getAssignablePermissions().pipe(catchError(() => of(null))),
      }).subscribe({
        next: ({ users, roles, permissions }) => {
          this.users.set(users.data);
          if (roles?.data) this.assignableRoles.set(roles.data);
          if (permissions?.data) this.permissions.set(permissions.data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
      return;
    }

    if (sec === 'roles') {
      forkJoin({
        roles: this.adminApi.getRoles(),
        permissions: this.adminApi.getPermissions().pipe(catchError(() => of(null))),
      }).subscribe({
        next: ({ roles, permissions }) => {
          this.roles.set(roles.data);
          if (permissions?.data) this.permissions.set(permissions.data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
      return;
    }

    const req$ =
      sec === 'media'
        ? this.adminApi.getMedia()
        : sec === 'audit'
          ? this.adminApi.getAuditLogs()
          : this.adminApi.getSettings();

    req$.subscribe({
      next: (r) => {
        this.rows.set(r.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  // ---- Users CRUD ----
  protected isSelf(user: AdminUserItem): boolean {
    return this.authService.user()?.userId === user._id;
  }

  protected userHasSuperAdmin(user: AdminUserItem): boolean {
    return user.roleIds.some((r) => r.name === 'SUPER_ADMIN');
  }

  protected canManageUser(user: AdminUserItem): boolean {
    if (this.userHasSuperAdmin(user) && !this.authService.isSuperAdmin()) {
      return false;
    }
    return true;
  }

  protected openAddUserModal(): void {
    this.editingUserId.set(null);
    this.userForm = createEmptyUserForm();
    this.userFormSubmitted.set(false);
    this.userFormError.set('');
    this.showPassword.set(false);
    this.showConfirmPassword.set(false);
    this.userModalOpen.set(true);
  }

  protected openEditUserModal(user: AdminUserItem): void {
    this.editingUserId.set(user._id);
    this.userForm = {
      email: user.email,
      password: '',
      confirmPassword: '',
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? '',
      status: user.status,
      roleIds: user.roleIds.map((r) => r._id),
      directPermissions: [...(user.directPermissions ?? [])],
      revokedPermissions: [...(user.revokedPermissions ?? [])],
    };
    this.userFormSubmitted.set(false);
    this.userFormError.set('');
    this.showPassword.set(false);
    this.showConfirmPassword.set(false);
    this.userModalOpen.set(true);
  }

  protected closeUserModal(): void {
    this.userModalOpen.set(false);
    this.editingUserId.set(null);
    this.userFormSubmitted.set(false);
    this.userFormError.set('');
  }

  protected passwordChecks(): Array<{ label: string; valid: boolean }> {
    const pw = this.userForm.password;
    return [
      { label: 'At least 10 characters', valid: pw.length >= 10 },
      { label: 'Uppercase letter (A-Z)', valid: /[A-Z]/.test(pw) },
      { label: 'Lowercase letter (a-z)', valid: /[a-z]/.test(pw) },
      { label: 'Number (0-9)', valid: /\d/.test(pw) },
      { label: 'Special character (!@#$...)', valid: /[^A-Za-z\d]/.test(pw) },
    ];
  }

  protected isPasswordValid(pw: string): boolean {
    return (
      pw.length >= 10 &&
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$/.test(pw)
    );
  }

  protected getUserFieldErrors(): Record<string, string> {
    const errors: Record<string, string> = {};
    const firstName = this.userForm.firstName.trim();
    const lastName = this.userForm.lastName.trim();
    const email = this.userForm.email.trim();
    const phone = this.userForm.phone.trim();
    const password = this.userForm.password;
    const confirmPassword = this.userForm.confirmPassword;
    const isEdit = !!this.editingUserId();

    if (!firstName) errors['firstName'] = 'First name is required.';
    if (!lastName) errors['lastName'] = 'Last name is required.';
    if (!email) {
      errors['email'] = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors['email'] = 'Enter a valid email address.';
    }
    if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
      errors['phone'] = 'Phone number must be 7-20 valid digits/characters.';
    }

    if (!isEdit || password.length > 0 || confirmPassword.length > 0) {
      if (!password) {
        errors['password'] = 'Password is required.';
      } else if (!this.isPasswordValid(password)) {
        errors['password'] =
          'Password must be at least 10 characters with uppercase, lowercase, number, and special character.';
      }
      if (!confirmPassword) {
        errors['confirmPassword'] = 'Please confirm the password.';
      } else if (confirmPassword !== password) {
        errors['confirmPassword'] = 'Passwords do not match.';
      }
    }

    if (this.userForm.roleIds.length === 0) {
      errors['roleIds'] = 'Select at least one role for this user.';
    }
    return errors;
  }

  protected toggleUserRole(roleId: string): void {
    const exists = this.userForm.roleIds.includes(roleId);
    this.userForm.roleIds = exists
      ? this.userForm.roleIds.filter((id) => id !== roleId)
      : [...this.userForm.roleIds, roleId];

    const rolePerms = this.getSelectedRolePermissions();
    this.userForm.revokedPermissions = this.userForm.revokedPermissions.filter((p) =>
      rolePerms.has(p),
    );
    this.userForm.directPermissions = this.userForm.directPermissions.filter(
      (p) => !rolePerms.has(p),
    );
  }

  protected getRolePermissionGroups(): Array<{
    module: string;
    label: string;
    items: PermissionItem[];
  }> {
    const rolePerms = this.getSelectedRolePermissions();
    if (rolePerms.size === 0 || rolePerms.has('*')) return [];
    return this.permissionGroups()
      .map((grp) => ({
        ...grp,
        items: grp.items.filter((i) => rolePerms.has(i.code)),
      }))
      .filter((grp) => grp.items.length > 0);
  }

  protected getExtraPermissionGroups(): Array<{
    module: string;
    label: string;
    items: PermissionItem[];
  }> {
    const rolePerms = this.getSelectedRolePermissions();
    if (rolePerms.has('*')) return [];
    return this.permissionGroups()
      .map((grp) => ({
        ...grp,
        items: grp.items.filter((i) => !rolePerms.has(i.code)),
      }))
      .filter((grp) => grp.items.length > 0);
  }

  protected getSelectedRolePermissionCount(): number {
    return this.getRolePermissionGroups().reduce((sum, grp) => sum + grp.items.length, 0);
  }

  protected getCheckedRolePermissionCount(): number {
    return this.getRolePermissionGroups().reduce(
      (sum, grp) =>
        sum + grp.items.filter((i) => this.isUserEffectivePermissionChecked(i.code)).length,
      0,
    );
  }

  protected setAllRolePermissionsChecked(checked: boolean): void {
    if (checked) {
      this.userForm.revokedPermissions = [];
      return;
    }
    const allRoleCodes = this.getRolePermissionGroups().flatMap((g) => g.items.map((i) => i.code));
    this.userForm.revokedPermissions = allRoleCodes;
  }

  protected getSelectedRolePermissions(): Set<string> {
    const perms = new Set<string>();
    for (const role of this.assignableRoles()) {
      if (this.userForm.roleIds.includes(role._id)) {
        for (const p of role.permissionCodes ?? []) {
          perms.add(p);
        }
      }
    }
    return perms;
  }

  protected hasSelectedWildcardRole(): boolean {
    return this.getSelectedRolePermissions().has('*');
  }

  protected isUserEffectivePermissionChecked(code: string): boolean {
    if (this.hasSelectedWildcardRole()) return true;
    const fromRole = this.getSelectedRolePermissions().has(code);
    if (fromRole) {
      return !this.userForm.revokedPermissions.includes(code);
    }
    return this.userForm.directPermissions.includes(code);
  }

  protected userPermissionSource(code: string): 'ROLE' | 'DIRECT' | 'REVOKED' | 'NONE' {
    if (this.hasSelectedWildcardRole()) return 'ROLE';
    const fromRole = this.getSelectedRolePermissions().has(code);
    if (fromRole) {
      return this.userForm.revokedPermissions.includes(code) ? 'REVOKED' : 'ROLE';
    }
    return this.userForm.directPermissions.includes(code) ? 'DIRECT' : 'NONE';
  }

  protected activeUserPermissionCount(): number {
    return this.permissions().filter((p) => this.isUserEffectivePermissionChecked(p.code)).length;
  }

  protected toggleUserEffectivePermission(code: string): void {
    if (this.hasSelectedWildcardRole()) return;
    const fromRole = this.getSelectedRolePermissions().has(code);
    if (fromRole) {
      const isRevoked = this.userForm.revokedPermissions.includes(code);
      this.userForm.revokedPermissions = isRevoked
        ? this.userForm.revokedPermissions.filter((p) => p !== code)
        : [...this.userForm.revokedPermissions, code];
      this.userForm.directPermissions = this.userForm.directPermissions.filter((p) => p !== code);
    } else {
      const hasDirect = this.userForm.directPermissions.includes(code);
      this.userForm.directPermissions = hasDirect
        ? this.userForm.directPermissions.filter((p) => p !== code)
        : [...this.userForm.directPermissions, code];
      this.userForm.revokedPermissions = this.userForm.revokedPermissions.filter((p) => p !== code);
    }
  }

  protected resetUserPermissionOverrides(): void {
    this.userForm.directPermissions = [];
    this.userForm.revokedPermissions = [];
  }

  protected saveUser(): void {
    this.userFormSubmitted.set(true);
    this.userFormError.set('');

    const errors = this.getUserFieldErrors();
    if (Object.keys(errors).length > 0) {
      const firstErr = Object.values(errors)[0];
      this.userFormError.set(firstErr);
      return;
    }

    const email = this.userForm.email.trim();
    const firstName = this.userForm.firstName.trim();
    const lastName = this.userForm.lastName.trim();
    const password = this.userForm.password;
    const id = this.editingUserId();

    const payload: Record<string, unknown> = {
      email,
      firstName,
      lastName,
      phone: this.userForm.phone.trim() || undefined,
      roleIds: this.userForm.roleIds,
      directPermissions: this.userForm.directPermissions,
      revokedPermissions: this.userForm.revokedPermissions,
      status: this.userForm.status,
    };
    if (password.length > 0) {
      payload['password'] = password;
    }

    this.userSaving.set(true);
    const req$ = id
      ? this.adminApi.updateUser(id, payload)
      : this.adminApi.createUser(payload);

    req$.subscribe({
      next: () => {
        this.userSaving.set(false);
        this.closeUserModal();
        this.toast.success(id ? 'User Updated' : 'User Created', email);
        this.load('users');
        if (id && id === this.authService.user()?.userId) {
          this.authService.syncProfile().subscribe({ error: () => undefined });
        }
      },
      error: (err: { error?: { message?: string; errors?: Array<{ message?: string }> } }) => {
        this.userSaving.set(false);
        const allServerMsgs =
          err.error?.errors
            ?.map((e) => e.message)
            .filter(Boolean)
            .join(' • ') || err.error?.message;
        const msg = allServerMsgs ?? 'Could not save user account.';
        this.userFormError.set(msg);
        this.toast.error('Save Failed', msg);
      },
    });
  }

  protected confirmDeleteUser(user: AdminUserItem): void {
    this.deletingUser.set(user);
  }

  protected executeDeleteUser(): void {
    const user = this.deletingUser();
    if (!user) return;
    this.adminApi.deleteUser(user._id).subscribe({
      next: () => {
        this.deletingUser.set(null);
        this.toast.success('User Removed', `${user.firstName} ${user.lastName} deactivated.`);
        this.load('users');
      },
      error: (err: { error?: { message?: string } }) => {
        this.deletingUser.set(null);
        this.toast.error('Delete Failed', err.error?.message ?? 'Could not delete user.');
      },
    });
  }

  // ---- Roles & Permissions CRUD ----
  protected openCreateRoleModal(): void {
    this.editingRole.set(null);
    this.roleForm = createEmptyRoleForm();
    this.roleFormSubmitted.set(false);
    this.roleFormError.set('');
    this.roleModalOpen.set(true);
  }

  protected openEditRoleModal(role: RoleItem): void {
    this.editingRole.set(role);
    this.roleForm = {
      name: role.name,
      displayName: role.displayName,
      description: role.description ?? '',
      isActive: role.isActive,
      permissionCodes: [...(role.permissionCodes ?? [])],
    };
    this.roleFormSubmitted.set(false);
    this.roleFormError.set('');
    this.roleModalOpen.set(true);
  }

  protected closeRoleModal(): void {
    this.roleModalOpen.set(false);
    this.editingRole.set(null);
    this.roleFormSubmitted.set(false);
    this.roleFormError.set('');
  }

  protected toggleRolePermission(code: string): void {
    if (this.editingRole()?.name === 'SUPER_ADMIN') return;
    const exists = this.roleForm.permissionCodes.includes(code);
    this.roleForm.permissionCodes = exists
      ? this.roleForm.permissionCodes.filter((p) => p !== code)
      : [...this.roleForm.permissionCodes, code];
  }

  protected isModuleFullySelected(items: PermissionItem[]): boolean {
    return items.length > 0 && items.every((i) => this.roleForm.permissionCodes.includes(i.code));
  }

  protected toggleModulePermissions(items: PermissionItem[]): void {
    if (this.editingRole()?.name === 'SUPER_ADMIN') return;
    const codes = items.map((i) => i.code);
    if (this.isModuleFullySelected(items)) {
      this.roleForm.permissionCodes = this.roleForm.permissionCodes.filter(
        (p) => !codes.includes(p),
      );
    } else {
      const merged = new Set([...this.roleForm.permissionCodes, ...codes]);
      this.roleForm.permissionCodes = Array.from(merged);
    }
  }

  protected saveRole(): void {
    this.roleFormSubmitted.set(true);
    this.roleFormError.set('');
    const editing = this.editingRole();
    const displayName = this.roleForm.displayName.trim();
    const name = this.roleForm.name.trim().toUpperCase().replace(/[^A-Z0-9_]+/g, '_');

    if (!displayName || (!editing && !name)) {
      const msg = 'Role key and Display Name are required.';
      this.roleFormError.set(msg);
      return;
    }

    this.roleSaving.set(true);
    const req$ = editing
      ? this.adminApi.updateRole(editing._id, {
          displayName,
          description: this.roleForm.description.trim(),
          permissionCodes:
            editing.name === 'SUPER_ADMIN' ? ['*'] : this.roleForm.permissionCodes,
          isActive: editing.name === 'SUPER_ADMIN' ? true : this.roleForm.isActive,
        })
      : this.adminApi.createRole({
          name,
          displayName,
          description: this.roleForm.description.trim() || undefined,
          permissionCodes: this.roleForm.permissionCodes,
        });

    req$.subscribe({
      next: () => {
        this.roleSaving.set(false);
        this.closeRoleModal();
        this.toast.success(
          editing ? 'Role Permissions Updated' : 'Role Created',
          displayName,
        );
        this.load('roles');
        this.authService.syncProfile().subscribe({ error: () => undefined });
      },
      error: (err: { error?: { message?: string } }) => {
        this.roleSaving.set(false);
        const msg = err.error?.message ?? 'Could not save role.';
        this.roleFormError.set(msg);
        this.toast.error('Save Failed', msg);
      },
    });
  }

  protected confirmDeleteRole(role: RoleItem): void {
    this.deletingRole.set(role);
  }

  protected executeDeleteRole(): void {
    const role = this.deletingRole();
    if (!role) return;
    this.adminApi.deleteRole(role._id).subscribe({
      next: () => {
        this.deletingRole.set(null);
        this.toast.success('Role Deleted', role.displayName);
        this.load('roles');
      },
      error: (err: { error?: { message?: string } }) => {
        this.deletingRole.set(null);
        this.toast.error('Delete Failed', err.error?.message ?? 'Could not delete role.');
      },
    });
  }

  protected mediaUrl(url: unknown): string {
    return resolveMediaUrl(typeof url === 'string' ? url : '');
  }

  protected uploadAsset(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.adminApi.uploadMediaDirect(file, 'SERVICE').subscribe({
      next: () => {
        input.value = '';
        this.toast.success('Media Uploaded', file.name);
        this.load('media');
      },
      error: (err: { error?: { message?: string } }) => {
        input.value = '';
        this.toast.error('Upload Failed', err.error?.message ?? 'Could not upload media asset.');
      },
    });
  }
}
