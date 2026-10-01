import { describe, expect, it } from "vitest";
import {
  checkAdminUserAction,
  parseAdminUserIntent,
  toUserUpdateData,
  type AdminUserAction,
  type AdminUserRuleInput,
  type AdminUserTarget,
} from "./admin-user-rules";

// Тести — специфікація правил безпеки адмін-панелі користувачів (Епік 13).

const ACTOR_ID = "admin-1";

const activeAdmin = (id: string): AdminUserTarget => ({ id, role: "ADMIN", isBlocked: false });
const student = (id: string, isBlocked = false): AdminUserTarget => ({ id, role: "STUDENT", isBlocked });

const block: AdminUserAction = { type: "setBlocked", blocked: true };
const unblock: AdminUserAction = { type: "setBlocked", blocked: false };
const demote: AdminUserAction = { type: "setRole", role: "STUDENT" };
const promote: AdminUserAction = { type: "setRole", role: "ADMIN" };

function check(overrides: Partial<AdminUserRuleInput>) {
  return checkAdminUserAction({
    actorId: ACTOR_ID,
    target: student("student-1"),
    action: block,
    activeAdminCount: 2,
    ...overrides,
  });
}

describe("checkAdminUserAction", () => {
  describe("regular changes", () => {
    it("allows blocking a student", () => {
      expect(check({ target: student("s1"), action: block })).toEqual({ ok: true, changed: true });
    });

    it("allows unblocking a student", () => {
      expect(check({ target: student("s1", true), action: unblock })).toEqual({ ok: true, changed: true });
    });

    it("allows promoting a student to admin", () => {
      expect(check({ target: student("s1"), action: promote })).toEqual({ ok: true, changed: true });
    });

    it("allows demoting another admin when other active admins remain", () => {
      expect(check({ target: activeAdmin("admin-2"), action: demote, activeAdminCount: 2 })).toEqual({
        ok: true,
        changed: true,
      });
    });

    it("allows blocking another admin when other active admins remain", () => {
      expect(check({ target: activeAdmin("admin-2"), action: block, activeAdminCount: 3 })).toEqual({
        ok: true,
        changed: true,
      });
    });

    it("reports a no-op instead of writing when nothing would change", () => {
      expect(check({ target: student("s1", true), action: block })).toEqual({ ok: true, changed: false });
      expect(check({ target: activeAdmin("admin-2"), action: promote })).toEqual({ ok: true, changed: false });
    });
  });

  describe("missing user", () => {
    it("rejects an action on a user that does not exist", () => {
      expect(check({ target: null })).toMatchObject({ ok: false, code: "not_found" });
    });
  });

  describe("self-protection", () => {
    it("rejects blocking yourself", () => {
      expect(check({ target: activeAdmin(ACTOR_ID), action: block })).toMatchObject({
        ok: false,
        code: "cannot_block_self",
      });
    });

    it("rejects demoting yourself even when other admins exist", () => {
      expect(check({ target: activeAdmin(ACTOR_ID), action: demote, activeAdminCount: 5 })).toMatchObject({
        ok: false,
        code: "cannot_demote_self",
      });
    });

    it("allows a no-op on yourself (e.g. promoting an admin who already is one)", () => {
      expect(check({ target: activeAdmin(ACTOR_ID), action: promote })).toEqual({ ok: true, changed: false });
    });
  });

  describe("last active admin", () => {
    it("rejects demoting the last active admin", () => {
      expect(check({ target: activeAdmin("admin-2"), action: demote, activeAdminCount: 1 })).toMatchObject({
        ok: false,
        code: "last_admin",
      });
    });

    it("rejects blocking the last active admin", () => {
      expect(check({ target: activeAdmin("admin-2"), action: block, activeAdminCount: 1 })).toMatchObject({
        ok: false,
        code: "last_admin",
      });
    });

    it("does not count a blocked admin as the one to protect", () => {
      // Заблокований адмін не є активним: його розжалування не зменшує кількість активних адмінів.
      const blockedAdmin: AdminUserTarget = { id: "admin-2", role: "ADMIN", isBlocked: true };
      expect(check({ target: blockedAdmin, action: demote, activeAdminCount: 1 })).toEqual({
        ok: true,
        changed: true,
      });
    });

    it("allows unblocking an admin even if they would be the only other active admin", () => {
      const blockedAdmin: AdminUserTarget = { id: "admin-2", role: "ADMIN", isBlocked: true };
      expect(check({ target: blockedAdmin, action: unblock, activeAdminCount: 1 })).toEqual({
        ok: true,
        changed: true,
      });
    });

    it("treats a zero count defensively as 'no other admin left'", () => {
      expect(check({ target: activeAdmin("admin-2"), action: demote, activeAdminCount: 0 })).toMatchObject({
        ok: false,
        code: "last_admin",
      });
    });
  });

  it("gives every rejection a human-readable Ukrainian message", () => {
    const rejections = [
      check({ target: null }),
      check({ target: activeAdmin(ACTOR_ID), action: block }),
      check({ target: activeAdmin(ACTOR_ID), action: demote }),
      check({ target: activeAdmin("admin-2"), action: demote, activeAdminCount: 1 }),
    ];
    for (const result of rejections) {
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.message.length).toBeGreaterThan(10);
      }
    }
  });
});

describe("toUserUpdateData", () => {
  it("maps a role change to the role column only", () => {
    expect(toUserUpdateData(demote)).toEqual({ role: "STUDENT" });
  });

  it("maps a block change to the isBlocked column only", () => {
    expect(toUserUpdateData(block)).toEqual({ isBlocked: true });
    expect(toUserUpdateData(unblock)).toEqual({ isBlocked: false });
  });
});

describe("parseAdminUserIntent", () => {
  it("parses role changes", () => {
    expect(parseAdminUserIntent("role:ADMIN")).toEqual({ type: "setRole", role: "ADMIN" });
    expect(parseAdminUserIntent("role:STUDENT")).toEqual({ type: "setRole", role: "STUDENT" });
  });

  it("parses block and unblock", () => {
    expect(parseAdminUserIntent("block")).toEqual({ type: "setBlocked", blocked: true });
    expect(parseAdminUserIntent("unblock")).toEqual({ type: "setBlocked", blocked: false });
  });

  it("rejects anything else (forged form values)", () => {
    for (const value of ["role:ROOT", "delete", "", null, 42]) {
      expect(parseAdminUserIntent(value)).toBeNull();
    }
  });
});
