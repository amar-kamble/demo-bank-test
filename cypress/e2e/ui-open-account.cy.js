const data = require("../fixtures/bank-test-data.json");
const {
  resetDatabase,
  seedDatabase,
  createCustomer
} = require("./helpers");

describe("UI - Open account flow", () => {
  beforeEach(() => {
    resetDatabase();
  });

  // Scenario: Seed sample data and verify account records are visible in the open-account UI flow.
  it("shows sample accounts", () => {
    seedDatabase();
    cy.visit("/");
    cy.get("[data-cy='nav-accounts']").click();
    cy.contains("[data-cy='accounts-rows']", "$5,200.00").should("be.visible");
    cy.contains("[data-cy='accounts-rows']", "Current").should("be.visible");
  });

  // Scenario: Open a customer account, update its balance/status, and delete it from the UI.
  it("creates, updates, and deletes an account", () => {
    createCustomer(data.customers.primary);
    cy.visit("/");
    cy.get("[data-cy='nav-accounts']").click();
    cy.get("[data-cy='accounts-customerId']").select(data.customers.primary.name);
    cy.get("[data-cy='accounts-accountType']").select(data.accounts.primary.accountType);
    cy.get("[data-cy='accounts-balance']").type(String(data.accounts.primary.balance));
    cy.get("[data-cy='accounts-openedAt']").type(data.accounts.primary.openedAt);
    cy.get("[data-cy='accounts-submit']").click();
    cy.contains("[data-cy='accounts-rows']", "$2,500.00").should("be.visible");

    cy.contains("[data-cy='accounts-rows'] tr", data.accounts.primary.accountType).within(() => {
      cy.contains("Edit").click();
    });
    cy.get("[data-cy='accounts-balance']").clear().type(String(data.accounts.updated.balance));
    cy.get("[data-cy='accounts-status']").select(data.accounts.updated.status);
    cy.get("[data-cy='accounts-submit']").click();
    cy.contains("[data-cy='accounts-rows']", "$3,200.00").should("be.visible");

    cy.contains("[data-cy='accounts-rows'] tr", "$3,200.00").within(() => {
      cy.contains("Delete").click();
    });
    cy.contains("[data-cy='accounts-rows']", "No records").should("be.visible");
  });

  // Scenario: Try to submit a negative account balance and verify client-side validation blocks the request.
  it("blocks invalid negative balances in the UI", () => {
    createCustomer(data.customers.primary);
    cy.visit("/");
    cy.get("[data-cy='nav-accounts']").click();
    cy.get("[data-cy='accounts-customerId']").select(data.customers.primary.name);
    cy.get("[data-cy='accounts-balance']").type("-50");
    cy.get("[data-cy='accounts-submit']").click();
    cy.get("[data-cy='accounts-message']").should("contain", "Complete the required fields.");
  });
});
