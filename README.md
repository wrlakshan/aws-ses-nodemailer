# AWS SES Email Sender (SMTP)

A simple Node.js application to send emails using AWS SES via SMTP and Nodemailer.

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure AWS SES

1. Go to AWS SES Console
2. Verify your email addresses (both sender and recipient if in sandbox mode)
3. Go to "SMTP Settings" in the SES console
4. Create SMTP credentials
5. Note down the SMTP endpoint for your region

### 3. Environment Configuration

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` file with your actual values:
   ```
   SES_SMTP_HOST=email-smtp.us-east-1.amazonaws.com
   SES_SMTP_USERNAME=your_smtp_username
   SES_SMTP_PASSWORD=your_smtp_password
   FROM_EMAIL=sender@yourdomain.com
   TO_EMAIL=recipient@example.com
   ```

### 4. SMTP Endpoints by Region

- **US East (N. Virginia)**: `email-smtp.us-east-1.amazonaws.com`
- **US West (Oregon)**: `email-smtp.us-west-2.amazonaws.com`
- **Europe (Ireland)**: `email-smtp.eu-west-1.amazonaws.com`
- **Asia Pacific (Singapore)**: `email-smtp.ap-southeast-1.amazonaws.com`

## Usage

### Run the application:

```bash
npm start
```

### For development with auto-restart:

```bash
npm run dev
```

## Important Notes

1. **Email Verification**: Both sender and recipient emails must be verified in AWS SES if you're in sandbox mode
2. **SMTP Credentials**: These are different from your AWS access keys. Create them specifically in SES console
3. **Port**: The application uses port 587 (STARTTLS). You can also use port 465 (SSL) or 25
4. **Rate Limits**: AWS SES has sending limits. Check your SES console for current limits

## Troubleshooting

- **Authentication Failed**: Check your SMTP username and password
- **Email Not Verified**: Verify your email addresses in SES console
- **Connection Issues**: Check your region and SMTP host
- **Sandbox Mode**: If in sandbox, you can only send to verified email addresses

## Example Output

```
AWS SES Email Sender (SMTP)
============================
Sending email...
SMTP connection verified successfully
Email sent successfully!
Message ID: <message-id>
From: sender@yourdomain.com
To: recipient@example.com
Subject: Test Email from AWS SES via SMTP
```
