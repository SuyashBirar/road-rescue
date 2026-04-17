import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['request_created', 'request_accepted', 'request_completed', 'request_cancelled', 'review_received', 'system'],
      required: true
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    relatedRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest' }
  },
  { timestamps: true }
);

export const Notification = mongoose.model('Notification', notificationSchema);