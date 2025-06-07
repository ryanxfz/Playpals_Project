import mongoose, { Schema } from "mongoose";

export interface IGeoPoint {
  latitude: number;
  longitude: number;
}
export interface IVenue {
  name: string;
  address: string;
  location: IGeoPoint;
}

const geoPointSchema = new mongoose.Schema<IGeoPoint>({
    latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90
    },
    longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180
    }
}, {_id: false});

const venueSchema = new mongoose.Schema<IVenue>({
  name: {
    type: String,
    required: true,
    minlength: 1
  },
  address: {
    type: String,
    required: true
  },
  location: {
    type: geoPointSchema,
    required: true
  }
}, {
  timestamps: true
});

export const VenueModel = mongoose.model<IVenue>('Venue', venueSchema, "Venue");
