import { w as writable } from "./index2.js";
function getKey() {
  if (typeof localStorage === "undefined") return "";
  return localStorage.getItem("ws_api_key") || "";
}
function getApiKey() {
  return getKey();
}
const apiKey = writable(getApiKey());
const isAdmin = writable(false);
const toasts = writable([]);
export {
  apiKey as a,
  isAdmin as i,
  toasts as t
};
