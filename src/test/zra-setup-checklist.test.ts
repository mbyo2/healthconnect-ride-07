// ZRA setup checklist — the computation behind the in-app
// create-on-missing checklist on the ZRA Smart Invoice settings page.
// Pins: a missing required detail is surfaced (never a dead end), the
// Production controller address is required while the Test sandbox
// default is not, and "ready to declare" needs every required item.
import { describe, it, expect } from "vitest";
import {
  computeZraSetupChecklist,
  zraReadyToDeclare,
  type ZraConnStatusLike,
} from "@/lib/zraSetupChecklist";

const COMPLETE: ZraConnStatusLike = {
  connected: true,
  status: "sandbox",
  controller_type: "osdc",
  environment: "sandbox",
  tpin: "1000000000",
  bhf_id: "000",
  has_device_serial: true,
  legal_business_name: "QA Zambia Clinic Ltd",
  authorized_contact_email: "finance@qa.example.zm",
  authorized_contact_phone: "+260977000000",
  vsdc_base_url: "",
  sdc_id: "SDC0010000553",
  last_test_ok: true,
};

function item(items: ReturnType<typeof computeZraSetupChecklist>, key: string) {
  const found = items.find((i) => i.key === key);
  if (!found) throw new Error(`missing checklist item ${key}`);
  return found;
}

describe("ZRA setup checklist", () => {
  it("is fully ready when every detail is on file and the device is initialised", () => {
    const items = computeZraSetupChecklist(COMPLETE);
    expect(zraReadyToDeclare(items)).toBe(true);
    expect(items.filter((i) => i.required && !i.done)).toHaveLength(0);
  });

  it("surfaces a removed device serial as an incomplete item with an inline fix", () => {
    const items = computeZraSetupChecklist({ ...COMPLETE, has_device_serial: false, connected: false });
    const serial = item(items, "device_serial");
    expect(serial.done).toBe(false);
    expect(serial.required).toBe(true);
    expect(serial.action).toBe("edit");
    expect(zraReadyToDeclare(items)).toBe(false);
    // Initialise must not be offered before the details it sends exist.
    expect(item(items, "initialized").action).toBe("edit");
  });

  it("requires the controller address in Production but not in Test", () => {
    const prod = computeZraSetupChecklist({ ...COMPLETE, environment: "production", vsdc_base_url: "" });
    expect(item(prod, "controller_address").done).toBe(false);
    expect(item(prod, "controller_address").required).toBe(true);
    expect(zraReadyToDeclare(prod)).toBe(false);

    const test = computeZraSetupChecklist({ ...COMPLETE, environment: "sandbox", vsdc_base_url: "" });
    expect(item(test, "controller_address").done).toBe(true);
  });

  it("treats a malformed TPIN as missing", () => {
    const items = computeZraSetupChecklist({ ...COMPLETE, tpin: "12345" });
    expect(item(items, "tpin").done).toBe(false);
    expect(zraReadyToDeclare(items)).toBe(false);
  });

  it("shows every required step as missing when nothing has been saved", () => {
    const items = computeZraSetupChecklist(null);
    for (const key of ["tpin", "bhf_id", "device_serial", "initialized"]) {
      expect(item(items, key).done).toBe(false);
    }
    expect(zraReadyToDeclare(items)).toBe(false);
  });

  it("keeps recommended contact details out of the ready gate", () => {
    const items = computeZraSetupChecklist({
      ...COMPLETE,
      legal_business_name: "",
      authorized_contact_email: "",
      authorized_contact_phone: "",
    });
    expect(zraReadyToDeclare(items)).toBe(true);
    expect(item(items, "legal_name").required).toBe(false);
  });
});
