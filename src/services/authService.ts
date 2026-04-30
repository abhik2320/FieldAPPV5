import { Device } from '@capacitor/device';
import { LoginResponse, UserSession } from '../types';

const LOGIN_URL = '/api/proxy/login';

export async function login(userName: string, password: string): Promise<UserSession> {
  let deviceId = 'WEB_DEVICE';
  try {
    const idObj = await Device.getId();
    deviceId = idObj.identifier;
  } catch (error) {
    console.error('Error getting device ID:', error);
  }

  try {
    const response = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userName,
        password,
        deviceId,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Server responded with ${response.status}: ${errorText}`);
    }

    const result: LoginResponse = await response.json();
    console.log('Login result:', result);
    
    if (result.result) {
      try {
        const dataArr: UserSession[] = JSON.parse(result.data);
        if (!dataArr || dataArr.length === 0) {
          throw new Error('No session data found in response');
        }
        const session = dataArr[0];
        
        if (session.Rstatus === 'Success') {
          return session;
        } else {
          throw new Error(session.Rstatus || 'Invalid Credentials');
        }
      } catch (parseError: any) {
        console.error('Data parsing error:', parseError, result.data);
        throw new Error('Invalid data format from server');
      }
    } else {
      // The API often returns failure messages in result.data
      throw new Error(result.data || 'Login failed on server');
    }
  } catch (err: any) {
    console.error('Login service error:', err);
    throw err;
  }
}
