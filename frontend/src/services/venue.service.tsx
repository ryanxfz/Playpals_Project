import { API_BASE_URL } from "../constants";

export interface IVenue {
  _id?: string;
  name: string;
  address: string;
  location: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export const venueService = {
  // Create venue
  async createVenue(
    venue: Omit<IVenue, "_id" | "createdAt" | "updatedAt">
  ): Promise<IVenue> {
    const response = await fetch(`${API_BASE_URL}/venue`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(venue),
    });
    if (!response.ok) throw new Error("Failed to create venue");
    return response.json();
  },

  // Get all venues
  async getAllVenues(): Promise<IVenue[]> {
    const response = await fetch(`${API_BASE_URL}/venue`);
    if (!response.ok) throw new Error("Failed to fetch venues");
    return response.json();
  },

  // Get venue by ID
  async getVenueById(id: string): Promise<IVenue> {
    const response = await fetch(`${API_BASE_URL}/venue/${id}`);
    if (!response.ok) throw new Error("Failed to fetch venue");
    return response.json();
  },

  // Search venues by name
  async searchVenuesByName(name: string): Promise<IVenue[]> {
    const response = await fetch(
      `${API_BASE_URL}/venue/name?name=${encodeURIComponent(name)}`
    );
    if (!response.ok) throw new Error("Failed to search venues");
    return response.json();
  },

  // Search venues by address
  async searchVenuesByAddress(address: string): Promise<IVenue[]> {
    const response = await fetch(
      `${API_BASE_URL}/venue/address?name=${encodeURIComponent(address)}`
    );
    if (!response.ok) throw new Error("Failed to search venues");
    return response.json();
  },

  // Update venue
  async updateVenue(id: string, venue: Partial<IVenue>): Promise<IVenue> {
    const response = await fetch(`${API_BASE_URL}/venue/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(venue),
    });
    if (!response.ok) throw new Error("Failed to update venue");
    return response.json();
  },

  // Delete venue
  async deleteVenue(
    id: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE_URL}/venue/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete venue");
    return response.json();
  },
};
