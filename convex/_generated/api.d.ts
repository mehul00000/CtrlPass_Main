/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as categories from "../categories.js";
import type * as contracts from "../contracts.js";
import type * as disputes from "../disputes.js";
import type * as ensureAdmin from "../ensureAdmin.js";
import type * as lib_auth from "../lib/auth.js";
import type * as messages from "../messages.js";
import type * as notifications from "../notifications.js";
import type * as orders from "../orders.js";
import type * as projects from "../projects.js";
import type * as proposals from "../proposals.js";
import type * as public_ from "../public.js";
import type * as reviews from "../reviews.js";
import type * as seed from "../seed.js";
import type * as seedLiveProjects from "../seedLiveProjects.js";
import type * as services from "../services.js";
import type * as storage from "../storage.js";
import type * as testimonials from "../testimonials.js";
import type * as transactions from "../transactions.js";
import type * as users from "../users.js";
import type * as withdrawals from "../withdrawals.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  categories: typeof categories;
  contracts: typeof contracts;
  disputes: typeof disputes;
  ensureAdmin: typeof ensureAdmin;
  "lib/auth": typeof lib_auth;
  messages: typeof messages;
  notifications: typeof notifications;
  orders: typeof orders;
  projects: typeof projects;
  proposals: typeof proposals;
  public: typeof public_;
  reviews: typeof reviews;
  seed: typeof seed;
  seedLiveProjects: typeof seedLiveProjects;
  services: typeof services;
  storage: typeof storage;
  testimonials: typeof testimonials;
  transactions: typeof transactions;
  users: typeof users;
  withdrawals: typeof withdrawals;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
