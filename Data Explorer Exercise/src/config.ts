// Endpoints for the Data Explorer mock API — one per widget.
//
// These are relative paths on purpose — during development the Vite server
// forwards anything starting with /api to the Node server on port 3002 (see
// the `proxy` setting in vite.config.ts). So the app never has to know what
// port the API is really on.
export const API = {
  gifts: {
    yearly: '/api/gifts/yearly',
    byCampaign: '/api/gifts/by-campaign',
    overview: '/api/gifts/overview',
    byChannel: '/api/gifts/by-channel',
  },
  contacts: {
    retention: '/api/contacts/retention',
  },
}
