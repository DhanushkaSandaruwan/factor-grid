import mongoose from 'mongoose';

/**
 * The installation's organization: one name and one logo, shown to everyone.
 * Only the deployment administrator can change them. There is one document.
 */
const organizationSettingsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'organization' },
    name: { type: String, trim: true, maxlength: 120, default: '' },
    logo: {
      data: { type: Buffer },
      contentType: { type: String, maxlength: 40 },
      updatedAt: { type: Date },
    },
  },
  { timestamps: true, collection: 'organization_settings' },
);

export const OrganizationSettings =
  mongoose.models.OrganizationSettings ||
  mongoose.model('OrganizationSettings', organizationSettingsSchema);
