const data = require("../fixtures/bank-test-data.json");
const { resetDatabase } = require("./helpers");

describe("UI - Registration flow", () => {
  beforeEach(() => {
    resetDatabase();
    cy.visit("/");
  });

  // Scenario: Use the UI sample-data button and verify seeded customers appear in the registration table.
  it("loads sample customer data from the UI", () => {
    cy.get("[data-cy='seed-sample-data']").click();
    cy.contains("[data-cy='customers-rows']", "Priya Shah").should("be.visible");
    cy.get("[data-cy='metric-customers']").should("have.text", "3");
  });

  // Scenario: Complete the customer registration form, edit the saved record, and delete it from the UI.
  it("creates, updates, and deletes a customer", () => {
    cy.get("[data-cy='customers-name']").type(data.customers.primary.name);
    cy.get("[data-cy='customers-email']").type(data.customers.primary.email);
    cy.get("[data-cy='customers-phone']").type(data.customers.primary.phone);
    cy.get("[data-cy='customers-dob']").type(data.customers.primary.dob);
    cy.get("[data-cy='customers-submit']").click();
    cy.contains("[data-cy='customers-rows']", data.customers.primary.name).should("be.visible");

    cy.contains("[data-cy='customers-rows'] tr", data.customers.primary.name).within(() => {
      cy.contains("Edit").click();
    });
    cy.get("[data-cy='customers-phone']").clear().type(data.customers.updated.phone);
    cy.get("[data-cy='customers-status']").select(data.customers.updated.status);
    cy.get("[data-cy='customers-submit']").click();
    cy.contains("[data-cy='customers-rows']", data.customers.updated.phone).should("be.visible");

    cy.contains("[data-cy='customers-rows'] tr", data.customers.primary.name).within(() => {
      cy.contains("Delete").click();
    });
    cy.contains("[data-cy='customers-rows']", "No records").should("be.visible");
  });

  // Scenario: Enter a malicious customer name and verify the UI renders it as safe text, not executable HTML.
  it("renders malicious customer names as text", () => {
    cy.window().then((win) => {
      win.__xssCustomer = 0;
    });

    cy.get("[data-cy='customers-name']").type(data.customers.xss.name, { parseSpecialCharSequences: false });
    cy.get("[data-cy='customers-email']").type(data.customers.xss.email);
    cy.get("[data-cy='customers-phone']").type(data.customers.xss.phone);
    cy.get("[data-cy='customers-submit']").click();

    cy.contains("[data-cy='customers-rows']", data.customers.xss.name).should("be.visible");
    cy.get("[data-cy='customers-rows'] img").should("not.exist");
    cy.window().its("__xssCustomer").should("eq", 0);
  });
});
