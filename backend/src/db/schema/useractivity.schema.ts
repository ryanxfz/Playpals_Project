import mongoose, { Schema } from "mongoose";

export interface IUserActivity {
  userId: mongoose.Types.ObjectId;
  activityId: mongoose.Types.ObjectId;
}

const userActivitySchema = new Schema<IUserActivity>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Add userId"],
    },
    activityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
      required: [true, "Add activityId"]
    },
  },
  {
    timestamps: true
  }
);

export const UserActivityModel = mongoose.model<IUserActivity>("UserActivity", userActivitySchema, "UserActivity");
