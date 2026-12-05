export type UserRole = "merchant" | "citizen" | "association" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
}
