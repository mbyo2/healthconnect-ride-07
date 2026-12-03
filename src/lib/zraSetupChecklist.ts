// ZRA Smart Invoice setup checklist — pure computation over the
// connection status the zra-connection function returns (the device
// serial itself is never returned, only whether one is on file and
// its masked form). The settings page renders this so a Zambian
// institution admin always sees exactly what is still missing before
// the device can declare — create-on-missing: every incomplete item
// carries the action that fixes it inline, never a dead end.

export interface ZraConnStatusLike {
  connected?: boolean;
  status?: string;
  controller_type?: string;
  environment?: string;
  tpin?: string;
  bhf_id?: string;
  has_device_serial?: boolean;
  legal_business_name?: string;
  authorized_contact_email?: string;
  authorized_contact_phone?: string;
  vsdc_base_url?: string;
  sdc_id?: string | null;
  last_test_ok?: boolean | null;
}

export type ZraChecklistAction = "edit" | "initialize" | "test" | null;

export interface ZraChecklistItem {
  key: string;
  label: string;
  hint: string;
  required: boolean;
  done: boolean;
  action: ZraChecklistAction;
  actionLabel: string | null;
}

export function computeZraSetupChecklist(
  conn: ZraConnStatusLike | null | undefined,
): ZraChecklistItem[] {
  const c = conn ?? {};
  const environment = c.environment || "sandbox";
  // In the Test environment the sandbox controller is the default, so
  // an empty address is fine; in Production the institution's own
  // issued address is mandatory (mirrors defaultControllerBaseUrl).
  const addressReady = Boolean(String(c.vsdc_base_url || "").trim()) || environment !== "production";
  const initialized = Boolean(c.connected);
  const detailsReady = Boolean(
    /^\d{10}$/.test(String(c.tpin || "").trim()) &&
      String(c.bhf_id || "").trim() &&
      c.has_device_serial &&
      addressReady,
  );

  const items: ZraChecklistItem[] = [
    {
      key: "tpin",
      label: "ZRA TPIN (10 digits)",
      hint: "The institution's Tax Payer Identification Number, exactly as registered with ZRA.",
      required: true,
      done: /^\d{10}$/.test(String(c.tpin || "").trim()),
      action: "edit",
      actionLabel: "Add TPIN",
    },
    {
      key: "bhf_id",
      label: "Branch ID (BHF ID)",
      hint: "Issued by ZRA with the device approval — 000 for the head office.",
      required: true,
      done: Boolean(String(c.bhf_id || "").trim()),
      action: "edit",
      actionLabel: "Add branch ID",
    },
    {
      key: "device_serial",
      label: "Device serial number",
      hint: "The serial number on the ZRA virtual fiscal device approval.",
      required: true,
      done: Boolean(c.has_device_serial),
      action: "edit",
      actionLabel: "Add serial number",
    },
    {
      key: "controller_address",
      label: environment === "production" ? "Controller address (Production)" : "Controller address",
      hint: environment === "production"
        ? "The VSDC/OSDC address ZRA issued to this institution — declarations are sent there."
        : "Optional in Test — ZRA's sandbox controller is used when this is blank.",
      required: environment === "production",
      done: addressReady,
      action: "edit",
      actionLabel: "Add address",
    },
    {
      key: "initialized",
      label: "Device initialised with ZRA",
      hint: initialized
        ? `Initialised${c.sdc_id ? ` — SDC ID ${c.sdc_id}` : ""}.`
        : "One tap registers this device with ZRA and stores the SDC ID and MRC number it issues.",
      required: true,
      done: initialized,
      action: initialized ? null : "initialize",
      actionLabel: initialized ? null : "Initialise device",
    },
    {
      key: "connection_test",
      label: "Connection test passed",
      hint: "Confirms the controller answers before real invoices depend on it. Initialising the device also runs this check.",
      required: true,
      done: c.last_test_ok === true,
      action: c.last_test_ok === true ? null : "test",
      actionLabel: "Test connection",
    },
    {
      key: "legal_name",
      label: "Legal business name",
      hint: "Recommended — the registered name that should appear on fiscal records.",
      required: false,
      done: Boolean(String(c.legal_business_name || "").trim()),
      action: "edit",
      actionLabel: "Add name",
    },
    {
      key: "contact_email",
      label: "Authorised contact email",
      hint: "Recommended — where ZRA and Doc'O Clock send device notices.",
      required: false,
      done: Boolean(String(c.authorized_contact_email || "").trim()),
      action: "edit",
      actionLabel: "Add email",
    },
    {
      key: "contact_phone",
      label: "Authorised contact phone",
      hint: "Recommended — a reachable number for the person responsible for the device.",
      required: false,
      done: Boolean(String(c.authorized_contact_phone || "").trim()),
      action: "edit",
      actionLabel: "Add phone",
    },
  ];

  // The initialise action only makes sense once the details it sends
  // are complete; until then it points at the details form instead.
  return items.map((item) => {
    if (item.key === "initialized" && !item.done && !detailsReady) {
      return { ...item, action: "edit" as ZraChecklistAction, actionLabel: "Complete the details first" };
    }
    if (item.key === "connection_test" && !item.done && !initialized) {
      return { ...item, action: null, actionLabel: null, hint: "Runs automatically when the device is initialised." };
    }
    return item;
  });
}

/** Ready to declare = every required checklist item is done. */
export function zraReadyToDeclare(items: ZraChecklistItem[]): boolean {
  return items.every((i) => !i.required || i.done);
}
