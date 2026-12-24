import { Item, Rarity } from "@utils/pob";
import { useLayoutEffect, useRef } from "react";
import { twMerge } from "tailwind-merge";

type Props = {
  item: Item;
  /** CSS anchor name (`--…`) of the element the tooltip belongs to. */
  anchor: string;
};

/**
 * A native popover in the top layer, placed next to its anchor with CSS anchor positioning
 * (`.item-tooltip` in App.css). The browser keeps it on screen; on phones, and in browsers
 * without anchor positioning, it is centered on the screen instead.
 */
export function ItemTooltip({ item, anchor }: Props) {
  const tooltipRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = tooltipRef.current;
    if (!el?.showPopover) return;
    el.showPopover();
    return () => {
      if (el.isConnected && el.matches(":popover-open")) el.hidePopover();
    };
  }, []);

  let headerColor = "";
  let borderColor = "";
  switch (item.rarity) {
    case Rarity.Unique:
      headerColor = "text-unique";
      borderColor = "border-unique";
      break;
    case Rarity.Rare:
      headerColor = "text-rare";
      borderColor = "border-rare";
      break;
    case Rarity.Magic:
      headerColor = "text-magic";
      borderColor = "border-magic";
      break;
    case Rarity.Normal:
      headerColor = "text-normal";
      borderColor = "border-normal";
      break;
  }
  return (
    <div
      ref={tooltipRef}
      popover="manual"
      className={twMerge(
        "item-tooltip pointer-events-none text-xs text-base-content md:text-base",
        "gap flex flex-col rounded-lg border-2 bg-base-100/80 text-center shadow-lg md:bg-base-100/90",
        borderColor,
      )}
      style={{ positionAnchor: anchor }}
    >
      <div
        className={twMerge(
          "flex w-full flex-col p-2 text-sm font-bold md:text-xl",
          headerColor,
        )}
      >
        <p>{item.name}</p>
        <p>{item.name.includes(item.base) ? "" : item.base}</p>
      </div>
      {(item.armour > 0 ||
        item.evasion > 0 ||
        item.energyShield > 0 ||
        item.quality > 0) && (
        <div
          className={twMerge(
            "flex w-full flex-col border-t-2 p-2 md:gap-1",
            borderColor,
          )}
        >
          {item.quality > 0 && (
            <div>
              <span className="text-base-content/70">
                Quality{item.altQuality ? ` (${item.altQuality})` : ""}:{" "}
              </span>
              <span className="text-magic">+{item.quality}% </span>
            </div>
          )}
          {item.armour > 0 && (
            <div>
              <span className="text-base-content/70">Armour: </span>
              <span className="text-magic">{item.armour} </span>
            </div>
          )}
          {item.evasion > 0 && (
            <div>
              <span className="text-base-content/70">Evasion Rating: </span>
              <span className="text-magic">{item.evasion} </span>
            </div>
          )}
          {item.energyShield > 0 && (
            <div>
              <span className="text-base-content/70">Energy Shield: </span>
              <span className="text-magic">{item.energyShield} </span>
            </div>
          )}
        </div>
      )}
      {item.enchants.length > 0 && (
        <div
          className={twMerge(
            "flex w-full flex-col border-t-2 p-2 md:gap-1",
            borderColor,
          )}
        >
          {item.enchants.map((enchant) => (
            <span
              key={enchant.line}
              className={twMerge(
                "text-crafted",
                !item.changedFromLastSnapshot &&
                  enchant.changedFromLastSnapshot &&
                  "bg-info/30",
              )}
            >
              {enchant.line}
            </span>
          ))}
        </div>
      )}
      {item.implicits.length > 0 && (
        <div
          className={twMerge(
            "flex w-full flex-col border-t-2 p-2 md:gap-1",
            borderColor,
          )}
        >
          {item.implicits.map((implicit) => (
            <span
              key={implicit.line}
              className={twMerge(
                "text-magic",
                !item.changedFromLastSnapshot &&
                  implicit.changedFromLastSnapshot &&
                  "bg-info/30",
              )}
            >
              {implicit.line}
            </span>
          ))}
        </div>
      )}
      {(item.explicits.length > 0 || item.mutatedMods.length > 0) && (
        <div
          className={twMerge(
            "flex w-full flex-col border-t-2 p-2 md:gap-1",
            borderColor,
          )}
        >
          {item.explicits.map((explicit) => (
            <span
              key={explicit.line}
              className={twMerge(
                "text-magic",
                explicit.crafted && "text-crafted",
                explicit.fractured && "text-fractured",
                !item.changedFromLastSnapshot &&
                  explicit.changedFromLastSnapshot &&
                  "bg-info/30",
              )}
            >
              {explicit.line}
            </span>
          ))}
          {item.mutatedMods.map((mutated) => (
            <span key={mutated.line} className={"text-mutated"}>
              {mutated.line}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
