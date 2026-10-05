/**
 * DataFlows SMS Provider for Auth0
 * Send MFA/OTP messages via DataFlows SMS API
 * https://dataflows.com.au
 *
 * Handler that will be called during the execution of a SendPhoneMessage flow.
 *
 * @param {Event} event - Details about the user and the OTP to send
 * @param {SendPhoneMessageAPI} api - Methods to control the flow
 */
exports.onExecuteSendPhoneMessage = async (event, api) => {
  const DATAFLOWS_API_URL = "https://sms.dataflows.com.au/api/http/sms/send";

  // Get secrets from Auth0 Action configuration
  const apiKey = event.secrets.DATAFLOWS_API_KEY;
  const senderId = event.secrets.DATAFLOWS_SENDER_ID;

  if (!apiKey || !senderId) {
    console.error("Missing DataFlows configuration");
    return api.reject("SMS provider not configured");
  }

  // Get phone number and code from event
  const phone = event.message_options.recipient;
  const code = event.message_options.code;

  // Format phone number (remove + if present)
  const formattedPhone = phone.replace(/^\+/, "");

  // Build message - use custom template or default
  const messageTemplate = event.configuration.MESSAGE_TEMPLATE || "Your verification code is: {{code}}";
  const message = messageTemplate.replace("{{code}}", code);

  console.log(`Sending OTP to ****${formattedPhone.slice(-4)}`);

  try {
    const response = await fetch(DATAFLOWS_API_URL, {
      method: "POST",
      headers: {
        "Authorization": apiKey,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        recipient: formattedPhone,
        sender_id: senderId,
        message: message,
        type: "plain",
      }),
    });

    if (!response.ok) {
      console.error("DataFlows API HTTP error:", response.status);
      return api.reject("SMS delivery failed with status " + response.status);
    }

    const result = await response.json();

    if (result.status === "success") {
      console.log("OTP sent successfully via DataFlows");
      // Return successfully - Auth0 will proceed with verification
      return;
    } else {
      console.error("DataFlows API error:", result.message);
      return api.reject(result.message || "Failed to send SMS");
    }
  } catch (error) {
    console.error("Error sending SMS:", error.message);
    return api.reject("SMS delivery failed");
  }
};
