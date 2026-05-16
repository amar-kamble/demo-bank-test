const data = require("../fixtures/bank-test-data.json");
const {
  api,
  resetDatabase,
  seedDatabase,
  expectSecurityHeaders
} = require("./helpers");

describe("API - Registration flow", () => {
  beforeEach(() => {
    resetDatabase();
  });

  // Scenario: Seed the database and verify the sample customer registration records are available through the API.
  it("loads sample registration data", () => {
    seedDatabase().then((database) => {
      expect(database.customers).to.have.length(3);
      expect(database.customers.map((customer) => customer.name)).to.include("Priya Shah");
    });
  });

  // Scenario: Exercise the full customer registration CRUD lifecycle through API requests.
  it("creates, reads, updates, and deletes a customer", () => {
    cy.request("POST", api("/customers"), data.customers.primary)
      .its("body")
      .then((customer) => {
        expect(customer.id).to.be.a("string");

        cy.request(api(`/customers/${customer.id}`)).then((response) => {
          expect(response.body.email).to.eq(data.customers.primary.email);
          expectSecurityHeaders(response);
        });

        cy.request("PUT", api(`/customers/${customer.id}`), data.customers.updated)
          .its("body")
          .should((body) => {
            expect(body.phone).to.eq(data.customers.updated.phone);
            expect(body.status).to.eq("KYC Pending");
          });

        cy.request("DELETE", api(`/customers/${customer.id}`))
          .its("status")
          .should("eq", 204);

        cy.request({
          url: api(`/customers/${customer.id}`),
          failOnStatusCode: false
        })
          .its("status")
          .should("eq", 404);
      });
  });

  // Scenario: Confirm customer registration rejects duplicate emails and prototype-pollution style payload keys.
  it("blocks duplicate emails and unsafe payload keys", () => {
    cy.request("POST", api("/customers"), data.customers.primary);

    cy.request({
      method: "POST",
      url: api("/customers"),
      body: { ...data.customers.primary, phone: "5557777777" },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.error).to.include("email already exists");
    });

    cy.request({
      method: "POST",
      url: api("/customers"),
      headers: { "Content-Type": "application/json" },
      body: "{\"name\":\"Mallory\",\"email\":\"mallory@example.com\",\"phone\":\"5551234567\",\"__proto__\":{\"admin\":true}}",
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.error).to.include("blocked key");
    });
  });

  // Scenario: Confirm the registration API enforces origin checks and JSON-only write requests.
  it("rejects disallowed origins and non-JSON bodies", () => {
    cy.request({
      url: api("/customers"),
      headers: { Origin: "https://evil.example" },
      failOnStatusCode: false
    })
      .its("status")
      .should("eq", 403);

    cy.request({
      method: "POST",
      url: api("/customers"),
      headers: { "Content-Type": "text/plain" },
      body: "name=Asha",
      failOnStatusCode: false
    })
      .its("status")
      .should("eq", 415);
  });
});
