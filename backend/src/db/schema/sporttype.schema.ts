import mongoose, { Schema } from "mongoose";

export interface ISportType {
  sportName: string;
}

const sportTypeSchema = new Schema<ISportType>(
  {
    sportName: {
      type: String,
      required: [true, "Add sport type name"],
      maxlength: [50, "Sport name can't be more than 50 characters"]
    },
  },
  {
    timestamps: true
  }
);

export const SportTypeModel = mongoose.model<ISportType>("SportType", sportTypeSchema, "SportType");

