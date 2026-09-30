import { describe, expect, it } from "vitest";
import { notificationReducer, type Notification } from "./notifications";
describe("notificationReducer", () => {
  const item: Notification = { id: "a", message: "Збережено", kind: "success" };
  it("adds without mutating state", () => { const state: Notification[] = []; expect(notificationReducer(state, { type: "add", item })).toEqual([item]); expect(state).toEqual([]); });
  it("dismisses only the selected notification", () => expect(notificationReducer([item,{...item,id:"b"}], { type:"dismiss", id:"a" })).toEqual([{...item,id:"b"}]));
  it("keeps the last three messages", () => expect(notificationReducer([item,{...item,id:"b"},{...item,id:"c"}],{type:"add",item:{...item,id:"d"}}).map(n=>n.id)).toEqual(["b","c","d"]));
});
