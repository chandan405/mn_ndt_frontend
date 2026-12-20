import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { AdminApiService } from '../../core/services/admin-api.service';
import { ToastService } from '../../core/services/toast.service';
import { resolveMediaUrl } from '../../core/utils/media-url.util';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog.component';
import { DataTableComponent } from '../../shared/components/data-table.component';
import { LoadingIndicatorComponent } from '../../shared/components/loading-indicator.component';
import { ModalComponent } from '../../shared/components/modal.component';
import {
  ClientItem,
  IndustryItem,
  NdtServiceItem,
  ProjectItem,
  ServiceItem,
  TeamMemberItem,
} from '../../shared/models/domain.models';

type CatalogSection = 'ndt' | 'services' | 'industries' | 'projects' | 'clients' | 'team';

interface TeamFormState {
  fullName: string;
  designation: string;
  department: string;
  category: TeamMemberItem['category'];
  qualificationsText: string;
  certificationsText: string;
  experienceYears: number | null;
  expertiseText: string;
  bio: string;
  photoUrl: string;
  displayOrder: number;
  isVerified: boolean;
  isPublished: boolean;
}

const createEmptyTeamForm = (): TeamFormState => ({
  fullName: '',
  designation: '',
  department: '',
  category: 'LEADERSHIP',
  qualificationsText: '',
  certificationsText: '',
  experienceYears: null,
  expertiseText: '',
  bio: '',
  photoUrl: '',
  displayOrder: 0,
  isVerified: false,
  isPublished: false,
});

