const AFRICAS_TALKING_USERNAME = import.meta.env.VITE_AFRICAS_TALKING_USERNAME || "sandbox";
const AFRICAS_TALKING_API_KEY = import.meta.env.VITE_AFRICAS_TALKING_API_KEY || "sandbox";
const AFRICAS_TALKING_SANDBOX_URL = "https://api.sandbox.africastalking.com/version1/messaging";
const AFRICAS_TALKING_PROD_URL = "https://api.africastalking.com/version1/messaging";

const isProduction = AFRICAS_TALKING_USERNAME !== "sandbox" && AFRICAS_TALKING_API_KEY !== "sandbox";
const AFRICAS_TALKING_URL = isProduction ? AFRICAS_TALKING_PROD_URL : AFRICAS_TALKING_SANDBOX_URL;

export type SmsResult = {
  success: boolean;
  messageId?: string;
  error?: string;
};

export async function sendSms(phone: string, message: string): Promise<SmsResult> {
  const formattedPhone = phone.startsWith("+") ? phone : `+${phone}`;

  try {
    const response = await fetch(AFRICAS_TALKING_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
        apiKey: AFRICAS_TALKING_API_KEY,
      },
      body: new URLSearchParams({
        username: AFRICAS_TALKING_USERNAME,
        to: formattedPhone,
        message: message,
      }),
    });

    const data = await response.json();

    if (response.ok && data.SMSMessageData?.Recipients?.length > 0) {
      const recipient = data.SMSMessageData.Recipients[0];
      return {
        success: true,
        messageId: recipient.messageId,
      };
    }

    return {
      success: false,
      error: data.SMSMessageData?.Message || "Failed to send SMS",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

export function createPinMessage(amount: number, orderId: string): string {
  return `[SmartShop] Payment request for UGX ${amount.toLocaleString()}. Enter your mobile money PIN to authorize order ${orderId}. If you did not initiate this, ignore.`;
}

export function formatUgandaPhone(phone: string): string {
  let cleaned = phone.replace(/[\s\-\(\)]/g, "");

  if (cleaned.startsWith("0")) {
    cleaned = "256" + cleaned.substring(1);
  } else if (cleaned.startsWith("+256")) {
    cleaned = cleaned.substring(1);
  } else if (!cleaned.startsWith("256")) {
    cleaned = "256" + cleaned;
  }

  return cleaned;
}
