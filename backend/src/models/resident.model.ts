import mongoose, { Document, Schema } from 'mongoose';

export type ResidentCategory = 'OWNER' | 'TENANT' | 'FAMILY_MEMBER';
export type ResidencyStatus = 'ACTIVE' | 'INACTIVE';

export interface IResident extends Document {
  fullName: string;
  fullNameLower: string;
  email?: string | null;
  phone?: string | null;
  flatId: mongoose.Types.ObjectId;
  residentCategory: ResidentCategory;
  isOccupant: boolean;
  relationshipToPrimaryResident?: string | null;
  residencyStatus: ResidencyStatus;
  moveInDate?: Date;
  moveOutDate?: Date;
  userId?: mongoose.Types.ObjectId | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ResidentSchema = new Schema<IResident>(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    // Derived lowercase field for case-insensitive uniqueness at the DB level.
    // Set automatically via pre-validate hook; never accepted from client input.
    fullNameLower: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      default: null,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
      default: null,
    },
    flatId: {
      type: Schema.Types.ObjectId,
      ref: 'Flat',
      required: [true, 'Flat reference is required'],
      index: true,
    },
    residentCategory: {
      type: String,
      enum: {
        values: ['OWNER', 'TENANT', 'FAMILY_MEMBER'],
        message: '{VALUE} is not a valid resident category',
      },
      required: [true, 'Resident category is required'],
    },
    isOccupant: {
      type: Boolean,
      default: false,
    },
    relationshipToPrimaryResident: {
      type: String,
      trim: true,
      maxlength: [50, 'Relationship description cannot exceed 50 characters'],
      default: null,
    },
    residencyStatus: {
      type: String,
      enum: {
        values: ['ACTIVE', 'INACTIVE'],
        message: '{VALUE} is not a valid residency status',
      },
      default: 'ACTIVE',
    },
    moveInDate: {
      type: Date,
      default: null,
    },
    moveOutDate: {
      type: Date,
      default: null,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-validate hook: derive fullNameLower from fullName so the DB unique index
// can enforce case-insensitive uniqueness among active, non-deleted residents.
ResidentSchema.pre('validate', function (next) {
  if (this.isModified('fullName') || !this.fullNameLower) {
    this.fullNameLower = this.fullName.trim().replace(/\s+/g, ' ').toLowerCase();
  }
  next();
});

// Index for querying active residents within a flat
ResidentSchema.index({ flatId: 1, residencyStatus: 1 });

// Index for filtering residents by residency status
ResidentSchema.index({ residencyStatus: 1 });

// Sparse index for account-linking lookups (only on documents with userId set)
ResidentSchema.index({ userId: 1 }, { sparse: true });

// DB-level constraint: prevents duplicate normalized names within the SAME
// flat among active, non-deleted residents — even under concurrent requests
// that both pass the service-level pre-check. The compound key { flatId,
// fullNameLower } allows two different people with the same name to live in
// different flats, which is a real-world scenario in large societies.
// Cross-flat uniqueness ("same person active in two flats") is enforced at
// the service level as a business rule, not as a hard DB constraint.
ResidentSchema.index(
  { flatId: 1, fullNameLower: 1 },
  {
    unique: true,
    partialFilterExpression: { residencyStatus: 'ACTIVE', isDeleted: false },
  }
);

export const Resident = mongoose.model<IResident>('Resident', ResidentSchema);