@Component({
  selector: 'malla-admin-catalog-page',
  standalone: true,
  imports: [
    FormsModule,
    ConfirmationDialogComponent,
    DataTableComponent,
    ModalComponent,
    LoadingIndicatorComponent,
  ],
  templateUrl: './admin-catalog.page.html',
})
export class AdminCatalogPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastService);
  protected readonly authService = inject(AuthService);

  protected readonly section = signal<CatalogSection>('ndt');
  protected readonly loading = signal(true);
  protected readonly ndtServices = signal<NdtServiceItem[]>([]);
  protected readonly services = signal<ServiceItem[]>([]);
  protected readonly industries = signal<IndustryItem[]>([]);
  protected readonly projects = signal<ProjectItem[]>([]);
  protected readonly clients = signal<ClientItem[]>([]);
  protected readonly team = signal<TeamMemberItem[]>([]);
  protected readonly projectModalOpen = signal(false);
  protected readonly teamModalOpen = signal(false);
  protected readonly editingTeamId = signal<string | null>(null);
  protected readonly teamSaving = signal(false);
  protected readonly teamDeletingMember = signal<TeamMemberItem | null>(null);

  protected newProject = { title: '', location: '', scopeSummary: '', isPublished: true };
  protected teamForm: TeamFormState = createEmptyTeamForm();

  ngOnInit(): void {
    this.route.data.subscribe((d) => {
      const sec = (d['section'] as CatalogSection | undefined) ?? 'ndt';
      this.section.set(sec);
      this.loadSection(sec);
    });
  }

  protected heading(): string {
    const map: Record<CatalogSection, string> = {
      ndt: 'NDT Service Catalog',
      services: 'Consultancy & Third Party Inspection',
      industries: 'Industries Management',
      projects: 'Projects Showcase',
      clients: 'Client Verification & Publishing',
      team: 'Leadership & Team Directory',
    };
    return map[this.section()];
  }

  private loadSection(sec: CatalogSection): void {
    this.loading.set(true);
    switch (sec) {
      case 'ndt':
        this.adminApi.getNdtServices().subscribe({
          next: (r) => {
            this.ndtServices.set(r.data);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
        break;
      case 'services':
        this.adminApi.getServices().subscribe({
          next: (r) => {
            this.services.set(r.data);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
        break;
      case 'industries':
        this.adminApi.getIndustries().subscribe({
          next: (r) => {
            this.industries.set(r.data);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
        break;
      case 'projects':
        this.adminApi.getProjects().subscribe({
          next: (r) => {
            this.projects.set(r.data);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
        break;
      case 'clients':
        this.adminApi.getClients().subscribe({
          next: (r) => {
            this.clients.set(r.data);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
        break;
      case 'team':
        this.adminApi.getTeam().subscribe({
          next: (r) => {
            this.team.set(r.data);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
        break;
    }
  }

  protected toggleNdtVerified(item: NdtServiceItem): void {
    this.adminApi
      .updateNdtService(item._id, { isVerified: !item.isVerified })
      .subscribe(() => {
        this.toast.success('Updated', `${item.code} verification toggled`);
        this.loadSection('ndt');
      });
  }

  protected toggleNdtPublished(item: NdtServiceItem): void {
    this.adminApi
      .updateNdtService(item._id, { isPublished: !item.isPublished })
      .subscribe(() => {
        this.toast.success('Updated', `${item.code} visibility toggled`);
        this.loadSection('ndt');
      });
  }

  protected toggleProjectPublish(proj: ProjectItem): void {
    this.adminApi
      .updateProject(proj._id, { isPublished: !proj.isPublished })
      .subscribe(() => {
        this.toast.success('Updated', proj.title);
        this.loadSection('projects');
      });
  }

  protected createProject(): void {
    if (!this.newProject.title || !this.newProject.scopeSummary) return;
    this.adminApi.createProject(this.newProject).subscribe(() => {
      this.projectModalOpen.set(false);
      this.newProject = { title: '', location: '', scopeSummary: '', isPublished: true };
      this.toast.success('Project Created', 'Added to showcase.');
      this.loadSection('projects');
    });
  }

  protected verifyAndPublishClient(client: ClientItem): void {
    const nextPublish = !client.isPublished;
    this.adminApi
      .updateClient(client._id, {
        verificationStatus: nextPublish ? 'VERIFIED' : 'PENDING_CONFIRMATION',
        isPublished: nextPublish,
      })
      .subscribe(() => {
        this.toast.success('Client Updated', client.name);
        this.loadSection('clients');
      });
  }

  protected toggleTeamVerified(member: TeamMemberItem): void {
    this.adminApi
      .updateTeamMember(member._id, { isVerified: !member.isVerified })
      .subscribe(() => {
        this.toast.success('Team Updated', member.fullName);
        this.loadSection('team');
      });
  }

  protected toggleTeamPublished(member: TeamMemberItem): void {
    this.adminApi
      .updateTeamMember(member._id, { isPublished: !member.isPublished })
      .subscribe(() => {
        this.toast.success('Visibility Updated', member.fullName);
        this.loadSection('team');
      });
  }

  protected openAddTeamModal(): void {
    this.editingTeamId.set(null);
    this.teamForm = createEmptyTeamForm();
    this.teamModalOpen.set(true);
  }

  protected openEditTeamModal(member: TeamMemberItem): void {
    this.editingTeamId.set(member._id);
    this.teamForm = {
      fullName: member.fullName,
      designation: member.designation,
      department: member.department ?? '',
      category: member.category,
      qualificationsText: (member.qualifications ?? []).join(', '),
      certificationsText: (member.certifications ?? []).join(', '),
      experienceYears: member.experienceYears ?? null,
      expertiseText: (member.expertise ?? []).join(', '),
      bio: member.bio ?? '',
      photoUrl: member.photoUrl ?? '',
      displayOrder: member.displayOrder ?? 0,
      isVerified: member.isVerified,
      isPublished: member.isPublished,
    };
    this.teamModalOpen.set(true);
  }

  protected closeTeamModal(): void {
    this.teamModalOpen.set(false);
    this.editingTeamId.set(null);
  }

  protected uploadTeamFormPhoto(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const alt = this.teamForm.fullName.trim() || 'Team Member Photo';
    this.adminApi.uploadMediaDirect(file, 'TEAM', alt).subscribe({
      next: (res) => {
        this.teamForm.photoUrl = res.data.url;
        this.toast.success('Photo Uploaded', file.name);
      },
      error: (err: { error?: { message?: string } }) =>
        this.toast.error('Upload Failed', err.error?.message ?? 'Unsupported image or too large.'),
    });
  }

  protected saveTeamMember(): void {
    const fullName = this.teamForm.fullName.trim();
    const designation = this.teamForm.designation.trim();
    if (!fullName || !designation) {
      this.toast.error('Validation Error', 'Full Name and Designation are required.');
      return;
    }

    const splitCsv = (raw: string): string[] =>
      raw
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

    const payload: Partial<TeamMemberItem> = {
      fullName,
      designation,
      department: this.teamForm.department.trim() || undefined,
      category: this.teamForm.category,
      qualifications: splitCsv(this.teamForm.qualificationsText),
      certifications: splitCsv(this.teamForm.certificationsText),
      expertise: splitCsv(this.teamForm.expertiseText),
      bio: this.teamForm.bio.trim() || undefined,
      photoUrl: this.teamForm.photoUrl.trim(),
      displayOrder: Math.trunc(Number(this.teamForm.displayOrder) || 0),
      isVerified: this.teamForm.isVerified,
      isPublished: this.teamForm.isPublished,
    };

    if (
      this.teamForm.experienceYears !== null &&
      this.teamForm.experienceYears !== undefined &&
      `${this.teamForm.experienceYears}` !== ''
    ) {
      payload.experienceYears = Math.max(0, Math.trunc(Number(this.teamForm.experienceYears)));
    }

    this.teamSaving.set(true);
    const id = this.editingTeamId();
    const request$ = id
      ? this.adminApi.updateTeamMember(id, payload)
      : this.adminApi.createTeamMember(payload);

    request$.subscribe({
      next: () => {
        this.teamSaving.set(false);
        this.closeTeamModal();
        this.toast.success(id ? 'Team Member Updated' : 'Team Member Added', fullName);
        this.loadSection('team');
      },
      error: (err: { error?: { message?: string } }) => {
        this.teamSaving.set(false);
        this.toast.error('Save Failed', err.error?.message ?? 'Could not save team member.');
      },
    });
  }

  protected confirmDeleteTeamMember(member: TeamMemberItem): void {
    this.teamDeletingMember.set(member);
  }

  protected deleteTeamMember(): void {
    const member = this.teamDeletingMember();
    if (!member) return;
    this.adminApi.deleteTeamMember(member._id).subscribe({
      next: () => {
        this.teamDeletingMember.set(null);
        this.toast.success('Team Member Removed', member.fullName);
        this.loadSection('team');
      },
      error: (err: { error?: { message?: string } }) => {
        this.teamDeletingMember.set(null);
        this.toast.error('Delete Failed', err.error?.message ?? 'Could not delete team member.');
      },
    });
  }

  protected resolveUrl(url?: string): string {
    return resolveMediaUrl(url);
  }

  protected uploadNdtImage(item: NdtServiceItem, event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.adminApi.uploadMediaDirect(file, 'SERVICE', item.title).subscribe({
      next: (res) => {
        this.adminApi.updateNdtService(item._id, { heroImageUrl: res.data.url }).subscribe({
          next: () => {
            this.toast.success('Service Image Updated', item.code);
            this.loadSection('ndt');
          },
          error: (err: { error?: { message?: string } }) =>
            this.toast.error('Update Failed', err.error?.message ?? 'Could not save image URL.'),
        });
      },
      error: (err: { error?: { message?: string } }) =>
        this.toast.error('Upload Failed', err.error?.message ?? 'Unsupported image or too large.'),
    });
  }

  protected uploadServiceImage(srv: ServiceItem, event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.adminApi.uploadMediaDirect(file, 'SERVICE', srv.title).subscribe({
      next: (res) => {
        this.adminApi.updateService(srv._id, { heroImageUrl: res.data.url }).subscribe({
          next: () => {
            this.toast.success('Service Image Updated', srv.title);
            this.loadSection('services');
          },
          error: (err: { error?: { message?: string } }) =>
            this.toast.error('Update Failed', err.error?.message ?? 'Could not save image URL.'),
        });
      },
      error: (err: { error?: { message?: string } }) =>
        this.toast.error('Upload Failed', err.error?.message ?? 'Unsupported image or too large.'),
    });
  }

  protected uploadClientLogo(client: ClientItem, event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.adminApi.uploadMediaDirect(file, 'CLIENT', client.name).subscribe({
      next: (res) => {
        this.adminApi.updateClient(client._id, { logoUrl: res.data.url }).subscribe({
          next: () => {
            this.toast.success('Client Logo Uploaded', client.name);
            this.loadSection('clients');
          },
          error: (err: { error?: { message?: string } }) =>
            this.toast.error('Update Failed', err.error?.message ?? 'Could not save client logo.'),
        });
      },
      error: (err: { error?: { message?: string } }) =>
        this.toast.error('Upload Failed', err.error?.message ?? 'Unsupported image or too large.'),
    });
  }
}
