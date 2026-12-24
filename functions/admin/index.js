import { protect } from "./stats.js";
export const onRequest = context => protect(context, "hub");
