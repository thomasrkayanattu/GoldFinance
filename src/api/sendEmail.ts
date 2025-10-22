import { emailTemplates } from '../utils/emailService';

type EmailType = 'kycVerified' | 'loanVerified' | 'emiReminder' | 'staffRegistrationApproved';

export const sendEmail = async (type: EmailType, data: any) => {
  let emailData;
  
  try {
    switch (type) {
      case 'kycVerified':
        emailData = emailTemplates.kycVerified(data.email, data.name);
        break;
      case 'loanVerified':
        emailData = emailTemplates.loanVerified(
          data.email,
          data.name,
          data.appointmentDate,
          data.location
        );
        break;
      case 'emiReminder':
        emailData = emailTemplates.emiReminder(
          data.email,
          data.name,
          data.amount,
          data.dueDate
        );
        break;
      case 'staffRegistrationApproved':
        emailData = emailTemplates.staffRegistrationApproved(data.email, data.name);
        break;
      default:
        throw new Error('Invalid email type');
    }

    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData),
    });

    if (!response.ok) {
      throw new Error('Failed to send email');
    }

    return await response.json();
  } catch (error) {
    console.error('Error in sendEmail:', error);
    throw error;
  }
};
