"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Invitation } from "@/content/invitation";

interface WeddingGiftSectionProps {
  gift?: Invitation["gift"];
  styles: Record<string, string>;
}

type TabId = "transfer" | "address";

async function copyText(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  } finally {
    textarea.remove();
  }
  return ok;
}

export default function WeddingGiftSection({ gift, styles }: WeddingGiftSectionProps) {
  const idPrefix = useId();
  const hasAccounts = Boolean(gift && gift.accounts.length > 0);
  const hasAddress = Boolean(gift?.address);

  const tabs: Array<{ id: TabId; label: string }> = [];
  if (hasAccounts) tabs.push({ id: "transfer", label: "Transfer" });
  if (hasAddress) tabs.push({ id: "address", label: "Send Gift" });

  const defaultTab: TabId = hasAccounts ? "transfer" : "address";
  const [selectedTab, setSelectedTab] = useState<TabId>(defaultTab);
  const [copiedState, setCopiedState] = useState<{ key: string; announcement: string } | null>(null);
  const timerRef = useRef<number | null>(null);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    transfer: null,
    address: null,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!gift || (!hasAccounts && !hasAddress)) return null;

  const activeTab: TabId =
    tabs.some((t) => t.id === selectedTab) ? selectedTab : tabs[0].id;

  async function handleCopy(key: string, value: string, announcement: string) {
    const ok = await copyText(value);
    if (!ok) return;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setCopiedState({ key, announcement });
    timerRef.current = window.setTimeout(() => {
      setCopiedState(null);
      timerRef.current = null;
    }, 2000);
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (tabs.length <= 1) return;
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = tabs.length - 1;

    if (nextIndex === null) return;
    e.preventDefault();
    const nextTab = tabs[nextIndex].id;
    setSelectedTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  }

  const headingId = `${idPrefix}-heading`;
  const getTabId = (id: TabId) => `${idPrefix}-tab-${id}`;
  const getPanelId = (id: TabId) => `${idPrefix}-panel-${id}`;
  const accountNumberClass = [styles.giftAccountNumber, styles.tabularNums]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={styles.giftSection} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.giftHeading}>
        Wedding Gift
      </h2>
      {gift.intro && <p className={styles.giftIntro}>{gift.intro}</p>}

      {tabs.length > 1 && (
        <div
          role="tablist"
          aria-label="Wedding gift methods"
          className={styles.giftTabList}
        >
          {tabs.map((tab, index) => {
            const isSelected = activeTab === tab.id;
            const tabClass = [styles.giftTab, isSelected && styles.giftTabActive]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={getTabId(tab.id)}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={getPanelId(tab.id)}
                tabIndex={isSelected ? 0 : -1}
                className={tabClass}
                onClick={() => setSelectedTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {activeTab === "transfer" && hasAccounts && (
        <div
          id={getPanelId("transfer")}
          role={tabs.length > 1 ? "tabpanel" : undefined}
          aria-labelledby={tabs.length > 1 ? getTabId("transfer") : undefined}
          className={styles.giftPanel}
        >
          <ul className={styles.giftAccountList}>
            {gift.accounts.map((account, index) => {
              const key = `account-${index}`;
              const isCopied = copiedState?.key === key;
              const btnClass = [
                styles.giftCopyButton,
                isCopied && styles.giftCopyButtonCopied,
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <li key={`${account.provider}-${account.number}`} className={styles.giftAccountRow}>
                  <div className={styles.giftAccountInfo}>
                    <p className={styles.giftProvider}>{account.provider}</p>
                    <p className={accountNumberClass}>{account.number}</p>
                    <p className={styles.giftAccountHolder}>{account.holder}</p>
                  </div>
                  <button
                    type="button"
                    className={btnClass}
                    onClick={() =>
                      void handleCopy(
                        key,
                        account.number,
                        `${account.provider} account number copied.`,
                      )
                    }
                    aria-label={`Copy ${account.provider} account number`}
                  >
                    {isCopied ? "Copied" : "Copy"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {activeTab === "address" && gift.address && (() => {
        const address = gift.address;
        const isCopied = copiedState?.key === "address";
        return (
          <div
            id={getPanelId("address")}
            role={tabs.length > 1 ? "tabpanel" : undefined}
            aria-labelledby={tabs.length > 1 ? getTabId("address") : undefined}
            className={styles.giftPanel}
          >
            <div className={styles.giftAddress}>
              <p className={styles.giftRecipient}>{address.recipient}</p>
              <p className={styles.giftAddressLines}>{address.lines}</p>
              <button
                type="button"
                className={[
                  styles.giftCopyButton,
                  isCopied && styles.giftCopyButtonCopied,
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() =>
                  void handleCopy(
                    "address",
                    `${address.recipient}\n${address.lines}`,
                    "Gift shipping address copied.",
                  )
                }
                aria-label="Copy gift shipping address"
              >
                {isCopied ? "Copied" : "Copy Address"}
              </button>
            </div>
          </div>
        );
      })()}

      <span className={styles.srOnly} role="status" aria-live="polite">
        {copiedState?.announcement ?? ""}
      </span>
    </section>
  );
}
