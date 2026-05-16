const data = require("../fixtures/bank-test-data.json");
const {
  api,
  resetDatabase,
  seedDatabase,
  expectSecurityHeaders
} = require("./helpers");

describe("API - Report flow", () => {
  beforeEach(() => {
    resetDatabase();
  });

  // Scenario: Seed the database and verify the sample report summary is available through the API.
  it("loads sample report data", () => {
    seedDatabase().then((database) => {
      expect(database.reports).to.have.length(1);
      expect(database.reports[0].summary.totalManagedValue).to.eq(58550);
    });
  });

  // Scenario: Generate a report from existing banking data, then read, update, and delete it.
  it("generates, reads, updates, and deletes a report", () => {
    seedDatabase();

    cy.request("POST", api("/reports/generate"), data.reports.primary)
      .its("body")
      .then((report) => {
        expect(report.reportName).to.eq("Daily Position");
        expect(report.summary.totalManagedValue).to.eq(58550);

        cy.request(api(`/reports/${report.id}`)).then((response) => {
          expect(response.body.reportType).to.eq("Portfolio");
          expectSecurityHeaders(response);
        });

        cy.request("PUT", api(`/reports/${report.id}`), data.reports.updated)
          .its("body.status")
          .should("eq", "Reviewed");

        cy.request("DELETE", api(`/reports/${report.id}`))
          .its("status")
          .should("eq", 204);
      });
  });

  // Scenario: Confirm report generation rejects unsupported report values and unsafe payload keys.
  it("rejects invalid report values and blocked payload keys", () => {
    cy.request({
      method: "POST",
      url: api("/reports/generate"),
      body: {
        ...data.reports.primary,
        reportType: "Secrets"
      },
      failOnStatusCode: false
    })
      .its("status")
      .should("eq", 400);

    cy.request({
      method: "POST",
      url: api("/reports/generate"),
      headers: { "Content-Type": "application/json" },
      body: "{\"reportName\":\"Unsafe\",\"reportType\":\"Portfolio\",\"constructor\":{\"prototype\":{\"admin\":true}}}",
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400);
      expect(response.body.error).to.include("blocked key");
    });
  });
});
