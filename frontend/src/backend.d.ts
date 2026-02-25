import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface Notification {
    user: Principal;
    message: string;
    timestamp: Time;
}
export interface Match {
    timestamp: Time;
    user1: Principal;
    user2: Principal;
}
export interface FreeMessage {
    id: bigint;
    text: string;
    sender: Principal;
    timestamp: Time;
    receiver: Principal;
}
export interface UserProfile {
    age: bigint;
    bio: string;
    displayName: string;
    interests: Array<string>;
    ageRange: [bigint, bigint];
    gender: Gender;
    preferredGender: Gender;
    isVisible: boolean;
    location: string;
    photos: Array<ExternalBlob>;
}
export enum Gender {
    other = "other",
    female = "female",
    male = "male"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    blockUser(arg0: Principal): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDiscoveryFeed(): Promise<Array<UserProfile>>;
    getMatches(): Promise<Array<Match>>;
    getMessages(chatUser: Principal): Promise<Array<FreeMessage>>;
    getNotifications(): Promise<Array<Notification>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    likeUser(likedUser: Principal): Promise<boolean>;
    registerUser(displayName: string, age: bigint, gender: Gender, bio: string, interests: Array<string>, location: string, preferredGender: Gender, ageRange: [bigint, bigint]): Promise<void>;
    saveCallerUserProfile(updatedProfile: UserProfile): Promise<void>;
    sendMessage(receiver: Principal, text: string): Promise<void>;
    updateVisibility(isVisible: boolean): Promise<void>;
    uploadProfilePhoto(blob: ExternalBlob): Promise<void>;
}
