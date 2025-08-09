require('dotenv').config();
const nodemailer = require('nodemailer');

// Create SMTP transporter for AWS SES
const transporter = nodemailer.createTransporter({
  host: process.env.SES_SMTP_HOST || 'email-smtp.us-east-1.amazonaws.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SES_SMTP_USERNAME,
    pass: process.env.SES_SMTP_PASSWORD
  }
});

// Email options
const mailOptions = {
  from: process.env.FROM_EMAIL,
  to: process.env.TO_EMAIL,
  subject: 'Test Email from AWS SES via SMTP',
  text: 'Hello! This is a test email sent using AWS SES SMTP and Nodemailer.',
  html: `
    <h2>Test Email</h2>
    <p>Hello! This is a test email sent using <strong>AWS SES SMTP</strong> and <strong>Nodemailer</strong>.</p>
    <p>If you received this email, your configuration is working correctly!</p>
    <hr>
    <p><em>Sent at: ${new Date().toLocaleString()}</em></p>
  `
};

// Function to send email
async function sendEmail() {
  try {
    console.log('Sending email...');
    
    // Verify SMTP connection
    await transporter.verify();
    console.log('SMTP connection verified successfully');
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent successfully!');
    console.log('Message ID:', info.messageId);
    console.log('From:', mailOptions.from);
    console.log('To:', mailOptions.to);
    console.log('Subject:', mailOptions.subject);
    
  } catch (error) {
    console.error('Error sending email:', error.message);
    
    if (error.code === 'EAUTH') {
      console.error('Authentication failed. Please check your SES SMTP credentials.');
    } else if (error.code === 'ENOTFOUND') {
      console.error('SMTP host not found. Please check your SES region and host.');
    } else if (error.responseCode === 554) {
      console.error('Email address not verified in SES. Please verify your email addresses.');
    }
  }
}

// Check if all required environment variables are set
function checkEnvironmentVariables() {
  const required = [
    'SES_SMTP_USERNAME',
    'SES_SMTP_PASSWORD',
    'FROM_EMAIL',
    'TO_EMAIL'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:');
    missing.forEach(key => console.error(`- ${key}`));
    console.error('\nPlease create a .env file with the required variables.');
    process.exit(1);
  }
}

// Main execution
async function main() {
  console.log('AWS SES Email Sender (SMTP)');
  console.log('============================');
  
  checkEnvironmentVariables();
  await sendEmail();
}

// Run the application
if (require.main === module) {
  main();
}

module.exports = { sendEmail, transporter };
