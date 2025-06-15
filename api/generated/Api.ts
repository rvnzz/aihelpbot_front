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

import {
  BodyCreateDocumentsApiV1DocumentsUploadPost,
  BodyLoginApiV1LoginPost,
  Chat,
  ChatBrief,
  ChatCreate,
  ChatMessage,
  CreateChatApiV1ChatPostError,
  CreateDocumentsApiV1DocumentsUploadPostError,
  CreateManagerApiV1UsersManagersPostError,
  DeleteChatApiV1ChatChatIdDeleteError,
  DeleteDocumentApiV1DocumentsDocumentIdDeleteError,
  Document,
  DownloadDocumentApiV1DocumentsDownloadDocumentIdGetError,
  GetChatApiV1ChatChatIdGetError,
  GetChatHistoryApiV1ChatChatIdHistoryGetError,
  LoginApiV1LoginPostError,
  ReadDocumentsApiV1DocumentsGetError,
  ReadUsersApiV1UsersUsersGetError,
  RegisterApiV1RegisterPostError,
  RenameChatApiV1ChatChatIdRenamePutError,
  Token,
  UploadResult,
  User,
  UserCreate,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Api<SecurityDataType = unknown> extends HttpClient<SecurityDataType> {
  /**
   * No description
   *
   * @tags auth
   * @name LoginApiV1LoginPost
   * @summary Login
   * @request POST:/api/v1/login
   * @response `200` `Token` Successful Response
   * @response `401` `void` Неверный email или пароль
   * @response `422` `HTTPValidationError` Validation Error
   */
  loginApiV1LoginPost = (data: BodyLoginApiV1LoginPost, params: RequestParams = {}) =>
    this.request<Token, LoginApiV1LoginPostError>({
      path: `/api/v1/login`,
      method: "POST",
      body: data,
      type: ContentType.UrlEncoded,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags auth
   * @name RegisterApiV1RegisterPost
   * @summary Register
   * @request POST:/api/v1/register
   * @response `200` `Token` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  registerApiV1RegisterPost = (data: UserCreate, params: RequestParams = {}) =>
    this.request<Token, RegisterApiV1RegisterPostError>({
      path: `/api/v1/register`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Возвращает информацию о текущем авторизованном пользователе
   *
   * @tags auth
   * @name WhoamiApiV1WhoamiGet
   * @summary Whoami
   * @request GET:/api/v1/whoami
   * @secure
   * @response `200` `User` Successful Response
   */
  whoamiApiV1WhoamiGet = (params: RequestParams = {}) =>
    this.request<User, any>({
      path: `/api/v1/whoami`,
      method: "GET",
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags documents
   * @name CreateDocumentsApiV1DocumentsUploadPost
   * @summary Create Documents
   * @request POST:/api/v1/documents/upload
   * @secure
   * @response `200` `UploadResult` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  createDocumentsApiV1DocumentsUploadPost = (
    data: BodyCreateDocumentsApiV1DocumentsUploadPost,
    params: RequestParams = {},
  ) =>
    this.request<UploadResult, CreateDocumentsApiV1DocumentsUploadPostError>({
      path: `/api/v1/documents/upload`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.FormData,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags documents
   * @name DownloadDocumentApiV1DocumentsDownloadDocumentIdGet
   * @summary Download Document
   * @request GET:/api/v1/documents/download/{document_id}
   * @secure
   * @response `200` `any` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  downloadDocumentApiV1DocumentsDownloadDocumentIdGet = (documentId: number, params: RequestParams = {}) =>
    this.request<any, DownloadDocumentApiV1DocumentsDownloadDocumentIdGetError>({
      path: `/api/v1/documents/download/${documentId}`,
      method: "GET",
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags documents
   * @name ReadDocumentsApiV1DocumentsGet
   * @summary Read Documents
   * @request GET:/api/v1/documents/
   * @secure
   * @response `200` `(Document)[]` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  readDocumentsApiV1DocumentsGet = (
    query?: {
      /**
       * Skip
       * @default 0
       */
      skip?: number;
      /**
       * Limit
       * @default 100
       */
      limit?: number;
    },
    params: RequestParams = {},
  ) =>
    this.request<Document[], ReadDocumentsApiV1DocumentsGetError>({
      path: `/api/v1/documents/`,
      method: "GET",
      query: query,
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags documents
   * @name DeleteDocumentApiV1DocumentsDocumentIdDelete
   * @summary Delete Document
   * @request DELETE:/api/v1/documents/{document_id}
   * @secure
   * @response `200` `any` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  deleteDocumentApiV1DocumentsDocumentIdDelete = (documentId: number, params: RequestParams = {}) =>
    this.request<any, DeleteDocumentApiV1DocumentsDocumentIdDeleteError>({
      path: `/api/v1/documents/${documentId}`,
      method: "DELETE",
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags users
   * @name CreateManagerApiV1UsersManagersPost
   * @summary Create Manager
   * @request POST:/api/v1/users/managers
   * @secure
   * @response `200` `User` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  createManagerApiV1UsersManagersPost = (data: UserCreate, params: RequestParams = {}) =>
    this.request<User, CreateManagerApiV1UsersManagersPostError>({
      path: `/api/v1/users/managers`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags users
   * @name ReadUsersApiV1UsersUsersGet
   * @summary Read Users
   * @request GET:/api/v1/users/users
   * @secure
   * @response `200` `(User)[]` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  readUsersApiV1UsersUsersGet = (
    query?: {
      /**
       * Skip
       * @default 0
       */
      skip?: number;
      /**
       * Limit
       * @default 100
       */
      limit?: number;
    },
    params: RequestParams = {},
  ) =>
    this.request<User[], ReadUsersApiV1UsersUsersGetError>({
      path: `/api/v1/users/users`,
      method: "GET",
      query: query,
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags chat
   * @name GetChatsApiV1ChatGet
   * @summary Get Chats
   * @request GET:/api/v1/chat/
   * @secure
   * @response `200` `(ChatBrief)[]` Successful Response
   */
  getChatsApiV1ChatGet = (params: RequestParams = {}) =>
    this.request<ChatBrief[], any>({
      path: `/api/v1/chat/`,
      method: "GET",
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags chat
   * @name CreateChatApiV1ChatPost
   * @summary Create Chat
   * @request POST:/api/v1/chat/
   * @secure
   * @response `200` `Chat` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  createChatApiV1ChatPost = (data: ChatCreate, params: RequestParams = {}) =>
    this.request<Chat, CreateChatApiV1ChatPostError>({
      path: `/api/v1/chat/`,
      method: "POST",
      body: data,
      secure: true,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags chat
   * @name GetChatHistoryApiV1ChatChatIdHistoryGet
   * @summary Get Chat History
   * @request GET:/api/v1/chat/{chat_id}/history
   * @secure
   * @response `200` `(ChatMessage)[]` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  getChatHistoryApiV1ChatChatIdHistoryGet = (chatId: number, params: RequestParams = {}) =>
    this.request<ChatMessage[], GetChatHistoryApiV1ChatChatIdHistoryGetError>({
      path: `/api/v1/chat/${chatId}/history`,
      method: "GET",
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags chat
   * @name GetChatApiV1ChatChatIdGet
   * @summary Get Chat
   * @request GET:/api/v1/chat/{chat_id}
   * @secure
   * @response `200` `ChatBrief` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  getChatApiV1ChatChatIdGet = (chatId: number, params: RequestParams = {}) =>
    this.request<ChatBrief, GetChatApiV1ChatChatIdGetError>({
      path: `/api/v1/chat/${chatId}`,
      method: "GET",
      secure: true,
      format: "json",
      ...params,
    });
  /**
   * No description
   *
   * @tags chat
   * @name DeleteChatApiV1ChatChatIdDelete
   * @summary Delete Chat
   * @request DELETE:/api/v1/chat/{chat_id}
   * @secure
   * @response `204` `void` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  deleteChatApiV1ChatChatIdDelete = (chatId: number, params: RequestParams = {}) =>
    this.request<void, DeleteChatApiV1ChatChatIdDeleteError>({
      path: `/api/v1/chat/${chatId}`,
      method: "DELETE",
      secure: true,
      ...params,
    });
  /**
   * No description
   *
   * @tags chat
   * @name RenameChatApiV1ChatChatIdRenamePut
   * @summary Rename Chat
   * @request PUT:/api/v1/chat/{chat_id}/rename
   * @secure
   * @response `200` `any` Successful Response
   * @response `422` `HTTPValidationError` Validation Error
   */
  renameChatApiV1ChatChatIdRenamePut = (
    chatId: number,
    query: {
      /** Title */
      title: string;
    },
    params: RequestParams = {},
  ) =>
    this.request<any, RenameChatApiV1ChatChatIdRenamePutError>({
      path: `/api/v1/chat/${chatId}/rename`,
      method: "PUT",
      query: query,
      secure: true,
      format: "json",
      ...params,
    });
}
