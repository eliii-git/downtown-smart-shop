import { createServerFn } from "@tanstack/react-start";
import { sendSms, createPinMessage, formatUgandaPhone } from "@/lib/sms";

export const sendPinSms = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    if (typeof data !== "object" || data === null) {
      throw new Error("Invalid request data");
    }
    const { phone, amount, orderId } = data as {
      phone: string;
      amount: number;
      orderId: string;
    };
    if (!phone || typeof phone !== "string") {
      throw new Error("Phone number is required");
    }
    if (!amount || typeof amount !== "number") {
      throw new Error("Amount is required");
    }
    if (!orderId || typeof orderId !== "string") {
      throw new Error("Order ID is required");
    }
    return { phone, amount, orderId };
  })
  .handler(async ({ data }) => {
    const { phone, amount, orderId } = data;
    const formattedPhone = formatUgandaPhone(phone);
    const message = createPinMessage(amount, orderId);

    const result = await sendSms(formattedPhone, message);

    return result;
  });
