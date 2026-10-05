# DataFlows SMS for Auth0

Send MFA and passwordless OTP messages via [DataFlows SMS](https://dataflows.com.au), the Australian SMS gateway, instead of Twilio.

DataFlows SMS is an official integration on the [Auth0 Marketplace](https://marketplace.auth0.com/integrations/dataflows-sms). Install it there in one click: Auth0 adds the action to your Send Phone Message flow for you, so there is no code to copy. This repository holds the action's source code for reference.

## Features

- SMS multi-factor authentication (MFA)
- Passwordless SMS login
- Custom message templates
- Australian and international numbers

## Prerequisites

Before you begin, make sure you have:

1. A [DataFlows account](https://sms.dataflows.com.au/register) with an active subscription
2. A DataFlows API Token, found in your [DataFlows dashboard](https://sms.dataflows.com.au) under **Developers** (click **Regenerate Token** if you need a new one)
3. A registered Sender ID in your DataFlows account (or your assigned phone number)
4. An Auth0 tenant with MFA enabled

## Add the integration

1. Open the [DataFlows SMS integration](https://marketplace.auth0.com/integrations/dataflows-sms) on the Auth0 Marketplace
2. Click **Add Integration**
3. Select the Auth0 tenant you want to install it on, then click **Continue**
4. Review the requested permissions and click **Add to Auth0**

Auth0 installs the DataFlows SMS action and adds it to your **Send Phone Message** flow automatically.

## Configure secrets and variables

After the integration is added, you are prompted to configure it.

**Secrets (required)**

| Secret | Description |
|---|---|
| `DATAFLOWS_API_KEY` | Your DataFlows API Token |
| `DATAFLOWS_SENDER_ID` | Your registered Sender ID or phone number |

**Variables (optional)**

| Variable | Default | Description |
|---|---|---|
| `MESSAGE_TEMPLATE` | `Your verification code is: {{code}}` | Customise the SMS message. Use `{{code}}` as the placeholder for the verification code. |

Click **Save Changes** when done.

## Enable Phone Message MFA

1. In your Auth0 dashboard, go to **Security > Multi-factor Auth**
2. Click **Phone Message**
3. Enable it, and set the **SMS delivery provider** to **Custom** so it uses the Send Phone Message action (the DataFlows integration is already wired in)
4. Choose **SMS** as the delivery method, then save your changes
5. Configure which users or applications are prompted for MFA under **Policies**

## Test

1. Create a test user in your Auth0 tenant, or use an existing one with a verified phone number
2. Trigger a login that requires MFA (based on your configured policy)
3. The user receives an SMS from your DataFlows Sender ID containing the verification code
4. Enter the code to complete the login

You can also start a passwordless SMS login from your application:

```javascript
import { WebAuth } from 'auth0-js';

const auth0 = new WebAuth({
  domain: 'YOUR_DOMAIN.auth0.com',
  clientID: 'YOUR_CLIENT_ID'
});

auth0.passwordlessStart({
  connection: 'sms',
  send: 'code',
  phoneNumber: '+61412345678'
}, (err, res) => {
  if (err) console.error(err);
  console.log('OTP sent');
});
```

## Custom message templates

Set the `MESSAGE_TEMPLATE` variable and use `{{code}}` as the placeholder for the verification code:

```
Your MyApp verification code is: {{code}}
```

## Troubleshooting

**SMS not received**

1. Confirm your `DATAFLOWS_API_KEY` is correct and the token is active
2. Confirm your `DATAFLOWS_SENDER_ID` is registered and approved in your DataFlows account
3. Ensure the phone number is in E.164 format (for example, `+61412345678`)
4. Check your DataFlows dashboard under **Reports > All Messages** for delivery status

**Error in Auth0 logs: "SMS provider not configured"**

Open **Actions > Flows > Send Phone Message** and confirm all secrets are saved.

**Messages are sending but the OTP is not in the SMS**

Check that your `MESSAGE_TEMPLATE` variable includes `{{code}}`.

## Source code

[`dataflows-sms-action.js`](dataflows-sms-action.js) is the action the Auth0 Marketplace integration installs. It reads the phone number and code from the Send Phone Message event, applies your message template, and sends the SMS through the DataFlows SMS API. You don't need to copy it into Auth0 yourself.

## Support

- **DataFlows Support:** support@dataflows.com.au
- **DataFlows Docs:** https://dataflows.com.au/integrations/auth0
- **Auth0 Community:** https://community.auth0.com

## License

MIT License. See [LICENSE](LICENSE).
