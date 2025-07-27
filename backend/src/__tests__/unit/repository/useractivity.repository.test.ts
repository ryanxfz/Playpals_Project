import { ObjectId } from "mongodb";
import { UserActivityModel } from "../../../db/schema/useractivity.schema";
import {
  createUserActivity,
  getAllUserActivities,
  getAllJoinedActivities,
  getAllJoinedUsers,
  deleteUserActivity,
} from "../../../db/repository/useractivity.repository";
import { getAllActivitiesByHost } from "../../../db/repository/activity.repository";

// Mock the models and dependencies
jest.mock("../../../db/schema/useractivity.schema");
jest.mock("../../../db/repository/activity.repository");

describe("UserActivity Repository", () => {
  const mockUserActivityModel = UserActivityModel as jest.Mocked<
    typeof UserActivityModel
  >;
  const mockGetAllActivitiesByHost =
    getAllActivitiesByHost as jest.MockedFunction<
      typeof getAllActivitiesByHost
    >;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createUserActivity", () => {
    it("should create and save a user activity", async () => {
      const mockInput = { userId: "user123", activityId: "activity123" };
      const mockSavedUserActivity = { _id: "ua123", ...mockInput };

      const mockInstance = {
        save: jest.fn().mockResolvedValue(mockSavedUserActivity),
      };
      (mockUserActivityModel as any).mockImplementation(() => mockInstance);

      const result = await createUserActivity(mockInput);

      expect(mockUserActivityModel).toHaveBeenCalledWith(mockInput);
      expect(mockInstance.save).toHaveBeenCalled();
      expect(result).toEqual(mockSavedUserActivity);
    });
  });

  describe("getAllUserActivities", () => {
    it("should return all user activities with populated data", async () => {
      const mockUserActivities = [
        { _id: "ua1", userId: "user1", activityId: "activity1" },
        { _id: "ua2", userId: "user2", activityId: "activity2" },
      ];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockUserActivities),
      };
      mockUserActivityModel.find = jest.fn().mockReturnValue(mockQuery);

      const result = await getAllUserActivities();

      expect(mockUserActivityModel.find).toHaveBeenCalledWith({});
      expect(mockQuery.populate).toHaveBeenCalledWith("userId", "name email");
      expect(mockQuery.lean).toHaveBeenCalled();
      expect(result).toEqual(mockUserActivities);
    });
  });

  describe("getAllJoinedActivities", () => {
    it("should throw error for invalid user ID", async () => {
      const invalidUserId = "invalid-id";

      await expect(getAllJoinedActivities(invalidUserId)).rejects.toThrow(
        "Invalid user ID format"
      );
    });

    it("should return filtered joined activities excluding hosted activities", async () => {
      const validUserId = new ObjectId().toString();
      const mockUserActivities = [
        {
          _id: "ua1",
          userId: validUserId,
          activityId: { _id: "activity1", date: "2024-01-01" },
        },
        {
          _id: "ua2",
          userId: validUserId,
          activityId: { _id: "activity2", date: "2024-01-02" },
        },
      ];
      const mockHostedActivities = [
        { _id: "activity1", title: "Hosted Activity" },
      ];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockUserActivities),
      };
      mockUserActivityModel.find = jest.fn().mockReturnValue(mockQuery);
      mockGetAllActivitiesByHost.mockResolvedValue(mockHostedActivities as any);

      const result = await getAllJoinedActivities(validUserId);

      expect(mockUserActivityModel.find).toHaveBeenCalledWith({
        userId: new ObjectId(validUserId),
      });
      expect(mockGetAllActivitiesByHost).toHaveBeenCalledWith(validUserId);
      expect(result).toHaveLength(1); // Only non-hosted activity
      expect((result[0] as any)._id).toBe("ua2");
    });

    it("should return empty array when user has no activities", async () => {
      const validUserId = new ObjectId().toString();

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([]),
      };
      mockUserActivityModel.find = jest.fn().mockReturnValue(mockQuery);
      mockGetAllActivitiesByHost.mockResolvedValue([]);

      const result = await getAllJoinedActivities(validUserId);

      expect(result).toEqual([]);
    });
  });

  describe("getAllJoinedUsers", () => {
    it("should throw error for invalid activity ID", async () => {
      const invalidActivityId = "invalid-id";

      await expect(getAllJoinedUsers(invalidActivityId)).rejects.toThrow(
        "Invalid activity ID format"
      );
    });

    it("should return all users joined to an activity", async () => {
      const validActivityId = new ObjectId().toString();
      const mockJoinedUsers = [
        { _id: "ua1", userId: "user1", activityId: validActivityId },
        { _id: "ua2", userId: "user2", activityId: validActivityId },
      ];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue(mockJoinedUsers),
      };
      mockUserActivityModel.find = jest.fn().mockReturnValue(mockQuery);

      const result = await getAllJoinedUsers(validActivityId);

      expect(mockUserActivityModel.find).toHaveBeenCalledWith({
        activityId: new ObjectId(validActivityId),
      });
      expect(mockQuery.populate).toHaveBeenCalledWith(
        "userId",
        "name email bio"
      );
      expect(result).toEqual(mockJoinedUsers);
    });

    it("should return empty array when no users joined the activity", async () => {
      const validActivityId = new ObjectId().toString();

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        lean: jest.fn().mockResolvedValue([]),
      };
      mockUserActivityModel.find = jest.fn().mockReturnValue(mockQuery);

      const result = await getAllJoinedUsers(validActivityId);

      expect(result).toEqual([]);
    });
  });

  describe("deleteUserActivity", () => {
    it("should throw error for invalid user ID", async () => {
      const invalidUserId = "invalid-id";
      const validActivityId = new ObjectId().toString();

      await expect(
        deleteUserActivity(invalidUserId, validActivityId)
      ).rejects.toThrow("Invalid user or activity ID format");
    });

    it("should throw error for invalid activity ID", async () => {
      const validUserId = new ObjectId().toString();
      const invalidActivityId = "invalid-id";

      await expect(
        deleteUserActivity(validUserId, invalidActivityId)
      ).rejects.toThrow("Invalid user or activity ID format");
    });

    it("should throw error for both invalid IDs", async () => {
      const invalidUserId = "invalid-user-id";
      const invalidActivityId = "invalid-activity-id";

      await expect(
        deleteUserActivity(invalidUserId, invalidActivityId)
      ).rejects.toThrow("Invalid user or activity ID format");
    });

    it("should successfully delete user activity and return true", async () => {
      const validUserId = new ObjectId().toString();
      const validActivityId = new ObjectId().toString();
      const mockDeletedActivity = {
        _id: "ua123",
        userId: validUserId,
        activityId: validActivityId,
      };

      mockUserActivityModel.findOneAndDelete = jest
        .fn()
        .mockResolvedValue(mockDeletedActivity);

      const result = await deleteUserActivity(validUserId, validActivityId);

      expect(mockUserActivityModel.findOneAndDelete).toHaveBeenCalledWith({
        userId: new ObjectId(validUserId),
        activityId: new ObjectId(validActivityId),
      });
      expect(result).toBe(true);
    });

    it("should return false when user activity not found", async () => {
      const validUserId = new ObjectId().toString();
      const validActivityId = new ObjectId().toString();

      mockUserActivityModel.findOneAndDelete = jest
        .fn()
        .mockResolvedValue(null);

      const result = await deleteUserActivity(validUserId, validActivityId);

      expect(mockUserActivityModel.findOneAndDelete).toHaveBeenCalledWith({
        userId: new ObjectId(validUserId),
        activityId: new ObjectId(validActivityId),
      });
      expect(result).toBe(false);
    });
  });
});
