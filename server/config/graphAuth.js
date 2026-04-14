const msal = require('@azure/msal-node');
require('dotenv').config();

const GRAPH_CLIENT_ID = process.env.GRAPH_CLIENT_ID;
const GRAPH_TENANT_ID = process.env.GRAPH_TENANT_ID;
const GRAPH_CLIENT_SECRET = process.env.GRAPH_CLIENT_SECRET;

if (!GRAPH_CLIENT_ID || !GRAPH_TENANT_ID || !GRAPH_CLIENT_SECRET) {
  console.warn('WARNING: Graph API credentials not configured. Emails will be logged only.');
}

const msalConfig = {
  auth: {
    clientId: GRAPH_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${GRAPH_TENANT_ID}`,
    clientSecret: GRAPH_CLIENT_SECRET,
  },
};

const cca = new msal.ConfidentialClientApplication(msalConfig);

const tokenRequest = {
  scopes: ['https://graph.microsoft.com/.default'],
};

let cachedToken = null;
let tokenExpiry = null;

async function getAccessToken() {
  if (cachedToken && tokenExpiry && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  try {
    if (!GRAPH_CLIENT_ID || !GRAPH_TENANT_ID || !GRAPH_CLIENT_SECRET) {
      throw new Error('Graph API credentials not configured');
    }

    const response = await cca.acquireTokenByClientCredential(tokenRequest);
    cachedToken = response.accessToken;
    tokenExpiry = Date.now() + (response.expiresIn * 1000) - 60000;
    console.log('Graph API token refreshed successfully');
    return cachedToken;
  } catch (error) {
    console.error('Error acquiring Graph API token:', error.message);
    throw error;
  }
}

async function validateGraphCredentials() {
  try {
    await getAccessToken();
    return true;
  } catch {
    return false;
  }
}

module.exports = { getAccessToken, validateGraphCredentials };
