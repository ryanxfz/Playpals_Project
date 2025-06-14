import { API_BASE_URL } from "../constants";

export interface ISportType {
  _id?: string;
  sportName: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export const sportTypeService = {
  // Create sport type
  async createSportType(
    sportType: Omit<ISportType, "_id" | "createdAt" | "updatedAt">
  ): Promise<ISportType> {
    const response = await fetch(`${API_BASE_URL}/sporttype`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sportType),
    });
    if (!response.ok) throw new Error("Failed to create sport type");
    return response.json();
  },

  // Get all sport types
  async getAllSportTypes(): Promise<ISportType[]> {
    const response = await fetch(`${API_BASE_URL}/sporttype`);
    if (!response.ok) throw new Error("Failed to fetch sport types");
    return response.json();
  },

  // Get sport type by ID
  async getSportTypeById(id: string): Promise<ISportType> {
    const response = await fetch(`${API_BASE_URL}/sporttype/${id}`);
    if (!response.ok) throw new Error("Failed to fetch sport type");
    return response.json();
  },

  // Update sport type
  async updateSportType(
    id: string,
    sportType: Partial<ISportType>
  ): Promise<ISportType> {
    const response = await fetch(`${API_BASE_URL}/sporttype/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sportType),
    });
    if (!response.ok) throw new Error("Failed to update sport type");
    return response.json();
  },

  // Delete sport type
  async deleteSportType(
    id: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE_URL}/sporttype/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete sport type");
    return response.json();
  },
};
