import { useRouterState } from "@tanstack/react-router";
import { redirectOauth } from "@utils/oauth";
import { useRemoveOauthProvider } from "@api";
import { useQueryClient } from "@tanstack/react-query";
import { twMerge } from "tailwind-merge";

type OauthCardProps = {
  required?: boolean;
  accountId?: string;
  accountName?: string;
  provider: "discord" | "twitch" | "poe";
  title: string;
  description: string;
  logo: React.ReactNode;
  allowDisconnect?: boolean;
};

export function OauthCard({
  required,
  provider,
  description,
  accountId,
  accountName,
  title,
  logo,
  allowDisconnect = true,
}: OauthCardProps) {
  const state = useRouterState();
  const qc = useQueryClient();
  const { removeOauthProvider } = useRemoveOauthProvider(qc);
  let connectionButton;
  if (accountName && !allowDisconnect) {
    connectionButton = null;
  } else if (!accountName) {
    connectionButton = (
      <button
        className={"btn border-2 btn-outline btn-success"}
        onClick={redirectOauth(provider, state.location.href)}
      >
        Connect
      </button>
    );
  } else {
    connectionButton = (
      <button
        className={"btn border-2 btn-outline btn-error"}
        onClick={() => removeOauthProvider(provider)}
      >
        Disconnect
      </button>
    );
  }

  // Cards share a row and grow to fill it; when they wrap, the cards on the
  // new row stretch across the full width.
  const flexItem = "min-w-0 flex-1 basis-80";
  const wrapped = required && !accountName;

  const card = (
    <div
      className={twMerge(
        "card border-2 border-base-300 bg-gradient-to-t from-base-300 to-base-200 shadow-xl",
        // A set height on a flex item turns off align-items: stretch, so only
        // the card inside the tooltip wrapper fills its parent's height.
        wrapped ? "h-full" : flexItem,
        required ? "border-error" : "",
        accountName ? "border-success" : "",
      )}
    >
      <div
        className={twMerge(
          "flex min-h-22 justify-between rounded-t-box border-b-2 border-base-300 px-8 py-4",
          accountName ? "bg-base-100/50" : "bg-base-200/50",
        )}
      >
        <div className="flex flex-col text-left">
          <h1 className="text-2xl font-bold">{title}</h1>
          {accountName && (
            <div className="tooltip tooltip-bottom" data-tip={accountId}>
              Connected as {accountName}
            </div>
          )}
        </div>
        {connectionButton}
      </div>
      <div className="card-body">
        <div className="grid grid-cols-[minmax(0,12rem)_1fr] items-center gap-8 text-left text-lg">
          <div className={!accountName ? "grayscale" : ""}>{logo}</div>
          <p>{description}</p>
        </div>
      </div>
    </div>
  );
  if (!wrapped) {
    return card;
  }
  return (
    <div
      className={twMerge("tooltip tooltip-error", flexItem)}
      data-tip="Connect your account to participate in the event"
    >
      {card}
    </div>
  );
}
