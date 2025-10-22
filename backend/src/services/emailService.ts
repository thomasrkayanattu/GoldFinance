import sgMail from '@sendgrid/mail';

// Initialize SendGrid with API key from environment variables
sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

type EmailData = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export const sendEmail = async (emailData: EmailData) => {
  if (!process.env.SENDGRID_API_KEY) {
    console.error('SendGrid API key is not configured');
    throw new Error('Email service is not properly configured');
  }

  const msg = {
    from: process.env.SENDGRID_FROM_EMAIL || 'noreply@yourdomain.com',
    ...emailData,
  };

  try {
    await sgMail.send(msg);
    console.log('Email sent successfully to:', emailData.to);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    if (error.response) {
      console.error('Error response body:', error.response.body);
    }
    throw error;
  }
};

// Email templates
export const emailTemplates = {
  kycVerified: (email: string, name: string) => ({
    to: email,
    subject: 'KYC Verification Completed',
    html: `
      <div>
        <h2>KYC Verification Successful</h2>
        <p>Dear ${name},</p>
        <p>Your KYC verification has been successfully completed. You can now proceed with your loan application.</p>
        <p>Thank you for choosing our services.</p>
        <p>Best regards,<br/>The Team</p>
      </div>
    `,
  }),

  loanVerified: (email: string, name: string, appointmentDate: string, location: string) => ({
    to: email,
    subject: 'Loan Approved - Appointment Scheduled',
    html: `
      <div>
        <h2>Loan Application Approved</h2>
        <p>Dear ${name},</p>
        <p>We are pleased to inform you that your loan application has been approved.</p>
        <p>Your appointment has been scheduled for: <strong>${new Date(appointmentDate).toLocaleString()}</strong></p>
        <p>Location: <strong>${location}</strong></p>
        <p>Please bring all necessary documents with you.</p>
        <p>Best regards,<br/>The Team</p>
      </div>
    `,
  }),

  emiReminder: (email: string, name: string, amount: number, dueDate: string) => ({
    to: email,
    subject: 'EMI Payment Reminder',
    html: `
      <div>
        <h2>Upcoming EMI Payment</h2>
        <p>Dear ${name},</p>
        <p>This is a friendly reminder that your EMI payment of <strong>₹${amount.toLocaleString('en-IN')}</strong> is due on <strong>${new Date(dueDate).toLocaleDateString()}</strong>.</p>
        <p>Please ensure sufficient funds are available in your account to avoid any late payment charges.</p>
        <p>Best regards,<br/>The Team</p>
      </div>
    `,
  }),

  staffRegistrationApproved: (email: string, name: string) => ({
    to: email,
    subject: 'Staff Registration Approved',
    html: `
      <div>
        <h2>Registration Approved</h2>
        <p>Dear ${name},</p>
        <p>Your staff registration has been approved. You can now log in to your account using your credentials.</p>
        <p>Best regards,<br/>The Team</p>
      </div>
    `,
  }),
};
