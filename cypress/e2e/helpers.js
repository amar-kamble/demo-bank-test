function api(path) {
  return `/api${path}`;
}

function resetDatabase() {
  return cy.request("POST", api("/test/reset"));
}

function seedDatabase() {
  return cy.request("POST", api("/test/seed")).its("body.database");
}

function createCustomer(customer) {
  return cy.request("POST", api("/customers"), customer).its("body");
}

function expectSecurityHeaders(response) {
  expect(response.headers).to.include({
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer"
  });
  expect(response.headers["content-security-policy"]).to.include("frame-ancestors 'none'");
}

module.exports = {
  api,
  resetDatabase,
  seedDatabase,
  createCustomer,
  expectSecurityHeaders
};
