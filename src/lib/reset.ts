import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "./firebase";

export const sendReset = (email: string) =>
  sendPasswordResetEmail(auth, email, { url: `${window.location.origin}/login` });