export interface Notification {
  id: string;
  userId: string;
  type: "reservation" | "review" | "admin";
  message: string;
  read: boolean;
  createdAt: string;
}
