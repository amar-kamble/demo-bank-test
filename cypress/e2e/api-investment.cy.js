const data = require("../fixtures/bank-test-data.json");
const {
  api,
  resetDatabase,
  seedDatabase,
  createCustomer
} = require("./helpers");

describe("API - Investment flow", () => {
  beforeEach(() => {
    resetDatabase();
  });

  // Scenario: Seed the database and verify sample investment records are available through the API.
  it("loads sample investment data", () => {
    seedDatabase().then((database) => {
      expect(database.investments).to.have.length(3);
      expect(database.investments.map((investment) => investment.product)).to.include("Equity");
    });
  });

  // Scenario: Exercise the full investment CRUD lifecycle for an existing customer.
  it("creates, reads, updates, and deletes an investment", () => {
    createCustomer(data.customers.primary).then((customer) => {
      cy.request("POST", api("/investments"), {
        ...data.investments.primary,
        customerId: customer.id
      })
        .its("body")
        .then((investment) => {
          expect(investment.product).to.eq("Mutual Fund");

          cy.request(api(`/investments/${investment.id}`))
            .its("body.riskLevel")
            .should("eq", "Medium");

          cy.request("PUT", api(`/investments/${investment.id}`), {
            ...data.investments.updated,
            customerId: customer.id
          })
            .its("body")
            .should((body) => {
              expect(body.product).to.eq("Bonds");
              expect(body.status).to.eq("Paused");
            });

          cy.request("DELETE", api(`/investments/${investment.id}`))
            .its("status")
            .should("eq", 204);
        });
    });
  });

  // Scenario: Confirm investment creation rejects invalid amount and unsupported risk level values.
  it("rejects invalid investment amount and risk level", () => {
    createCustomer(data.customers.primary).then((customer) => {
      cy.request({
        method: "POST",
        url: api("/investments"),
        body: {
          ...data.investments.primary,
          customerId: customer.id,
          amount: -100
        },
        failOnStatusCode: false
      })
        .its("status")
        .should("eq", 400);

      cy.request({
        method: "POST",
        url: api("/investments"),
        body: {
          ...data.investments.primary,
          customerId: customer.id,
          riskLevel: "Extreme"
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(400);
        expect(response.body.error).to.include("risk");
      });
    });
  });
});
