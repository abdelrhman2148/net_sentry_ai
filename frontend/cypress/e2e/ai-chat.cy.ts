describe('AI Chat - The Oracle', () => {
    beforeEach(() => {
        cy.login();
    });

    it('should open chat widget', () => {
        // Click the floating chat button
        cy.get('button').contains('svg').click();

        cy.wait(500);

        // Chat window should be visible
        cy.contains('NetSentry Assistant').should('be.visible');
    });

    it('should send a message to The Oracle', () => {
        // Open chat
        cy.get('button').contains('svg').click();
        cy.wait(500);

        // Type and send message
        cy.get('input[placeholder*="Ask"]').type('Are there any high risk IPs?');
        cy.get('button').contains('svg').last().click();

        cy.wait(2000);

        // Should receive a response
        cy.contains(/analyzing|monitoring|detected/i).should('be.visible');
    });

    it('should close chat widget', () => {
        // Open chat
        cy.get('button').contains('svg').click();
        cy.wait(500);

        // Close chat
        cy.get('button').contains('X').click();

        // Chat should be hidden
        cy.contains('NetSentry Assistant').should('not.be.visible');
    });
});
