import { GameVersion } from "@api";
import { encode } from "@mytypes/scoring-objective";
import { Item, Rarity } from "@utils/pob";
import { ItemTooltip } from "@components/profile/item-tooltip";
import { useId, useState } from "react";
import { twMerge } from "tailwind-merge";

type ItemDisplayProps = {
  item?: Item;
  slot: string | null;
  gameVersion: GameVersion;
};
function getLink(item: Item, gameVersion: GameVersion) {
  let link = `/assets/${gameVersion}/items/`;
  if (item.rarity === Rarity.Unique) {
    link +=
      "uniques/" + encode(item.name.replaceAll("Foulborn ", "")) + ".webp";
  } else {
    link += "basetypes/" + encode(item.base.split(" (")[0]) + ".webp";
  }
  return link;
}

export function ItemDisplay({
  item,
  gameVersion,
  slot,
}: ItemDisplayProps) {
  const [hovered, setHovered] = useState(false);
  // useId() contains characters that aren't allowed in a CSS name
  const anchor = "--item-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  if (!slot) {
    slot = item?.slot || "Unknown";
  }
  if (!item && slot === "Ring 3") {
    return;
  }

  return (
    <div
      key={"item-" + slot}
      className={twMerge(
        "relative flex h-full w-full items-center justify-center rounded-lg bg-base-200 p-1",
        item && "cursor-help",
        slot.replaceAll(" ", "").toLowerCase(),
        item?.modsChangedFromLastSnapshot && "outline outline-info",
        item?.changedFromLastSnapshot && "outline outline-success",
      )}
      style={{ anchorName: anchor }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {item && (
        <img
          className="flex aspect-square h-full w-full items-center object-contain p-1"
          src={getLink(item, gameVersion)}
          alt={item?.name}
        />
      )}
      {item && hovered && <ItemTooltip item={item} anchor={anchor} />}
    </div>
  );
}
