import { 
  type User, type InsertUser, 
  type Platform, type InsertPlatform,
  type Conversation, type InsertConversation,
  type Message, type InsertMessage,
  type PlatformResponse, type InsertPlatformResponse,
  users, platforms, conversations, messages, platformResponses
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getPlatforms(userId?: string): Promise<Platform[]>;
  getPlatform(id: string): Promise<Platform | undefined>;
  createPlatform(platform: InsertPlatform): Promise<Platform>;
  updatePlatformStatus(id: string, status: string): Promise<Platform | undefined>;
  
  getConversations(userId?: string): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  
  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  createPlatformResponse(response: InsertPlatformResponse): Promise<PlatformResponse>;
  getPlatformResponses(messageId: string): Promise<PlatformResponse[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getPlatforms(userId?: string): Promise<Platform[]> {
    if (userId) {
      return db.select().from(platforms).where(eq(platforms.userId, userId));
    }
    return db.select().from(platforms);
  }

  async getPlatform(id: string): Promise<Platform | undefined> {
    const [platform] = await db.select().from(platforms).where(eq(platforms.id, id));
    return platform;
  }

  async createPlatform(platform: InsertPlatform): Promise<Platform> {
    const [newPlatform] = await db.insert(platforms).values(platform).returning();
    return newPlatform;
  }

  async updatePlatformStatus(id: string, status: string): Promise<Platform | undefined> {
    const [updated] = await db
      .update(platforms)
      .set({ status, updatedAt: new Date() })
      .where(eq(platforms.id, id))
      .returning();
    return updated;
  }

  async getConversations(userId?: string): Promise<Conversation[]> {
    if (userId) {
      return db.select().from(conversations)
        .where(eq(conversations.userId, userId))
        .orderBy(desc(conversations.updatedAt));
    }
    return db.select().from(conversations).orderBy(desc(conversations.updatedAt));
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation;
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [newConversation] = await db.insert(conversations).values(conversation).returning();
    return newConversation;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async createPlatformResponse(response: InsertPlatformResponse): Promise<PlatformResponse> {
    const [newResponse] = await db.insert(platformResponses).values(response).returning();
    return newResponse;
  }

  async getPlatformResponses(messageId: string): Promise<PlatformResponse[]> {
    return db.select().from(platformResponses).where(eq(platformResponses.messageId, messageId));
  }
}

export const storage = new DatabaseStorage();
