const MESSAGES: Record<string, string> = {
  invalid_credentials: "That email and password do not match.",
  email_not_confirmed: "Please confirm your email first. Check your inbox for the link.",
  user_already_exists: "An account with this email already exists. Try logging in.",
  email_exists: "An account with this email already exists. Try logging in.",
  weak_password: "Please choose a stronger password.",
  same_password: "Your new password must be different from the old one.",
  over_email_send_rate_limit: "Too many emails sent. Please wait a while and try again.",
  over_request_rate_limit: "Too many attempts. Please wait a few minutes and try again.",
};

export const authErrorMessage = (error: { code?: string }) =>
  MESSAGES[error.code ?? ""] ?? "Something went wrong. Please try again.";
