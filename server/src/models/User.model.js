// models/user.model.js

import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    email: { type: String, required: true, unique: true },

    password: { type: String, required: true, select: false },

    phone: { type: String },

    avatar: {
      url: String,
      publicId: String,
    },

    role: {
      type: String,
      enum: ["user", "provider", "admin"],
      default: "user",
    },

    isVerified: { type: Boolean, default: false },

    isBanned: { type: Boolean, default: false },

    providerProfile: {
      services: [String],

      serviceRadius: { type: Number },

      vehicleTypes: [String],

      bio: { type: String },

      isAvailable: { type: Boolean, default: true },

      location: {
        type: {
          type: String,
          enum: ["Point"],
          default: "Point",
        },
        coordinates: {
          type: [Number],
          validate: {
            validator: function (val) {
              return !val || val.length === 2;
            },
            message: "Coordinates must be [lng, lat]"
          }
        },

        avgRating: { type: Number, default: 0 },

        totalReviews: { type: Number, default: 0 },

        totalJobs: { type: Number, default: 0 },
      },

      refreshToken: { type: String, select: false },
    }
  },

  { timestamps: true }

);


// ✅ SAFE GEO INDEX (IMPORTANT)
userSchema.index(
  { "providerProfile.location": "2dsphere" },
  {
    partialFilterExpression: {
      "providerProfile.location.coordinates": { $exists: true },
    },
  }
);

export const User = mongoose.model("User", userSchema);