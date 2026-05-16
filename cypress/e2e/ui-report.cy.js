const data = require("../fixtures/bank-test-data.json");
const {
  resetDatabase,
  seedDatabase
} = require("./helpers");

describe("UI - Report flow", () => {
  beforeEach(() => {
    resetDatabase();
    seedDatabase();
    cy.visit("/");
    cy.get("[data-cy='nav-reports']").click();
  });

  // Scenario: Seed sample data and verify the existing report summary appears in the report UI flow.
  it("shows sample reports", () => {
    cy.contains("[data-cy='reports-rows']", "Sample Portfolio Summary").should("be.visible");
    cy.contains("[data-cy='reports-rows']", "$58,550.00").should("be.visible");
  });

  // Scenario: Generate a report from seeded data, update its review status, and delete it from the UI.
  it("generates, updates, and deletes a report", () => {
    cy.get("[data-cy='reports-reportName']").type(data.reports.primary.reportName);
    cy.get("[data-cy='reports-reportType']").select(data.reports.primary.reportType);
    cy.get("[data-cy='reports-fromDate']").type(data.reports.primary.fromDate);
    cy.get("[data-cy='reports-toDate']").type(data.reports.primary.toDate);
    cy.get("[data-cy='reports-submit']").click();
    cy.contains("[data-cy='reports-rows']", data.reports.primary.reportName).should("be.visible");
    cy.contains("[data-cy='reports-rows']", "$58,550.00").should("be.visible");

    cy.contains("[data-cy='reports-rows'] tr", data.reports.primary.reportName).within(() => {
      cy.contains("Edit").click();
    });
    cy.get("[data-cy='reports-status']").select(data.reports.updated.status);
    cy.get("[data-cy='reports-submit']").click();
    cy.contains("[data-cy='reports-rows'] tr", data.reports.primary.reportName)
      .should("contain", "Reviewed");

    cy.contains("[data-cy='reports-rows'] tr", data.reports.primary.reportName).within(() => {
      cy.contains("Delete").click();
    });
    cy.contains("[data-cy='reports-rows']", data.reports.primary.reportName).should("not.exist");
  });

  // Scenario: Enter a malicious report name and verify the UI renders it as safe text, not executable HTML.
  it("renders malicious report names as text", () => {
    cy.window().then((win) => {
      win.__xssReport = 0;
    });

    cy.get("[data-cy='reports-reportName']").type(data.reports.xss.reportName, { parseSpecialCharSequences: false });
    cy.get("[data-cy='reports-reportType']").select(data.reports.xss.reportType);
    cy.get("[data-cy='reports-submit']").click();

    cy.contains("[data-cy='reports-rows']", data.reports.xss.reportName).should("be.visible");
    cy.get("[data-cy='reports-rows'] script").should("not.exist");
    cy.window().its("__xssReport").should("eq", 0);
  });
});
