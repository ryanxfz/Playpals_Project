import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { ObjectId } from "mongodb";
import * as userRepository from "../../../db/repository/user.repository";

// Mock the entire schema module
jest.mock("../../../db/schema/user.schema", () => ({
  UserModel: {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}));

// Import mocked UserModel after mocking
import { UserModel } from "../../../db/schema/user.schema";
const mockedUserModel = UserModel as jest.Mocked<typeof UserModel>;

describe("User Repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getUserById", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(userRepository.getUserById("invalid-id")).rejects.toThrow(
        "Invalid User ID format"
      );
    });

    it("should throw error for empty string ID", async () => {
      await expect(userRepository.getUserById("")).rejects.toThrow(
        "Invalid User ID format"
      );
    });
  });

  describe("updateUser", () => {
    it("should throw error for invalid ObjectId format", async () => {
      const updateData = { name: "Updated Name" };
      await expect(
        userRepository.updateUser("invalid-id", updateData)
      ).rejects.toThrow("Invalid User ID format");
    });
  });

  describe("deleteUser", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(userRepository.deleteUser("invalid-id")).rejects.toThrow(
        "Invalid User ID format"
      );
    });
  });
});
