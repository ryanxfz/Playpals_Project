import mongoose, { Schema } from "mongoose";

export interface IActivity {
  _id: string
  title: string;
  description: string;
  date: Date;
  sportType: mongoose.Types.ObjectId;
  venue: mongoose.Types.ObjectId;
  maxPlayers: number;
  hostId: mongoose.Types.ObjectId;
  status: "UPCOMING" | "COMPLETED" | "CANCELLED"; // Update this line
}

const activitySchema = new Schema<IActivity>(
  {
    title: {
      type: String,
      required: [true, "Add activity title"],
      maxlength: [50, "Title can't be more than 50 characters"]
    },
    description: {
      type: String,
      maxlength: [200, "Description can't be mroe than 200 characters"]
    },
    date: {
      type: Date,
      default: Date.now
    },
    sportType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SportType",
      required: true
    },
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: true
    },
    maxPlayers: {
      type: Number,
      min: 0
    },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: [
        "UPCOMING",     // was "upcoming"
        "COMPLETED",    // was "completed"  
        "CANCELLED" 
      ],
      default: "UPCOMING",
    }
  },
  {
    timestamps: true
  }
);

export const ActivityModel = mongoose.model<IActivity>("Activity", activitySchema, "Activity");


