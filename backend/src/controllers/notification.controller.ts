import type { Request, Response } from 'express';
import { Notification } from '../models/Notification';

// Get user's notifications
export async function getMyNotifications(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { unreadOnly } = req.query;
    const filter: any = { userId: req.user.id };
    
    if (unreadOnly === 'true') {
      filter.read = false;
    }

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);

    return res.json(notifications);
  } catch (err: any) {
    return res.status(500).json({ 
      message: 'Failed to fetch notifications', 
      error: err?.message 
    });
  }
}

// Get unread notification count
export async function getUnreadCount(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const count = await Notification.countDocuments({ 
      userId: req.user.id, 
      read: false 
    });

    return res.json({ count });
  } catch (err: any) {
    return res.status(500).json({ 
      message: 'Failed to get unread count', 
      error: err?.message 
    });
  }
}

// Mark notification as read
export async function markAsRead(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    return res.json(notification);
  } catch (err: any) {
    return res.status(500).json({ 
      message: 'Failed to mark as read', 
      error: err?.message 
    });
  }
}

// Mark all notifications as read
export async function markAllAsRead(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    await Notification.updateMany(
      { userId: req.user.id, read: false },
      { read: true }
    );

    return res.json({ message: 'All notifications marked as read' });
  } catch (err: any) {
    return res.status(500).json({ 
      message: 'Failed to mark all as read', 
      error: err?.message 
    });
  }
}

// Delete notification
export async function deleteNotification(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { id } = req.params;

    const notification = await Notification.findOneAndDelete({ 
      _id: id, 
      userId: req.user.id 
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    return res.json({ message: 'Notification deleted' });
  } catch (err: any) {
    return res.status(500).json({ 
      message: 'Failed to delete notification', 
      error: err?.message 
    });
  }
}

// Helper function to create notification (used by other controllers)
export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: 'info' | 'success' | 'warning' | 'error' = 'info',
  relatedId?: string,
  relatedType?: 'kyc' | 'loan'
) {
  try {
    await Notification.create({
      userId,
      title,
      message,
      type,
      relatedId,
      relatedType,
      read: false,
    });
  } catch (err) {
    console.error('Failed to create notification:', err);
  }
}
