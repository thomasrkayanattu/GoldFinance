import { Request, Response } from 'express';
import { emailTemplates, sendEmail } from '../services/emailService';

export const emailController = {
  async sendKycVerifiedEmail(req: Request, res: Response) {
    try {
      const { email, name } = req.body;
      if (!email || !name) {
        return res.status(400).json({ success: false, error: 'Email and name are required' });
      }
      
      const emailData = emailTemplates.kycVerified(email, name);
      await sendEmail(emailData);
      
      res.json({ 
        success: true, 
        message: 'KYC verification email sent successfully',
        data: { email }
      });
    } catch (error) {
      console.error('Error sending KYC verified email:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(500).json({ 
        success: false, 
        error: 'Failed to send KYC verification email',
        details: errorMessage
      });
    }
  },

  async sendLoanVerifiedEmail(req: Request, res: Response) {
    try {
      const { email, name, appointmentDate, location } = req.body;
      if (!email || !name || !appointmentDate || !location) {
        return res.status(400).json({ 
          success: false, 
          error: 'Email, name, appointmentDate and location are required' 
        });
      }
      
      const emailData = emailTemplates.loanVerified(email, name, appointmentDate, location);
      await sendEmail(emailData);
      
      res.json({ 
        success: true, 
        message: 'Loan approval email sent successfully',
        data: { email }
      });
    } catch (error) {
      console.error('Error sending loan approved email:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(500).json({ 
        success: false, 
        error: 'Failed to send loan approval email',
        details: errorMessage
      });
    }
  },

  async sendEmiReminder(req: Request, res: Response) {
    try {
      const { email, name, amount, dueDate } = req.body;
      if (!email || !name || amount === undefined || !dueDate) {
        return res.status(400).json({ 
          success: false, 
          error: 'Email, name, amount and dueDate are required' 
        });
      }
      
      const emailData = emailTemplates.emiReminder(email, name, amount, dueDate);
      await sendEmail(emailData);
      
      res.json({ 
        success: true, 
        message: 'EMI reminder sent successfully',
        data: { email }
      });
    } catch (error) {
      console.error('Error sending EMI reminder:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(500).json({ 
        success: false, 
        error: 'Failed to send EMI reminder',
        details: errorMessage
      });
    }
  },

  async sendStaffRegistrationApproved(req: Request, res: Response) {
    try {
      const { email, name } = req.body;
      if (!email || !name) {
        return res.status(400).json({ 
          success: false, 
          error: 'Email and name are required' 
        });
      }
      
      const emailData = emailTemplates.staffRegistrationApproved(email, name);
      await sendEmail(emailData);
      
      res.json({ 
        success: true, 
        message: 'Staff registration approval email sent successfully',
        data: { email }
      });
    } catch (error) {
      console.error('Error sending staff registration email:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(500).json({ 
        success: false, 
        error: 'Failed to send staff registration email',
        details: errorMessage
      });
    }
  }
};

export default emailController;
