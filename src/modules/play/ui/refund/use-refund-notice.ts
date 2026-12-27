"use client";

import { useCallback, useState } from "react";
import type { WalletView } from "@/modules/economy/client";
import { acknowledgeRefund } from "../actions";
import type { RunAction } from "../state/use-game";

/**
 * Coins given back that the player was not told about yet, 0 when there are none.
 * The server remembers it, so it shows once whatever the browser. Closing hides it
 * at once; if the server does not hear about it, it shows again on the next visit.
 */
export function useRefundNotice(run: RunAction, { unseenRefund }: WalletView): { amount: number; dismiss: () => void } {
  const [closed, setClosed] = useState(false);
  const dismiss = useCallback(() => {
    setClosed(true);
    void run(acknowledgeRefund);
  }, [run]);
  return { amount: closed ? 0 : unseenRefund, dismiss };
}
