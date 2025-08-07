// Type definitions for Google Identity Services (GIS) and Google API Client (GAPI)
// These are simplified definitions to satisfy the TypeScript compiler for scripts
// loaded from <script> tags. For full definitions, consider installing
// @types/google.accounts and @types/gapi.
/* eslint-disable @typescript-eslint/no-explicit-any */

declare namespace google {
    namespace accounts {
        namespace oauth2 {
            interface TokenResponse {
                access_token: string;
                [key: string]: any;
            }

            interface TokenClient {
                requestAccessToken: (options?: { prompt?: string }) => void;
                callback: (response: TokenResponse) => void;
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
    function load(apiName: string, callback: () => void): void;

    namespace client {
        function init(args: { discoveryDocs: string[], apiKey?: string }): Promise<void>;
        function setToken(token: { access_token: string } | null): void;
        function getToken(): { access_token: string };

        // This is a simplified representation of the Drive API client
        const drive: {
            files: {
                create(args: { resource: any; fields: string }): Promise<{ result: { id?: string } }>;
                list(args: { q: string; fields: string, [key: string]: any }): Promise<{ result: { files?: { id?: string; name?: string }[] } }>;
            }
        };
    }
}

// Extend the Window interface to inform TypeScript about global variables from external scripts
declare global {
  interface Window {
    gapi: typeof gapi;
    google: typeof google;
  }
}


import type { FileSystemItem, UserProfile } from "./types";

// The Client ID is hardcoded below as per the user's request.
// It is strongly recommended to use environment variables for security.
const CLIENT_ID = '216113637121-aehm3iud6kou1jjnpkfqmo7ai5fgesfn.apps.googleusercontent.com';

const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest';
// Updated to modern OIDC scopes to comply with Google's stricter security policies.
const SCOPES = 'https://www.googleapis.com/auth/drive.file profile email';
const APP_FOLDER_NAME = 'AI Studio Projects Library';

let tokenClient: google.accounts.oauth2.TokenClient | null = null;
let gapiInitialized = false;
let gisInitialized = false;
let initPromise: Promise<void> | null = null;

// --- Promise-based script loaders ---
const loadGapiClient = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        const script = document.querySelector('script[src="https://apis.google.com/js/api.js"]') as HTMLScriptElement;
        const onGapiLoad = () => {
             gapi.load('client', async () => {
                try {
                    await gapi.client.init({
                        discoveryDocs: [DISCOVERY_DOC],
                    });
                    gapiInitialized = true;
                    resolve();
                } catch (error) {
                    reject(error);
                }
            });
        };
        if (window.gapi && window.gapi.load) {
            onGapiLoad();
        } else {
            script.onload = onGapiLoad;
            script.onerror = reject;
        }
    });
};

const loadGisClient = (): Promise<void> => {
    return new Promise((resolve, reject) => {
        const script = document.querySelector('script[src="https://accounts.google.com/gsi/client"]') as HTMLScriptElement;
        const onGisLoad = () => {
            try {
                tokenClient = google.accounts.oauth2.initTokenClient({
                    client_id: CLIENT_ID,
                    scope: SCOPES,
                    callback: () => {}, // Callback is handled by the promise in signIn
                });
                gisInitialized = true;
                resolve();
            } catch (error) {
                reject(error);
            }
        };
         if (window.google && window.google.accounts) {
            onGisLoad();
        } else {
            script.onload = onGisLoad;
            script.onerror = reject;
        }
    });
};


// --- GAPI/GIS Initialization ---
export function initializeGoogleClients(): Promise<void> {
    if (initPromise) {
        return initPromise;
    }
    if (gapiInitialized && gisInitialized) {
        return Promise.resolve();
    }
    if (!CLIENT_ID) {
        return Promise.reject(new Error("CLIENT_ID is missing."));
    }
    
    initPromise = Promise.all([loadGapiClient(), loadGisClient()])
        .then(() => {
            // Success, do nothing.
        })
        .catch((error) => {
            initPromise = null; // Allow retry on failure
            throw error; // Re-throw to be caught by the caller
        });
        
    return initPromise;
}

// --- Authentication ---
export function signIn(): Promise<UserProfile> {
    return new Promise((resolve, reject) => {
        if (!tokenClient || !gapiInitialized) {
            return reject(new Error("Google services are not initialized. Please ensure the Client ID is correct and you have an internet connection."));
        }

        tokenClient.callback = async (tokenResponse) => {
            // The GIS library can return an error object to the token callback.
            // We need to check for this possibility by casting and checking for an 'error' property.
            const errorResponse = tokenResponse as unknown as { error?: string, error_description?: string };
            if (errorResponse.error) {
                console.error('Google Auth Error:', errorResponse.error_description || errorResponse.error);
                reject(new Error(`Authentication failed: ${errorResponse.error_description || errorResponse.error}`));
                return;
            }

            if (tokenResponse && tokenResponse.access_token) {
                gapi.client.setToken(tokenResponse);
                try {
                    const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                         headers: { 'Authorization': `Bearer ${tokenResponse.access_token}` }
                    });
                    if (!profileResponse.ok) {
                        const errorText = await profileResponse.text();
                        gapi.client.setToken(null); // Clear invalid token
                        throw new Error(`Failed to fetch user profile: ${profileResponse.statusText} - ${errorText}`);
                    }
                    const profile = await profileResponse.json();
                    
                    resolve({
                        id: profile.sub,
                        name: profile.name,
                        email: profile.email,
                        picture: profile.picture,
                    });
                } catch (error) {
                    reject(error);
                }
            } else {
                reject(new Error("Authentication failed: No access token received. The user may have closed the popup."));
            }
        };

        // By removing 'prompt: consent', we allow Google to handle the UX.
        // It will only show the consent screen if the user hasn't granted permissions before,
        // or if permissions have been revoked. This is the standard and recommended flow,
        // which may also allow GIS to use a non-popup flow for returning users, avoiding the storagerelay issue.
        tokenClient.requestAccessToken();
    });
}


export function signOut() {
    const token = gapi.client.getToken();
    if (token && token.access_token) {
        google.accounts.oauth2.revoke(token.access_token, () => {
            gapi.client.setToken(null);
        });
    } else {
        gapi.client.setToken(null);
    }
}

// --- Drive API Helpers ---
async function checkAuth(): Promise<void> {
    if (!gapi.client.getToken()) {
        throw new Error("User is not authenticated. Cannot perform Drive operation.");
    }
}

async function createFolder(name: string, parentId?: string): Promise<string> {
    const metadata: {name: string, mimeType: string, parents?: string[]} = {
      name: name,
      mimeType: 'application/vnd.google-apps.folder',
    };
    if (parentId) {
      metadata.parents = [parentId];
    }
    const response = await gapi.client.drive.files.create({
      resource: metadata,
      fields: 'id',
    });
    if (!response.result.id) {
        throw new Error("Folder creation failed: No ID returned.");
    }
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


export async function uploadItem(item: FileSystemItem, parentDriveId: string): Promise<string> {
    await checkAuth();

    if (item.type === 'folder' || item.type === 'project') {
        return createFolder(item.title, parentDriveId);
    }

    if (item.type === 'file' && item.content) {
        const metadata = {
            name: item.title,
            parents: [parentDriveId],
        };

        const accessToken = gapi.client.getToken().access_token;
        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', item.content, item.title);

        const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
            },
            body: form,
        });

        if (!res.ok) {
            const errorBody = await res.text();
            throw new Error(`File upload failed with status ${res.status}: ${errorBody}`);
        }

        const result = await res.json();
        return result.id;
    }

    throw new Error("Cannot upload item: Invalid type or missing content.");
}