const data = require("../fixtures/bank-test-data.json");
const {
  api,
  resetDatabase,
  seedDatabase,
  createCustomer
} = require("./helpers");

describe("API - Fixed deposit flow", () => {
  beforeEach(() => {
    resetDatabase();
  });

  // Scenario: Seed the database and verify sample fixed deposit records are available through the API.
  it("loads sample fixed deposit data", () => {
    seedDatabase().then((database) => {
      expect(database.fixedDeposits).to.have.length(2);
      expect(database.fixedDeposits[0].maturityDate).to.eq("2027-02-01");
    });
  });

  // Scenario: Exercise the full fixed deposit CRUD lifecycle for an existing customer.
  it("creates, reads, updates, and deletes a fixed deposit", () => {
    createCustomer(data.customers.primary).then((customer) => {
      cy.request("POST", api("/fixed-deposits"), {
        ...data.fixedDeposits.primary,
        customerId: customer.id
      })
        .its("body")
        .then((deposit) => {
          expect(deposit.amount).to.eq(10000);
          expect(deposit.maturityDate).to.eq("2027-02-01");

          cy.request(api(`/fixed-deposits/${deposit.id}`))
            .its("body.interestRate")
            .should("eq", 6.5);

          cy.request("PUT", api(`/fixed-deposits/${deposit.id}`), {
            ...data.fixedDeposits.updated,
            customerId: customer.id
          })
            .its("body")
            .should((body) => {
              expect(body.amount).to.eq(12000);
              expect(body.status).to.eq("Matured");
            });

          cy.request("DELETE", api(`/fixed-deposits/${deposit.id}`))
            .its("status")
            .should("eq", 204);
        });
    });
  });

  // Scenario: Confirm fixed deposit creation rejects invalid amount and unsupported status values.
  it("rejects invalid fixed deposit values", () => {
    createCustomer(data.customers.primary).then((customer) => {
      cy.request({
        method: "POST",
        url: api("/fixed-deposits"),
        body: {
          ...data.fixedDeposits.primary,
          customerId: customer.id,
          amount: 0
        },
        failOnStatusCode: false
      })
        .its("status")
        .should("eq", 400);

      cy.request({
        method: "POST",
        url: api("/fixed-deposits"),
        body: {
          ...data.fixedDeposits.primary,
          customerId: customer.id,
          status: "Tampered"
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(400);
        expect(response.body.error).to.include("status");
      });
    });
  });
});
