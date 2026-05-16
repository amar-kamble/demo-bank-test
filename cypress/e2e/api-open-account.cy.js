const data = require("../fixtures/bank-test-data.json");
const {
  api,
  resetDatabase,
  seedDatabase,
  createCustomer
} = require("./helpers");

describe("API - Open account flow", () => {
  beforeEach(() => {
    resetDatabase();
  });

  // Scenario: Seed the database and verify sample account records are available through the API.
  it("loads sample account data", () => {
    seedDatabase().then((database) => {
      expect(database.accounts).to.have.length(3);
      expect(database.accounts[0]).to.include({
        accountType: "Savings",
        status: "Open"
      });
    });
  });

  // Scenario: Exercise the full account opening CRUD lifecycle for an existing customer.
  it("creates, reads, updates, and deletes an account", () => {
    createCustomer(data.customers.primary).then((customer) => {
      cy.request("POST", api("/accounts"), {
        ...data.accounts.primary,
        customerId: customer.id
      })
        .its("body")
        .then((account) => {
          expect(account.balance).to.eq(2500);

          cy.request(api(`/accounts/${account.id}`))
            .its("body.customerId")
            .should("eq", customer.id);

          cy.request("PUT", api(`/accounts/${account.id}`), {
            ...data.accounts.updated,
            customerId: customer.id
          })
            .its("body")
            .should((body) => {
              expect(body.balance).to.eq(3200);
              expect(body.status).to.eq("Dormant");
            });

          cy.request("DELETE", api(`/accounts/${account.id}`))
            .its("status")
            .should("eq", 204);
        });
    });
  });

  // Scenario: Confirm account creation rejects unknown customers and invalid negative balances.
  it("rejects accounts with missing customers or unsafe balances", () => {
    cy.request({
      method: "POST",
      url: api("/accounts"),
      body: {
        ...data.accounts.primary,
        customerId: "missing-customer"
      },
      failOnStatusCode: false
    })
      .its("status")
      .should("eq", 400);

    createCustomer(data.customers.primary).then((customer) => {
      cy.request({
        method: "POST",
        url: api("/accounts"),
        body: {
          ...data.accounts.primary,
          customerId: customer.id,
          balance: -1
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(400);
        expect(response.body.error).to.include("negative");
      });
    });
  });
});
