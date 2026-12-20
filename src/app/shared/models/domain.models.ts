export interface OfficeLocation {
  _id: string;
  name: string;
  type: 'HEAD_OFFICE' | 'BRANCH_OFFICE' | 'TRAINING_CENTER';
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district?: string;
  state: string;
  postalCode: string;
  country: string;
  phones: string[];
  emails: string[];
  isPrimary: boolean;
}

export interface CompanyProfile {
  _id: string;
  companyName: string;
  legalName: string;
  tagline: string;
  serviceTagline: string;
  establishedYear?: number;
  aboutSummary: string;
  vision: string;
  mission: string[];
  whyChooseUs: string[];
  qualityPolicy: string[];
  safetyCommitment: string[];
  standardsFollowed: string[];
  primaryEmail?: string;
  secondaryEmail?: string;
  primaryPhone?: string;
  secondaryPhone?: string;
  logoUrl?: string;
  markUrl?: string;
  locations?: OfficeLocation[];
  verificationNotes?: string[];
}

export type NdtCategory =
  | 'CONVENTIONAL_NDT'
  | 'ADVANCED_NDT'
  | 'CIVIL_NDT'
  | 'CONDITION_MONITORING';

export interface NdtServiceItem {
  _id: string;
  code: string;
  slug: string;
  title: string;
  category: NdtCategory;
  heroImageUrl?: string;
  introduction: string;
  technicalExplanation: string;
  workingPrinciple?: string;
  applications: string[];
  benefits: string[];
  inspectionProcess: string[];
  equipmentInfo: string[];
  standards: string[];
  isVerified: boolean;
  isPublished: boolean;
  relatedServices?: NdtServiceItem[];
}

export interface ServiceItem {
  _id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  heroImageUrl?: string;
  keyOfferings: string[];
  deliverables: string[];
  applicableStandards: string[];
}

export interface IndustryItem {
  _id: string;
  slug: string;
  name: string;
  shortDescription: string;
  overview: string;
  inspectionRequirements: string[];
  verifiedCapabilities: string[];
  heroImageUrl?: string;
  clarificationNote?: string;
}

export interface ProjectItem {
  _id: string;
  slug: string;
  title: string;
  clientNameDisplay?: string;
  location?: string;
  scopeSummary: string;
  challenge?: string;
  solution?: string;
  methodsUsed: string[];
  standardsApplied: string[];
  completionYear?: number;
  status: 'COMPLETED' | 'ONGOING' | 'ARCHIVED';
  heroImageUrl?: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface TeamMemberItem {
  _id: string;
  fullName: string;
  designation: string;
  department?: string;
  category: 'LEADERSHIP' | 'ENGINEER' | 'TECHNICIAN' | 'INSPECTION';
  qualifications: string[];
  certifications: string[];
  experienceYears?: number;
  expertise: string[];
  bio?: string;
  photoUrl?: string;
  displayOrder?: number;
  isVerified: boolean;
  isPublished: boolean;
}

export interface ClientItem {
  _id: string;
  name: string;
  slug: string;
  industry?: string;
  logoUrl?: string;
  websiteUrl?: string;
  description?: string;
  verificationStatus: 'VERIFIED' | 'PENDING_CONFIRMATION';
  isPublished: boolean;
}

export interface TestimonialItem {
  _id: string;
  clientName: string;
  clientCompany: string;
  designation?: string;
  quote: string;
  isVerified: boolean;
  isPublished: boolean;
}

export interface TrainingCourseItem {
  _id: string;
  code: string;
  slug: string;
  title: string;
  methodCode: string;
  level: string;
  authorizationBasis: string;
  summary: string;
  durationDays: number;
  theoryHours?: number;
  practicalHours?: number;
  eligibilityCriteria: string[];
  syllabusModules: Array<{ title: string; topics: string[] }>;
  examinationNote?: string;
  feeInr?: number;
  isPublished?: boolean;
  batches?: TrainingBatchItem[];
}

export interface TrainingBatchItem {
  _id: string;
  batchCode: string;
  courseId: string | { _id: string; code: string; title: string; slug: string };
  locationName: string;
  startDate: string;
  endDate: string;
  mode: string;
  capacity: number;
  enrolledCount: number;
  status: string;
  isPublished?: boolean;
}

export interface TrainingRegistrationItem {
  _id: string;
  registrationNumber: string;
  courseId: string | { _id: string; code: string; title: string };
  batchId: string | { _id: string; batchCode: string; startDate?: string; locationName?: string };
  candidateName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  companyOrOrganization?: string;
  highestQualification: string;
  ndtExperienceYears?: number;
  address?: string;
  city?: string;
  state?: string;
  status: string;
  reviewNotes?: string;
  createdAt?: string;
}

export type GalleryCategory = 'TRAINING' | 'MACHINES' | 'EVENTS' | 'SERVICES';

export interface GalleryItem {
  _id: string;
  title: string;
  slug: string;
  category: GalleryCategory;
  description?: string;
  imageUrl: string;
  location?: string;
  capturedDate?: string;
  tags: string[];
  isFeatured: boolean;
  displayOrder: number;
  isPublished: boolean;
}

export interface EnquiryItem {
  _id: string;
  enquiryNumber: string;
  customerName: string;
  email: string;
  phone: string;
  companyName?: string;
  industry?: string;
  requestedServices: string[];
  projectLocation?: string;
  projectDescription: string;
  expectedDate?: string;
  assignedTo?: { _id: string; firstName: string; lastName: string; email: string } | string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status:
    | 'NEW'
    | 'ASSIGNED'
    | 'IN_PROGRESS'
    | 'AWAITING_CUSTOMER'
    | 'QUOTED'
    | 'WON'
    | 'LOST'
    | 'CLOSED';
  followUpDate?: string;
  createdAt: string;
  activities?: Array<{
    _id: string;
    activityType: string;
    summary: string;
    details?: string;
    createdAt: string;
    createdBy?: { firstName: string; lastName: string };
  }>;
}

export interface PermissionItem {
  _id: string;
  code: string;
  module: string;
  action: string;
  description?: string;
}

export interface RoleItem {
  _id: string;
  name: string;
  displayName: string;
  description?: string;
  permissionCodes: string[];
  isSystemRole: boolean;
  isActive: boolean;
  userCount?: number;
}

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface AdminUserItem {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  roleIds: Array<{ _id: string; name: string; displayName: string; permissionCodes?: string[] }>;
  directPermissions: string[];
  revokedPermissions?: string[];
  status: UserStatus;
  userType: string;
  lastLoginAt?: string;
  createdAt?: string;
}
