describe('War Games Simulation', () => {
    beforeEach(() => {
        cy.login();
    });

    it('should display simulation control panel', () => {
        cy.contains('War Games').should('be.visible');
    });

    it('should start DDoS simulation', () => {
        cy.contains('DDoS').click();
        cy.contains('button', 'Start').click();

        cy.wait(2000);

        // Should show running status
        cy.contains(/Running|Active/i).should('be.visible');
    });

    it('should stop simulation', () => {
        cy.contains('DDoS').click();
        cy.contains('button', 'Start').click();
        cy.wait(2000);

        cy.contains('button', 'Stop').click();

        // Should show stopped status
        cy.contains(/Stopped|Idle/i).should('be.visible');
    });

    it('should switch between simulation scenarios', () => {
        cy.contains('DDoS').click();
        cy.contains('Botnet').click();
        cy.contains('Exfiltration').click();

        // All scenarios should be clickable
        cy.contains('DDoS').should('exist');
        cy.contains('Botnet').should('exist');
        cy.contains('Exfiltration').should('exist');
    });
});
