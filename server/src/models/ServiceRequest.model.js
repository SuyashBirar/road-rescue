import mongoose from 'mongoose';

const serviceRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'inProgress', 'completed', 'cancelled'],
      default: 'pending'
    },
    problemType: {
      type: String,
      enum: ['tyre', 'battery', 'fuel', 'towing', 'lockout', 'other'],
      required: true
    },
    description: { type: String },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number] }, // [lng, lat]
      address: { type: String }
    },
    images: [{ url: String, publicId: String }],
    estimatedCost: { type: Number },
    finalCost: { type: Number },
    acceptedAt: { type: Date },
    completedAt: { type: Date }
  },
  { timestamps: true }
);

serviceRequestSchema.index({ location: '2dsphere' });

export const ServiceRequest = mongoose.model('ServiceRequest', serviceRequestSchema);