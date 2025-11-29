
// Global types for Google APIs
declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

const API_KEY = process.env.REACT_APP_GOOGLE_API_KEY || 'YOUR_API_KEY_HERE';

const DISCOVERY_DOCS = [
  'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest',
  'https://sheets.googleapis.com/$discovery/rest?version=v4',
  'https://docs.googleapis.com/$discovery/rest?version=v1'
];

let gapiInited = false;

export const googleService = {
  // Initialize the GAPI client (For Drive/Sheets API calls)
  initClient: async () => {
    return new Promise<void>((resolve, reject) => {
      const gapiLoaded = () => {
        if (!window.gapi) {
            resolve();
            return;
        }
        window.gapi.load('client', async () => {
          try {
            await window.gapi.client.init({
              apiKey: API_KEY,
              discoveryDocs: DISCOVERY_DOCS,
            });
            gapiInited = true;
            resolve();
          } catch (err) {
            console.warn('GAPI Init Warning (API Key might be invalid/missing):', err);
            resolve(); // Resolve anyway to allow app to function without Drive
          }
        });
      };

      if (window.gapi) gapiLoaded();
      else {
          const checkGapi = setInterval(() => {
              if(window.gapi) { clearInterval(checkGapi); gapiLoaded(); }
          }, 100);
          // Timeout to stop checking
          setTimeout(() => clearInterval(checkGapi), 5000);
      }
    });
  },

  // Set the Access Token manually (received from Firebase)
  setAccessToken: (token: string) => {
      if (window.gapi && window.gapi.client) {
          window.gapi.client.setToken({ access_token: token });
      }
  },

  logout: (accessToken?: string) => {
      if (accessToken && window.google?.accounts?.oauth2) {
          try {
              window.google.accounts.oauth2.revoke(accessToken, () => {});
          } catch (e) {}
      }
      if (window.gapi?.client) {
          window.gapi.client.setToken(null);
      }
  },

  // Drive: List Files
  listFiles: async (query: string = "trashed=false") => {
    try {
      if (!window.gapi?.client?.drive) {
          console.warn("Drive API not loaded yet.");
          return [];
      }
      const response = await window.gapi.client.drive.files.list({
        'pageSize': 20,
        'fields': "nextPageToken, files(id, name, mimeType, size, modifiedTime, owners)",
        'q': query
      });
      return response.result.files;
    } catch (err) {
      console.error("Drive List Error", err);
      return [];
    }
  },

  // Sheets: Create Spreadsheet
  createSheet: async (title: string) => {
    try {
      if (!window.gapi?.client?.sheets) {
          console.warn("Sheets API not loaded yet.");
          return null;
      }
      const response = await window.gapi.client.sheets.spreadsheets.create({
        properties: { title }
      });
      return response.result;
    } catch (err) {
      console.error("Create Sheet Error", err);
      return null;
    }
  },

  // Docs: Create Document
  createDoc: async (title: string) => {
    try {
        if (!window.gapi?.client?.docs) {
            console.warn("Docs API not loaded yet.");
            return null;
        }
        const response = await window.gapi.client.docs.documents.create({
            title
        });
        const docId = response.result.documentId;
        return {
            documentId: docId,
            documentUrl: `https://docs.google.com/document/d/${docId}/edit`
        };
    } catch (err) {
        console.error("Create Doc Error", err);
        return null;
    }
  }
};
