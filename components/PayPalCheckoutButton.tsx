"use client";

import { useEffect, useRef, useState } from "react";

type PayPalWindow = Window & {
  paypal?: {
    Buttons: (options: {
      style?: Record<string, string>;
      createOrder: () => Promise<string>;
      onApprove: (data: { orderID: string }) => Promise<void>;
      onCancel: () => void;
      onError: (err: unknown) => void;
    }) => {
      render: (container: HTMLElement) => Promise<void>;
    };
  };
};

export default function PayPalCheckoutButton({
  clientId,
  currency,
  orderId,
  onPaid,
  onCancel,
  onError,
}: {
  clientId: string;
  currency: string;
  orderId: string;
  onPaid: (updatedOrder: { payment_status: string; status: string }) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadingSdk, setLoadingSdk] = useState(true);

  useEffect(() => {
    let active = true;
    const scriptId = `paypal-sdk-${currency}`;
    const win = window as PayPalWindow;

    const renderButtons = async () => {
      if (!active || !containerRef.current || !win.paypal) return;
      containerRef.current.innerHTML = "";
      setLoadingSdk(false);
      try {
        await win.paypal
          .Buttons({
            style: { layout: "vertical", color: "white", shape: "pill", label: "paypal" },
            createOrder: async () => {
              const res = await fetch("/api/payments/paypal/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId }),
              });
              const data = await res.json().catch(() => null);
              if (!res.ok || !data?.paypalOrderId) {
                throw new Error(data?.error || "Could not start PayPal payment.");
              }
              return data.paypalOrderId as string;
            },
            onApprove: async (data) => {
              const res = await fetch("/api/payments/paypal/capture", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId, paypalOrderId: data.orderID }),
              });
              const payload = await res.json().catch(() => null);
              if (!res.ok || !payload?.order) {
                onError(payload?.error || "PayPal payment could not be verified.");
                return;
              }
              onPaid(payload.order);
            },
            onCancel: () => {
              onCancel();
            },
            onError: () => {
              onError("PayPal encountered an error. You can retry your payment below.");
            },
          })
          .render(containerRef.current);
      } catch {
        if (active) onError("Unable to render PayPal button.");
      }
    };

    if (win.paypal) {
      void renderButtons();
      return () => {
        active = false;
      };
    }

    const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener("load", renderButtons);
      return () => {
        active = false;
        existingScript.removeEventListener("load", renderButtons);
      };
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=${encodeURIComponent(currency)}&intent=capture`;
    script.async = true;
    script.onload = () => {
      void renderButtons();
    };
    script.onerror = () => {
      if (active) {
        setLoadingSdk(false);
        onError("Failed to load PayPal SDK.");
      }
    };
    document.body.appendChild(script);

    return () => {
      active = false;
    };
  }, [clientId, currency, orderId, onPaid, onCancel, onError]);

  return (
    <div className="space-y-2">
      {loadingSdk && <p className="text-xs text-mist">Loading PayPal...</p>}
      <div ref={containerRef} />
    </div>
  );
}
