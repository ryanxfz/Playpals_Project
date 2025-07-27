import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { ObjectId } from "mongodb";
import * as sportTypeRepository from "../../../db/repository/sporttype.repository";

// Mock the schema modules
jest.mock("../../../db/schema/sporttype.schema", () => ({
  SportTypeModel: {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}));

describe("SportType Repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getSportTypeById", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(
        sportTypeRepository.getSportTypeById("invalid-id")
      ).rejects.toThrow("Invalid SportType ID format");
    });

    it("should throw error for empty string ID", async () => {
      await expect(sportTypeRepository.getSportTypeById("")).rejects.toThrow(
        "Invalid SportType ID format"
      );
    });

    it("should throw error for null ID", async () => {
      await expect(
        sportTypeRepository.getSportTypeById(null as any)
      ).rejects.toThrow("Invalid SportType ID format");
    });

    it("should throw error for undefined ID", async () => {
      await expect(
        sportTypeRepository.getSportTypeById(undefined as any)
      ).rejects.toThrow("Invalid SportType ID format");
    });
  });

  describe("updateSportType", () => {
    it("should throw error for invalid ObjectId format", async () => {
      const updateData = { sportName: "Updated Sport" };
      await expect(
        sportTypeRepository.updateSportType("invalid-id", updateData)
      ).rejects.toThrow("Invalid SportType ID format");
    });

    it("should throw error for empty string ID", async () => {
      const updateData = { sportName: "Updated Sport" };
      await expect(
        sportTypeRepository.updateSportType("", updateData)
      ).rejects.toThrow("Invalid SportType ID format");
    });
  });

  describe("deleteSportType", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(
        sportTypeRepository.deleteSportType("invalid-id")
      ).rejects.toThrow("Invalid SportType ID format");
    });

    it("should throw error for empty string ID", async () => {
      await expect(sportTypeRepository.deleteSportType("")).rejects.toThrow(
        "Invalid SportType ID format"
      );
    });

    it("should throw error for null ID", async () => {
      await expect(
        sportTypeRepository.deleteSportType(null as any)
      ).rejects.toThrow("Invalid SportType ID format");
    });
  });

  describe("ObjectId validation logic", () => {
    it("should accept valid ObjectId strings", () => {
      const validId = new ObjectId().toString();
      expect(ObjectId.isValid(validId)).toBe(true);
    });

    it("should reject invalid ObjectId strings", () => {
      const invalidIds = [
        "invalid-id",
        "123",
        "not-an-object-id",
        "",
        "abcd1234",
        "12345678901234567890123g", // contains invalid character
      ];

      invalidIds.forEach((id) => {
        expect(ObjectId.isValid(id)).toBe(false);
      });
    });

    it("should reject null and undefined values", () => {
      expect(ObjectId.isValid(null as any)).toBe(false);
      expect(ObjectId.isValid(undefined as any)).toBe(false);
    });
  });
});
