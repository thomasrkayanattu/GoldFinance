import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain, ValidationError } from 'express-validator';

interface FieldError {
  field: string;
  message: string;
}

export const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages: FieldError[] = [];
    
    errors.array().forEach((error: ValidationError) => {
      // Handle both standard and alternative validation errors
      const field = 'param' in error ? error.param : (error as any).path;
      errorMessages.push({
        field,
        message: error.msg
      });
    });

    return res.status(400).json({
      success: false,
      errors: errorMessages
    });
  }
  next();
};

export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map(validation => validation.run(req)));
    validateRequest(req, res, next);
  };
};
