const data = require("../fixtures/bank-test-data.json");
const {
  resetDatabase,
  seedDatabase,
  createCustomer
} = require("./helpers");

describe("UI - Fixed deposit flow", () => {
  beforeEach(() => {
    resetDatabase();
  });

  // Scenario: Seed sample data and verify fixed deposit records are visible in the FD UI flow.
  it("shows sample fixed deposits", () => {
    seedDatabase();
    cy.visit("/");
    cy.get("[data-cy='nav-fixedDeposits']").click();
    cy.contains("[data-cy='fixedDeposits-rows']", "$15,000.00").should("be.visible");
    cy.contains("[data-cy='fixedDeposits-rows']", "12 months").should("be.visible");
  });

  // Scenario: Create a fixed deposit, update amount/terms/status, and delete it from the UI.
  it("creates, updates, and deletes a fixed deposit", () => {
    createCustomer(data.customers.primary);
    cy.visit("/");
    cy.get("[data-cy='nav-fixedDeposits']").click();
    cy.get("[data-cy='fixedDeposits-customerId']").select(data.customers.primary.name);
    cy.get("[data-cy='fixedDeposits-amount']").type(String(data.fixedDeposits.primary.amount));
    cy.get("[data-cy='fixedDeposits-tenureMonths']").type(String(data.fixedDeposits.primary.tenureMonths));
    cy.get("[data-cy='fixedDeposits-interestRate']").type(String(data.fixedDeposits.primary.interestRate));
    cy.get("[data-cy='fixedDeposits-startDate']").type(data.fixedDeposits.primary.startDate);
    cy.get("[data-cy='fixedDeposits-submit']").click();
    cy.contains("[data-cy='fixedDeposits-rows']", "$10,000.00").should("be.visible");

    cy.contains("[data-cy='fixedDeposits-rows'] tr", "$10,000.00").within(() => {
      cy.contains("Edit").click();
    });
    cy.get("[data-cy='fixedDeposits-amount']").clear().type(String(data.fixedDeposits.updated.amount));
    cy.get("[data-cy='fixedDeposits-tenureMonths']").clear().type(String(data.fixedDeposits.updated.tenureMonths));
    cy.get("[data-cy='fixedDeposits-interestRate']").clear().type(String(data.fixedDeposits.updated.interestRate));
    cy.get("[data-cy='fixedDeposits-status']").select(data.fixedDeposits.updated.status);
    cy.get("[data-cy='fixedDeposits-submit']").click();
    cy.contains("[data-cy='fixedDeposits-rows']", "$12,000.00").should("be.visible");

    cy.contains("[data-cy='fixedDeposits-rows'] tr", "$12,000.00").within(() => {
      cy.contains("Delete").click();
    });
    cy.contains("[data-cy='fixedDeposits-rows']", "No records").should("be.visible");
  });

  // Scenario: Try to submit a zero fixed deposit amount and verify client-side validation blocks the request.
  it("blocks invalid deposit amounts in the UI", () => {
    createCustomer(data.customers.primary);
    cy.visit("/");
    cy.get("[data-cy='nav-fixedDeposits']").click();
    cy.get("[data-cy='fixedDeposits-customerId']").select(data.customers.primary.name);
    cy.get("[data-cy='fixedDeposits-amount']").type("0");
    cy.get("[data-cy='fixedDeposits-tenureMonths']").type("12");
    cy.get("[data-cy='fixedDeposits-interestRate']").type("6.5");
    cy.get("[data-cy='fixedDeposits-submit']").click();
    cy.get("[data-cy='fixedDeposits-message']").should("contain", "Complete the required fields.");
  });
});
