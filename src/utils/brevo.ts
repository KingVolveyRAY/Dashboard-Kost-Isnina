/**
 * Utilitas Integrasi Email Transaksional Brevo (dahulu Sendinblue)
 * Menggunakan API REST Brevo v3 (https://api.brevo.com/v3/smtp/email)
 */

export interface BrevoEmailRecipient {
  email: string;
  name?: string;
}

export interface SendBrevoEmailParams {
  to: BrevoEmailRecipient[];
  subject: string;
  htmlContent: string;
  senderEmail?: string;
  senderName?: string;
  apiKey?: string;
}

/**
 * Mendapatkan API Key Brevo dari environment variable atau localStorage
 */
export function getBrevoApiKey(): string {
  return (
    import.meta.env.VITE_BREVO_API_KEY ||
    localStorage.getItem('kost_brevo_api_key') ||
    ''
  );
}

/**
 * Mendapatkan Sender Email terverifikasi dari environment variable atau localStorage
 */
export function getBrevoSenderEmail(): string {
  return (
    import.meta.env.VITE_BREVO_SENDER_EMAIL ||
    localStorage.getItem('kost_brevo_sender_email') ||
    'kostisninauinjakarta@gmail.com'
  );
}

/**
 * Mengirim email transaksional melalui REST API Brevo
 */
export async function sendBrevoEmail(params: SendBrevoEmailParams): Promise<{
  success: boolean;
  messageId?: string;
  error?: string;
}> {
  const apiKey = params.apiKey || getBrevoApiKey();
  const senderEmail = params.senderEmail || getBrevoSenderEmail();
  const senderName = params.senderName || 'Kost Isnina UIN Jakarta';

  if (!apiKey || apiKey.startsWith('xkeysib-demo')) {
    console.info('Brevo API key belum diisi. Simulasi email berhasil tercatat di log.');
    return {
      success: true,
      messageId: `mock_brevo_${Date.now()}`,
    };
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: {
          name: senderName,
          email: senderEmail,
        },
        to: params.to.map((r) => ({
          email: r.email,
          name: r.name || r.email,
        })),
        subject: params.subject,
        htmlContent: params.htmlContent,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.message || `Gagal mengirim email (Status ${response.status})`,
      };
    }

    return {
      success: true,
      messageId: data.messageId,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Koneksi ke server Brevo gagal.',
    };
  }
}
