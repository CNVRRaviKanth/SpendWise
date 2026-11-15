import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os

# Configuration (These should ideally be in environment variables)
# Since I'm not allowed to access .env, I'll use placeholders that the user can set
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "your-email@gmail.com")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "your-app-password")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", SMTP_USERNAME)

def send_email(to_email: str, subject: str, body: str):
    """
    Sends an email using SMTP.
    Note: For Gmail, you may need an 'App Password'.
    """
    if not SMTP_USERNAME or "your-email" in SMTP_USERNAME:
        print(f"Email skip: SMTP_USERNAME not configured. Would have sent to {to_email}: {subject}")
        return False

    try:
        msg = MIMEMultipart()
        msg['From'] = SENDER_EMAIL
        msg['To'] = to_email
        msg['Subject'] = subject

        msg.attach(MIMEText(body, 'plain'))

        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(SMTP_USERNAME, SMTP_PASSWORD)
        text = msg.as_string()
        server.sendmail(SENDER_EMAIL, to_email, text)
        server.quit()
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False

def send_budget_alert(user_email: str, title: str, message: str):
    subject = f"SpendWise Alert: {title}"
    body = f"""
Hello,

This is an automated alert from SpendWise.

{message}

Please log in to your dashboard to review your expenses.

Best regards,
SpendWise Team
    """
    return send_email(user_email, subject, body)
