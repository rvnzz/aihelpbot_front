/* eslint-disable */
/* tslint:disable */
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

/** Body_create_documents_api_v1_documents_upload_post */
export interface BodyCreateDocumentsApiV1DocumentsUploadPost {
  /** Files */
  files: File[];
}

/** Body_login_api_v1_login_post */
export interface BodyLoginApiV1LoginPost {
  /** Grant Type */
  grant_type?: string | null;
  /** Username */
  username: string;
  /** Password */
  password: string;
  /**
   * Scope
   * @default ""
   */
  scope?: string;
  /** Client Id */
  client_id?: string | null;
  /** Client Secret */
  client_secret?: string | null;
}

/** Chat */
export interface Chat {
  /** Title */
  title: string;
  /** Id */
  id: number;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
  /** User Id */
  user_id: number;
  /**
   * Messages
   * @default []
   */
  messages?: ChatMessage[];
}

/** ChatBrief */
export interface ChatBrief {
  /** Id */
  id: number;
  /** Title */
  title: string;
  /** User Id */
  user_id: number;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
}

/** ChatCreate */
export interface ChatCreate {
  /** Title */
  title: string;
}

/** ChatMessage */
export interface ChatMessage {
  /** Content */
  content: string;
  /**
   * Is User
   * @default true
   */
  is_user?: boolean;
  /** Id */
  id: number;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
  /** Chat Id */
  chat_id: number;
}

/** Document */
export interface Document {
  /** Title */
  title: string;
  /** Id */
  id: number;
  /** File Path */
  file_path: string;
  /** File Type */
  file_type: string;
  /**
   * Uploaded At
   * @format date-time
   */
  uploaded_at: string;
  /** Uploaded By */
  uploaded_by: number;
}

/** HTTPValidationError */
export interface HTTPValidationError {
  /** Detail */
  detail?: ValidationError[];
}

/** Token */
export interface Token {
  /** Access Token */
  access_token: string;
  /** Token Type */
  token_type: string;
}

/** UploadError */
export interface UploadError {
  /** Filename */
  filename: string;
  /** Error */
  error: string;
}

/** UploadResult */
export interface UploadResult {
  /** Success */
  success: UploadSuccess[];
  /** Errors */
  errors: UploadError[];
  /** All Files Uploaded */
  all_files_uploaded: boolean;
}

/** UploadSuccess */
export interface UploadSuccess {
  document: Document;
  /** Original Filename */
  original_filename: string;
  /** Was Renamed */
  was_renamed: boolean;
}

/** User */
export interface User {
  /**
   * Email
   * @format email
   */
  email: string;
  /** Id */
  id: number;
  role: UserRole;
}

/** UserCreate */
export interface UserCreate {
  /**
   * Email
   * @format email
   */
  email: string;
  /** Password */
  password: string;
  /** @default "user" */
  role?: UserRole | null;
}

/** UserRole */
export enum UserRole {
  Admin = "admin",
  Manager = "manager",
  User = "user",
}

/** ValidationError */
export interface ValidationError {
  /** Location */
  loc: (string | number)[];
  /** Message */
  msg: string;
  /** Error Type */
  type: string;
}

export type LoginApiV1LoginPostError = HTTPValidationError;

export type RegisterApiV1RegisterPostError = HTTPValidationError;

export type CreateDocumentsApiV1DocumentsUploadPostError = HTTPValidationError;

export type DownloadDocumentApiV1DocumentsDownloadDocumentIdGetError = HTTPValidationError;

export type ReadDocumentsApiV1DocumentsGetError = HTTPValidationError;

export type DeleteDocumentApiV1DocumentsDocumentIdDeleteError = HTTPValidationError;

export type CreateManagerApiV1UsersManagersPostError = HTTPValidationError;

export type ReadUsersApiV1UsersUsersGetError = HTTPValidationError;

export type CreateChatApiV1ChatPostError = HTTPValidationError;

export type GetChatHistoryApiV1ChatChatIdHistoryGetError = HTTPValidationError;

export type GetChatApiV1ChatChatIdGetError = HTTPValidationError;

export type DeleteChatApiV1ChatChatIdDeleteError = HTTPValidationError;

export type RenameChatApiV1ChatChatIdRenamePutError = HTTPValidationError;
