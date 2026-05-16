const data = require("../fixtures/bank-test-data.json");
const {
  resetDatabase,
  seedDatabase,
  createCustomer
} = require("./helpers");

describe("UI - Investment flow", () => {
  beforeEach(() => {
    resetDatabase();
  });

  // Scenario: Seed sample data and verify investment records are visible in the investment UI flow.
  it("shows sample investments", () => {
    seedDatabase();
    cy.visit("/");
    cy.get("[data-cy='nav-investments']").click();
    cy.contains("[data-cy='investments-rows']", "Mutual Fund").should("be.visible");
    cy.contains("[data-cy='investments-rows']", "$7,500.00").should("be.visible");
  });

  // Scenario: Create an investment, update product/amount/risk/status, and delete it from the UI.
  it("creates, updates, and deletes an investment", () => {
    createCustomer(data.customers.primary);
    cy.visit("/");
    cy.get("[data-cy='nav-investments']").click();
    cy.get("[data-cy='investments-customerId']").select(data.customers.primary.name);
    cy.get("[data-cy='investments-product']").select(data.investments.primary.product);
    cy.get("[data-cy='investments-amount']").type(String(data.investments.primary.amount));
    cy.get("[data-cy='investments-riskLevel']").select(data.investments.primary.riskLevel);
    cy.get("[data-cy='investments-submit']").click();
    cy.contains("[data-cy='investments-rows']", "$4,500.00").should("be.visible");

    cy.contains("[data-cy='investments-rows'] tr", "$4,500.00").within(() => {
      cy.contains("Edit").click();
    });
    cy.get("[data-cy='investments-product']").select(data.investments.updated.product);
    cy.get("[data-cy='investments-amount']").clear().type(String(data.investments.updated.amount));
    cy.get("[data-cy='investments-riskLevel']").select(data.investments.updated.riskLevel);
    cy.get("[data-cy='investments-status']").select(data.investments.updated.status);
    cy.get("[data-cy='investments-submit']").click();
    cy.contains("[data-cy='investments-rows']", "$4,800.00").should("be.visible");

    cy.contains("[data-cy='investments-rows'] tr", "$4,800.00").within(() => {
      cy.contains("Delete").click();
    });
    cy.contains("[data-cy='investments-rows']", "No records").should("be.visible");
  });

  // Scenario: Try to submit a negative investment amount and verify client-side validation blocks the request.
  it("blocks invalid investment amounts in the UI", () => {
    createCustomer(data.customers.primary);
    cy.visit("/");
    cy.get("[data-cy='nav-investments']").click();
    cy.get("[data-cy='investments-customerId']").select(data.customers.primary.name);
    cy.get("[data-cy='investments-amount']").type("-1");
    cy.get("[data-cy='investments-submit']").click();
    cy.get("[data-cy='investments-message']").should("contain", "Complete the required fields.");
  });
});
