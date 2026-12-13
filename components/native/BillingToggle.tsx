"use client";

// Monthly/yearly switch for the pricing tiers. Both card sets stay in the
// page's HTML (rendered by the server component); this toggle only flips
// which set is visible, so the browser never re-renders the tiers.
import { useState, type ReactNode } from "react";

export function BillingToggle({ children }: { children: ReactNode }) {
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  return (
    <>
      <div className="av-billing">
        <fieldset className="av-seg" style={{ border: "none", padding: 0, margin: 0 }}>
          <legend className="av-visually-hidden">Billing period</legend>
          <label>
            <input type="radio" name="billing" checked={period === "monthly"} onChange={() => setPeriod("monthly")} />
            Monthly
          </label>
          <label>
            <input type="radio" name="billing" checked={period === "yearly"} onChange={() => setPeriod("yearly")} />
            Yearly <span className="av-save">save 17%</span>
          </label>
        </fieldset>
      </div>
      <div className="av-tiers" data-billing={period}>
        {children}
      </div>
    </>
  );
}
