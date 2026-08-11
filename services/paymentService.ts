export interface RazorpayOptions {
  amount: number;
  contact: string;
  email: string;
  name: string;
  description: string;
  apiKey: string;
  currency: string;
  prefillMethod?: 'card' | 'upi';
  orderId?: string;
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
  method?: string;
}

export const processRazorpayPayment = ({
  amount,
  contact,
  email,
  name,
  description,
  apiKey,
  currency,
  prefillMethod,
  orderId,
}: RazorpayOptions): Promise<RazorpayResponse | null> => {
  return new Promise((resolve, reject) => {
    // Check if script is already loaded
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      openCheckout(resolve, reject);
      return;
    }

    const script = document.createElement("script");
    script.id = "razorpay-checkout-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.type = "text/javascript";
    script.async = true;

    script.onload = () => {
      // Delay briefly to ensure initialisation
      setTimeout(() => {
        if ((window as any).Razorpay) {
          openCheckout(resolve, reject);
        } else {
          reject(new Error("Razorpay script loaded but not initialized in window."));
        }
      }, 100);
    };

    script.onerror = () => {
      reject(new Error("Failed to load Razorpay checkout script from CDN."));
    };

    document.head.appendChild(script);

    function openCheckout(
      res: (val: RazorpayResponse | null) => void,
      rej: (reason: any) => void
    ) {
      try {
        const prefill: Record<string, string> = {
          name,
          email,
          contact,
        };
        if (prefillMethod) {
          prefill.method = prefillMethod;
        }

        const options: any = {
          key: apiKey,
          amount: Math.round(amount * 100), // in paise/cents
          currency: currency,
          name: "TexStitch",
          description: description,
          prefill: prefill,
          theme: {
            color: "#0F172A", // brand slate-900 color
          },
          handler: (response: any) => {
            res({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              method: response.method || "card",
            });
          },
          modal: {
            ondismiss: () => {
              res(null); // Cancelled/dismissed
            },
          },
        };

        if (orderId) {
          options.order_id = orderId;
        }

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } catch (err) {
        rej(err);
      }
    }
  });
};
