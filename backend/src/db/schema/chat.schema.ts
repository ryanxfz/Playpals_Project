import mongoose, { Schema, Document } from "mongoose";

export interface IMessage extends Document {
  _id: string;
  activityId: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  message: string;
  timestamp: Date;
  messageType: "text" | "system";
}

const messageSchema = new Schema<IMessage>(
  {
    activityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
      maxlength: 500,
    },
    messageType: {
      type: String,
      enum: ["text", "system"],
      default: "text",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
messageSchema.index({ activityId: 1, timestamp: -1 });

export const MessageModel = mongoose.model<IMessage>("Message", messageSchema);