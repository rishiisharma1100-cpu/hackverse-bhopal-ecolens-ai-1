/** Locally stored demo session. No password or credential is ever persisted. */
export interface UserProfile {
  name: string;
  email: string;
  joinedAt: number;
}
