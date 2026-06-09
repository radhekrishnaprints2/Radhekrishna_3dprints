const RESEND_API_KEY = 're_VcLx4H1f_yUtsGR6bzCBAhdaiLCe1NuJj';
const RECIPIENT = 'radhekrishnaprints2@gmail.com';

export interface EmailPayload {
  subject: string;
  html: string;
  from?: string;
}

/**
 * Sends an email using Resend API directly from the client side via corsproxy.io.
 * This bypasses Firebase Cloud Functions entirely.
 */
export const sendEmail = async (payload: EmailPayload): Promise<boolean> => {
  try {
    const targetUrl = 'https://api.resend.com/emails';
    
    // Determine whether to use local Vite dev server proxy or public CORS proxy
    const hostname = window.location.hostname;
    const isLocalOrNgrok = hostname === 'localhost' || 
                           hostname === '127.0.0.1' || 
                           hostname.endsWith('.ngrok-free.dev') ||
                           hostname.endsWith('.ngrok-free.app') ||
                           hostname.endsWith('.ngrok.io');

    const requestUrl = isLocalOrNgrok
      ? '/api-send-email'
      : `https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`;

    const response = await fetch(requestUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: payload.from || 'onboarding@resend.dev',
        to: RECIPIENT,
        subject: payload.subject,
        html: payload.html,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to send email via Resend:', errorText);
      return false;
    }

    const data = await response.json();
    console.log('Email sent successfully:', data);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};
