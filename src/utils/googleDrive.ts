import * as AuthSession from 'expo-auth-session';
import { File, Paths } from 'expo-file-system';

const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID'; // Replace with your own
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

let accessToken: string | null = null;

export async function authenticateGoogle(): Promise<boolean> {
  try {
    const discovery = {
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenEndpoint: 'https://oauth2.googleapis.com/token',
    };

    const redirectUri = AuthSession.makeRedirectUri({ preferLocalhost: true });
    const request = new AuthSession.AuthRequest({
      clientId: GOOGLE_CLIENT_ID,
      scopes: SCOPES,
      redirectUri,
    });

    const result = await request.promptAsync(discovery);
    if (result.type === 'success' && result.authentication) {
      accessToken = result.authentication.accessToken;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function backupDatabase(): Promise<boolean> {
  if (!accessToken) {
    const ok = await authenticateGoogle();
    if (!ok) return false;
  }

  try {
    const dbFile = new File(Paths.document, 'SQLite', 'baseball_coach.db');
    const dbContent = await dbFile.base64();

    const metadata = {
      name: `baseball_coach_backup_${new Date().toISOString().slice(0, 10)}.db`,
      mimeType: 'application/x-sqlite3',
    };

    const boundary = 'baseball_backup_boundary';
    const body =
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${JSON.stringify(metadata)}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: application/x-sqlite3\r\n` +
      `Content-Transfer-Encoding: base64\r\n\r\n` +
      `${dbContent}\r\n` +
      `--${boundary}--`;

    const response = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      }
    );

    return response.ok;
  } catch {
    return false;
  }
}

export async function listBackups(): Promise<Array<{ id: string; name: string; date: string }>> {
  if (!accessToken) return [];

  try {
    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=name contains 'baseball_coach_backup'&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime)`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!response.ok) return [];
    const data = await response.json();
    return (data.files || []).map((f: any) => ({
      id: f.id,
      name: f.name,
      date: f.modifiedTime,
    }));
  } catch {
    return [];
  }
}

export async function restoreFromBackup(fileId: string): Promise<boolean> {
  if (!accessToken) return false;

  try {
    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!response.ok) return false;

    const blob = await response.blob();
    try {
      const arrayBuffer = await blob.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      // Convert to base64 manually
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const dbFile = new File(Paths.document, 'SQLite', 'baseball_coach.db');
      dbFile.create();
      dbFile.write(bytes);
      return true;
    } catch {
      return false;
    }
  } catch {
    return false;
  }
}

export function isAuthenticated(): boolean {
  return accessToken !== null;
}
