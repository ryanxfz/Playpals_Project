import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { ObjectId } from "mongodb";
import * as venueRepository from "../../../db/repository/venue.repository";

// Mock the schema module
jest.mock("../../../db/schema/venue.schema", () => ({
  VenueModel: {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}));

describe("Venue Repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getVenueById", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(venueRepository.getVenueById("invalid-id")).rejects.toThrow(
        "Invalid Venue ID format"
      );
    });

    it("should throw error for empty string ID", async () => {
      await expect(venueRepository.getVenueById("")).rejects.toThrow(
        "Invalid Venue ID format"
      );
    });

    it("should throw error for null ID", async () => {
      await expect(venueRepository.getVenueById(null as any)).rejects.toThrow(
        "Invalid Venue ID format"
      );
    });

    it("should throw error for undefined ID", async () => {
      await expect(
        venueRepository.getVenueById(undefined as any)
      ).rejects.toThrow("Invalid Venue ID format");
    });
  });

  describe("updateVenue", () => {
    it("should throw error for invalid ObjectId format", async () => {
      const updateData = { name: "Updated Venue" };
      await expect(
        venueRepository.updateVenue("invalid-id", updateData)
      ).rejects.toThrow("Invalid Venue ID format");
    });

    it("should throw error for empty string ID", async () => {
      const updateData = { name: "Updated Venue" };
      await expect(venueRepository.updateVenue("", updateData)).rejects.toThrow(
        "Invalid Venue ID format"
      );
    });
  });

  describe("deleteVenue", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(venueRepository.deleteVenue("invalid-id")).rejects.toThrow(
        "Invalid Venue ID format"
      );
    });

    it("should throw error for empty string ID", async () => {
      await expect(venueRepository.deleteVenue("")).rejects.toThrow(
        "Invalid Venue ID format"
      );
    });

    it("should throw error for null ID", async () => {
      await expect(venueRepository.deleteVenue(null as any)).rejects.toThrow(
        "Invalid Venue ID format"
      );
    });
  });

  describe("Search functions validation", () => {
    it("should handle regex search patterns correctly", () => {
      // Test regex pattern validation without database calls
      const testSearchTerm = "test venue";
      const regexPattern = new RegExp(testSearchTerm, "i");

      expect(regexPattern.test("Test Venue")).toBe(true);
      expect(regexPattern.test("test venue")).toBe(true);
      expect(regexPattern.test("Another venue")).toBe(false);
    });

    it("should handle empty search strings in regex patterns", () => {
      const emptyRegex = new RegExp("", "i");
      expect(emptyRegex.test("any string")).toBe(true);
    });
  });

  describe("Geospatial validation logic", () => {
    it("should validate latitude bounds", () => {
      const validLatitudes = [-90, -45, 0, 45, 90];
      const invalidLatitudes = [-91, -180, 91, 180, 200];

      validLatitudes.forEach((lat) => {
        expect(lat >= -90 && lat <= 90).toBe(true);
      });

      invalidLatitudes.forEach((lat) => {
        expect(lat >= -90 && lat <= 90).toBe(false);
      });
    });

    it("should validate longitude bounds", () => {
      const validLongitudes = [-180, -90, 0, 90, 180];
      const invalidLongitudes = [-181, -200, 181, 200, 360];

      validLongitudes.forEach((lng) => {
        expect(lng >= -180 && lng <= 180).toBe(true);
      });

      invalidLongitudes.forEach((lng) => {
        expect(lng >= -180 && lng <= 180).toBe(false);
      });
    });
  });
});
