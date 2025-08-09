require('dotenv').config();
const nodemailer = require('nodemailer');

// Create SMTP transporter for AWS SES
const transporter = nodemailer.createTransport({
  host: process.env.SES_SMTP_HOST || 'email-smtp.ap-south-1.amazonaws.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SES_SMTP_USERNAME,
    pass: process.env.SES_SMTP_PASSWORD
  }
});

// Parse email arrays from environment variables
const fromEmails = process.env.FROM_EMAILS ? process.env.FROM_EMAILS.split(',').map(email => email.trim()) : [];
const toEmails = process.env.TO_EMAILS ? process.env.TO_EMAILS.split(',').map(email => email.trim()) : [];

// Function to get a random email from array
function getRandomEmail(emailArray) {
  return emailArray[Math.floor(Math.random() * emailArray.length)];
}

// Function to send email with specified from and to addresses
async function sendEmail(fromEmail = null, toEmail = null) {
  try {
    // Use provided emails or select random ones from arrays
    const selectedFromEmail = fromEmail || getRandomEmail(fromEmails);
    const selectedToEmail = toEmail || toEmails.join(','); // Send to all by default
    
    console.log('Sending email...');
    console.log('From:', selectedFromEmail);
    console.log('To:', selectedToEmail);
    
    // Email options
    const mailOptions = {
      from: selectedFromEmail,
      to: selectedToEmail,
      subject: `Test Email from AWS SES via SMTP - ${new Date().toLocaleString()}`,
      text: 'Hello! This is a test email sent using AWS SES SMTP and Nodemailer.',
      html: `
        <h2>Test Email</h2>
        <p>Hello! This is a test email sent using <strong>AWS SES SMTP</strong> and <strong>Nodemailer</strong>.</p>
        <p>If you received this email, your configuration is working correctly!</p>
        <hr>
        <p><strong>From:</strong> ${selectedFromEmail}</p>
        <p><strong>To:</strong> ${selectedToEmail}</p>
        <p><em>Sent at: ${new Date().toLocaleString()}</em></p>
      `
    };
    
    // Verify SMTP connection
    await transporter.verify();
    console.log('SMTP connection verified successfully');
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent successfully!');
    console.log('Message ID:', info.messageId);
    
    return info;
    
  } catch (error) {
    console.error('Error sending email:', error.message);
    
    if (error.code === 'EAUTH') {
      console.error('Authentication failed. Please check your SES SMTP credentials.');
    } else if (error.code === 'ENOTFOUND') {
      console.error('SMTP host not found. Please check your SES region and host.');
    } else if (error.responseCode === 554) {
      console.error('Email address not verified in SES. Please verify your email addresses.');
    }
    throw error;
  }
}

// Function to send emails to all combinations (one-by-one)
async function sendEmailsToAllCombinations() {
  console.log('Sending emails to all FROM/TO combinations (one-by-one)...');
  console.log('============================================================');
  
  const results = [];
  const totalEmails = fromEmails.length * toEmails.length;
  let emailCount = 0;
  
  console.log(`Total emails to send: ${totalEmails} (${fromEmails.length} FROM × ${toEmails.length} TO)`);
  console.log('FROM emails:', fromEmails);
  console.log('TO emails:', toEmails);
  console.log('');
  
  for (const fromEmail of fromEmails) {
    for (const toEmail of toEmails) {
      try {
        emailCount++;
        console.log(`[${emailCount}/${totalEmails}] Sending from "${fromEmail}" to "${toEmail}"...`);
        
        const result = await sendEmail(fromEmail, toEmail);
        results.push({ 
          success: true, 
          from: fromEmail, 
          to: toEmail, 
          messageId: result.messageId,
          emailNumber: emailCount
        });
        
        console.log(`✅ Email ${emailCount} sent successfully! Message ID: ${result.messageId}`);
        
        // Add delay between emails to avoid rate limiting
        if (emailCount < totalEmails) {
          console.log('Waiting 2 seconds before next email...\n');
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
        
      } catch (error) {
        console.error(`❌ Failed to send email ${emailCount} from "${fromEmail}" to "${toEmail}":`, error.message);
        results.push({ 
          success: false, 
          from: fromEmail, 
          to: toEmail, 
          error: error.message,
          emailNumber: emailCount
        });
        
        // Still wait before next email even if this one failed
        if (emailCount < totalEmails) {
          console.log('Waiting 2 seconds before next email...\n');
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }
  }
  
  // Summary
  console.log('\n📊 SENDING SUMMARY:');
  console.log('===================');
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  console.log(`Total emails sent: ${emailCount}`);
  console.log(`Successful: ${successful}`);
  console.log(`Failed: ${failed}`);
  
  if (failed > 0) {
    console.log('\n❌ Failed emails:');
    results.filter(r => !r.success).forEach(r => {
      console.log(`  [${r.emailNumber}] ${r.from} → ${r.to}: ${r.error}`);
    });
  }
  
  if (successful > 0) {
    console.log('\n✅ Successful emails:');
    results.filter(r => r.success).forEach(r => {
      console.log(`  [${r.emailNumber}] ${r.from} → ${r.to}: ${r.messageId}`);
    });
  }
  
  return results;
}

// Function to send one test email
async function sendOneTestEmail() {
  console.log('Sending one test email...');
  console.log('=========================');
  
  const fromEmail = getRandomEmail(fromEmails);
  const toEmail = getRandomEmail(toEmails);
  
  console.log(`Sending test email from "${fromEmail}" to "${toEmail}"`);
  
  try {
    const result = await sendEmail(fromEmail, toEmail);
    console.log('✅ Test email sent successfully!');
    console.log('Message ID:', result.messageId);
    return result;
  } catch (error) {
    console.error('❌ Test email failed:', error.message);
    throw error;
  }
}

// Check if all required environment variables are set
function checkEnvironmentVariables() {
  const required = [
    'SES_SMTP_USERNAME',
    'SES_SMTP_PASSWORD',
    'FROM_EMAILS',
    'TO_EMAILS'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:');
    missing.forEach(key => console.error(`- ${key}`));
    console.error('\nPlease create a .env file with the required variables.');
    process.exit(1);
  }
  
  // Validate email arrays
  if (fromEmails.length === 0) {
    console.error('No FROM_EMAILS found. Please add comma-separated email addresses.');
    process.exit(1);
  }
  
  if (toEmails.length === 0) {
    console.error('No TO_EMAILS found. Please add comma-separated email addresses.');
    process.exit(1);
  }
  
  console.log(`Loaded ${fromEmails.length} FROM email(s):`, fromEmails);
  console.log(`Loaded ${toEmails.length} TO email(s):`, toEmails);
}

// Main execution
async function main() {
  console.log('AWS SES Email Sender (SMTP) - One-by-One Email Sending');
  console.log('=======================================================');
  
  checkEnvironmentVariables();
  
  // Show what will happen
  const totalEmails = fromEmails.length * toEmails.length;
  console.log(`\n📧 Ready to send ${totalEmails} emails:`);
  console.log(`   ${fromEmails.length} FROM emails × ${toEmails.length} TO emails = ${totalEmails} total emails`);
  console.log('\nStarting one-by-one email sending process...\n');
  
  // Send emails to all combinations (one-by-one)
  await sendEmailsToAllCombinations();
  
  console.log('\n🎉 Email sending process completed!');
}

// Run the application
if (require.main === module) {
  main();
}

module.exports = { 
  sendEmail, 
  sendEmailsToAllCombinations,
  sendOneTestEmail,
  transporter, 
  fromEmails, 
  toEmails,
  getRandomEmail 
};
