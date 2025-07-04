import { MessageModel, IMessage } from "../schema/chat.schema";
import { ObjectId } from "mongodb";

export async function createMessage(
  activityId: string,
  senderId: string,
  message: string,
  messageType: "text" | "system" = "text"
): Promise<IMessage> {
  if (!ObjectId.isValid(activityId)) {
    throw new Error("Invalid activity ID format");
  }
  if (!ObjectId.isValid(senderId)) {
    throw new Error("Invalid sender ID format");
  }

  const newMessage = new MessageModel({
    activityId: new ObjectId(activityId),
    senderId: new ObjectId(senderId),
    message,
    messageType,
  });

  return await newMessage.save();
}

export async function getMessagesByActivity(
  activityId: string,
  limit: number = 50,
  offset: number = 0
): Promise<IMessage[]> {
  if (!ObjectId.isValid(activityId)) {
    throw new Error("Invalid activity ID format");
  }

  return await MessageModel.find({
    activityId: new ObjectId(activityId),
  })
    .populate("senderId", "name email")
    .sort({ timestamp: -1 })
    .limit(limit)
    .skip(offset)
    .lean();
}

export async function getLatestMessagesByActivity(
  activityId: string
): Promise<IMessage | null> {
  if (!ObjectId.isValid(activityId)) {
    throw new Error("Invalid activity ID format");
  }

  return await MessageModel.findOne({
    activityId: new ObjectId(activityId),
  })
    .populate("senderId", "name email")
    .sort({ timestamp: -1 })
    .lean();
}