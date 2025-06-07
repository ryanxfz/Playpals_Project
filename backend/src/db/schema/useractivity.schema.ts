import mongoose, { Schema } from "mongoose";

export interface IUserActivity {
  userId: mongoose.Types.ObjectId;
  activityId: mongoose.Types.ObjectId;
}

const userActivitySchema = new Schema<IUserActivity>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Add userId"],
    },
    activityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Add activityId"]
    },
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IUserActivity>("UserActivity", userActivitySchema);
