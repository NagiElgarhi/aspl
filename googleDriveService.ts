// Type definitions for Google Identity Services (GIS) and Google API Client (GAPI)
/* eslint-disable @typescript-eslint/no-explicit-any */

declare namespace google {
    namespace accounts {
        namespace id {
            function initialize(config: any): void;
            function renderButton(parent: HTMLElement, options: any): void;
            function prompt(notification?: (notification: any) => void): void;
        }
        namespace oauth2 {
            interface TokenResponse {
                access_token: string;
                [key: string]: any;
            }

            interface TokenClient {
                requestAccessToken: (options?: { prompt?: string }) => void;
            }
            
            interface TokenClientConfig {
                client_id: string;
                scope: string;
                callback: (tokenResponse: TokenResponse) => void;
            }

            function initTokenClient(config: TokenClientConfig): TokenClient;
            function revoke(token: string, done: () => void): void;
        }
    }
}

declare namespace gapi {
    function load(apiName: string, callbackOrConfig: (() => void) | { callback: () => void; onerror?: (reason: any) => void; timeout?: number; ontimeout?: () => void; }): void;

    namespace client {
        function init(args: { discoveryDocs: string[], apiKey?: string }): Promise<void>;
        function setToken(token: { access_token: string } | null): void;
        function getToken(): { access_token: string };

        const drive: {
            files: {
                create(args: { resource: any; fields: string }): Promise<{ result: { id?: string } }>;
                list(args: { q: string; fields: string, [key: string]: any }): Promise<{ result: { files?: { id?: string; name?: string }[] } }>;
            }
        };
    }
}

declare global {
  interface Window {
    gapi: typeof gapi;
    google: typeof google;
    tokenClient: google.accounts.oauth2.TokenClient;
  }
}

import type { UserProfile } from "./types";

const CLIENT_ID = '216113637121-aehm3iud6kou1jjnpkfqmo7ai5fgesfn.apps.googleusercontent.com';
const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest';
const SCOPES = 'https://www.googleapis.com/auth/drive.file profile email';
const APP_FOLDER_NAME = 'Project Manager Library';

let gapiInitialized = false;
let gisInitialized = false;
let initPromise: Promise<void> | null = null;
let signInPromiseCompleter: { resolve: (value: UserProfile | PromiseLike<UserProfile>) => void; reject: (reason?: any) => void; } | null = null;

/**
 * Waits for the GAPI and GIS scripts to be loaded and attached to the window object.
 */
function waitForGoogleApis(): Promise<[typeof gapi, typeof google]> {
    return new Promise((resolve, reject) => {
        const timeout = 10000; // 10 seconds
        const interval = 100; // check every 100ms
        let elapsedTime = 0;

        const checkInterval = setInterval(() => {
            if (window.gapi && window.google) {
                clearInterval(checkInterval);
                resolve([window.gapi, window.google]);
            } else {
                elapsedTime += interval;
                if (elapsedTime >= timeout) {
                    clearInterval(checkInterval);
                    reject(new Error("Failed to load Google API scripts. Check ad-blockers or network issues."));
                }
            }
        }, interval);
    });
}


export function initializeGoogleClients(): Promise<void> {
    if (initPromise) return initPromise;

    initPromise = (async () => {
        try {
            const [gapi, google] = await waitForGoogleApis();

            // GAPI is available, now load the 'client' library within it.
            await new Promise<void>((resolve, reject) => {
                gapi.load('client', {
                    callback: resolve,
                    onerror: reject,
                    timeout: 5000,
                    ontimeout: () => reject('gapi.client.load timeout'),
                });
            });

            // GAPI client is loaded, now initialize it.
            await gapi.client.init({ discoveryDocs: [DISCOVERY_DOC] });
            gapiInitialized = true;

            // GIS is available, initialize the token client.
            window.tokenClient = google.accounts.oauth2.initTokenClient({
                client_id: CLIENT_ID,
                scope: SCOPES,
                callback: async (tokenResponse: any) => { // Using any to handle error property
                    if (!signInPromiseCompleter) return;
                    
                    const { resolve: completeSignIn, reject: failSignIn } = signInPromiseCompleter;
                    signInPromiseCompleter = null; // Consume the completer

                    if (tokenResponse.error) {
                        return failSignIn(new Error(`Authentication failed: ${tokenResponse.error_description || tokenResponse.error}`));
                    }
        
                    gapi.client.setToken(tokenResponse);
                    try {
                        const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                             headers: { 'Authorization': `Bearer ${tokenResponse.access_token}` }
                        });
                        if (!profileResponse.ok) throw new Error('Failed to fetch user profile.');
                        
                        const profile = await profileResponse.json();
                        completeSignIn({
                            id: profile.sub,
                            name: profile.name,
                            email: profile.email,
                            picture: profile.picture,
                        });
                    } catch (error) {
                        failSignIn(error);
                    }
                },
            });
            gisInitialized = true;

        } catch (error) {
            initPromise = null; 
            console.error("Error during Google client initialization:", error);
            throw error;
        }
    })();
    
    return initPromise;
}

export function signIn(): Promise<UserProfile> {
    return new Promise((resolve, reject) => {
        if (!gapiInitialized || !gisInitialized) {
            return reject(new Error("Google services are not initialized."));
        }
        
        if (signInPromiseCompleter) {
            return reject(new Error("A sign-in process is already in progress."));
        }

        signInPromiseCompleter = { resolve, reject };
        
        // Check if there is already a token, if not request one.
        if (gapi.client.getToken() === null) {
            window.tokenClient.requestAccessToken({ prompt: 'consent' });
        } else {
            // If token exists, we can proceed directly to fetching profile
            // This is an edge case, usually the app logic handles this state
             window.tokenClient.requestAccessToken({ prompt: '' });
        }
    });
}

export function signOut() {
    const token = gapi.client.getToken();
    if (token) {
        google.accounts.oauth2.revoke(token.access_token, () => {
            gapi.client.setToken(null);
        });
    }
}

async function checkAuth(): Promise<void> {
    if (!gapi.client.getToken()) {
        throw new Error("User not authenticated.");
    }
}

async function createFolder(name: string, parentId?: string): Promise<string> {
    const metadata: any = {
      name: name,
      mimeType: 'application/vnd.google-apps.folder',
    };
    if (parentId) metadata.parents = [parentId];
    
    const response = await gapi.client.drive.files.create({
      resource: metadata,
      fields: 'id',
    });

    if (!response.result.id) throw new Error("Folder creation failed.");
    return response.result.id;
}

export async function findOrCreateAppFolder(): Promise<string> {
    await checkAuth();
    
    const response = await gapi.client.drive.files.list({
      q: `mimeType='application/vnd.google-apps.folder' and name='${APP_FOLDER_NAME}' and trashed=false`,
      fields: 'files(id, name)',
    });
  
    if (response.result.files && response.result.files.length > 0 && response.result.files[0].id) {
      return response.result.files[0].id;
    } else {
      return createFolder(APP_FOLDER_NAME);
    }
}