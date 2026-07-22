// The base URL for the people API.
//
// It's a relative path on purpose — during development the Vite server forwards
// anything starting with /api to the Node server on port 3001 (see the `proxy`
// setting in vite.config.ts). So the app never has to know what port the API
// is really on.
export const API_URL = '/api/people'
